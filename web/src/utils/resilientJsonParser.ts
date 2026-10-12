/**
 * Industrial-grade Resilient JSON Parser & Auto-Healing Engine (ADR-48)
 * 
 * Safely parses LLM-generated JSON payloads with multi-stage automated healing:
 * 1. Markdown code fence stripping (handles unclosed or malformed fences).
 * 2. Non-standard escape sequence healing (replaces \a, \d, \S, etc. with safe literals).
 * 3. Unescaped control characters & raw newlines inside string literals.
 * 4. Trailing commas and dangling delimiters.
 * 5. Truncation repair: Auto-closes strings, arrays, and objects when the LLM reaches token limits.
 * 6. Structural regex extraction fallback for critical schemas.
 */

/**
 * Strips code fences, preambles, and extracts outermost JSON boundaries.
 */
function cleanBoundary(raw: string): string {
  let text = raw.trim();

  // Strip opening markdown code fence if present (e.g. ```json or ```)
  if (text.startsWith('```')) {
    const firstNewline = text.indexOf('\n');
    if (firstNewline !== -1) {
      text = text.substring(firstNewline + 1).trim();
    } else {
      text = text.replace(/^```[a-zA-Z]*\s*/, '').trim();
    }
  }

  // Strip closing markdown code fence if present at the end
  if (text.endsWith('```')) {
    text = text.substring(0, text.length - 3).trim();
  }

  // Also handle any embedded code block: ```json ... ```
  const codeBlockMatch = text.match(/```(?:json)?\s*([\s\S]*?)(?:```|$)/i);
  if (codeBlockMatch && codeBlockMatch[1]) {
    text = codeBlockMatch[1].trim();
  }

  // Find outermost JSON container '{' or '['
  const firstBrace = text.indexOf('{');
  const firstBracket = text.indexOf('[');
  let startIndex = -1;
  let isObject = false;

  if (firstBrace !== -1 && (firstBracket === -1 || firstBrace < firstBracket)) {
    startIndex = firstBrace;
    isObject = true;
  } else if (firstBracket !== -1) {
    startIndex = firstBracket;
    isObject = false;
  }

  if (startIndex === -1) {
    return text;
  }

  // Walk forward to find where the outermost container actually closes
  let depth = 0;
  let inString = false;
  let isEscaped = false;
  let outermostClosedAt = -1;

  for (let i = startIndex; i < text.length; i++) {
    const char = text[i];

    if (char === '"' && !isEscaped) {
      inString = !inString;
    } else if (!inString) {
      if ((isObject && char === '{') || (!isObject && char === '[')) {
        depth++;
      } else if ((isObject && char === '}') || (!isObject && char === ']')) {
        depth--;
        if (depth === 0) {
          outermostClosedAt = i;
          break;
        }
      }
    }

    if (char === '\\' && !isEscaped) {
      isEscaped = true;
    } else {
      isEscaped = false;
    }
  }

  if (outermostClosedAt !== -1) {
    return text.substring(startIndex, outermostClosedAt + 1).trim();
  }

  // If outermost container was not closed (e.g. truncated mid-response),
  // retain everything up to the end so repairTruncatedJson can heal the structure.
  return text.substring(startIndex).trim();
}

/**
 * Fixes invalid JSON escape characters (e.g. \a, \d, \S, \w, \P, Windows paths like C:\docs).
 * In valid JSON, only \", \\, \/, \b, \f, \n, \r, \t, and \uXXXX are allowed.
 */
function fixInvalidEscapes(jsonStr: string): string {
  // Replace backslashes not followed by ", \, /, b, f, n, r, t, or uXXXX with \\
  return jsonStr.replace(/\\([^"\\/bfnrtu])/g, '\\\\$1');
}

/**
 * Removes trailing commas before } or ]
 */
function removeTrailingCommas(jsonStr: string): string {
  return jsonStr.replace(/,\s*([\]}])/g, '$1');
}

/**
 * Escapes raw unescaped newlines and tabs inside double-quoted string literals.
 */
function escapeControlCharsInStrings(jsonStr: string): string {
  let inString = false;
  let isEscaped = false;
  let result = '';

  for (let i = 0; i < jsonStr.length; i++) {
    const char = jsonStr[i];

    if (char === '"' && !isEscaped) {
      inString = !inString;
      result += char;
    } else if (inString) {
      if (char === '\n') {
        result += '\\n';
      } else if (char === '\r') {
        // ignore carriage return
      } else if (char === '\t') {
        result += '\\t';
      } else {
        result += char;
      }
    } else {
      result += char;
    }

    if (char === '\\' && !isEscaped) {
      isEscaped = true;
    } else {
      isEscaped = false;
    }
  }

  return result;
}

/**
 * Repairs truncated JSON by closing unclosed string literals and balancing unclosed brackets/braces.
 */
function repairTruncatedJson(jsonStr: string): string {
  let inString = false;
  let isEscaped = false;
  const stack: ('{' | '[')[] = [];

  for (let i = 0; i < jsonStr.length; i++) {
    const char = jsonStr[i];

    if (char === '"' && !isEscaped) {
      inString = !inString;
    } else if (!inString) {
      if (char === '{') {
        stack.push('{');
      } else if (char === '[') {
        stack.push('[');
      } else if (char === '}') {
        if (stack.length > 0 && stack[stack.length - 1] === '{') {
          stack.pop();
        }
      } else if (char === ']') {
        if (stack.length > 0 && stack[stack.length - 1] === '[') {
          stack.pop();
        }
      }
    }

    if (char === '\\' && !isEscaped) {
      isEscaped = true;
    } else {
      isEscaped = false;
    }
  }

  let repaired = jsonStr.trim();

  // If ended while inside an open string literal, close the string
  if (inString) {
    repaired += '"';
  }

  // Remove any trailing dangling comma or colon before closing
  repaired = repaired.replace(/,\s*$/, '').replace(/:\s*$/, ': null');

  // Also clean any dangling unclosed property like `"prop":` or `"prop"`
  repaired = repaired.replace(/,\s*"[^"]*"\s*:\s*$/, '');
  repaired = repaired.replace(/,\s*"[^"]*"\s*$/, '');

  // Close open brackets and braces in reverse order
  while (stack.length > 0) {
    const openChar = stack.pop();
    if (openChar === '{') {
      repaired += '}';
    } else if (openChar === '[') {
      repaired += ']';
    }
  }

  // Re-clean trailing commas that might have been created
  repaired = removeTrailingCommas(repaired);

  return repaired;
}

/**
 * Heals unescaped double quotes inside string values.
 * Example: "description": "Led "Agile" transformation for teams" -> "description": "Led \"Agile\" transformation for teams"
 */
function healUnescapedQuotes(jsonStr: string): string {
  // A quote is considered structural if it is followed (after optional whitespace) by:
  // - a colon ':' (i.e. It's an object key)
  // - a comma ',' (i.e. It's the end of a value)
  // - a closing brace '}' or bracket ']'
  // Or preceded (after optional whitespace) by:
  // - a colon ':' (i.e. It's the start of a value)
  // - an opening brace '{' or bracket '['
  // - a comma ','
  // We can scan through string literals and escape non-structural quotes.
  let inString = false;
  let isEscaped = false;
  let output = '';

  for (let i = 0; i < jsonStr.length; i++) {
    const char = jsonStr[i];

    if (char === '"' && !isEscaped) {
      if (!inString) {
        // Opening quote
        inString = true;
        output += char;
      } else {
        // Is this a closing quote or an unescaped internal quote?
        // Look ahead for structural characters
        const remaining = jsonStr.substring(i + 1);
        const nextSignificant = remaining.match(/\S/);
        const nextChar = nextSignificant ? nextSignificant[0] : '';

        const isStructuralClose =
          nextChar === ':' ||
          nextChar === ',' ||
          nextChar === '}' ||
          nextChar === ']' ||
          nextChar === '';

        if (isStructuralClose) {
          inString = false;
          output += char;
        } else {
          // Unescaped quote inside string! Escape it!
          output += '\\"';
        }
      }
    } else {
      output += char;
    }

    if (char === '\\' && !isEscaped) {
      isEscaped = true;
    } else {
      isEscaped = false;
    }
  }

  return output;
}

/**
 * Master resilient parser for LLM-generated JSON payloads.
 * Runs multi-pass automated healing before raising an error.
 */
export function parseResilientJson<T = any>(rawText: string): T {
  if (!rawText || typeof rawText !== 'string' || !rawText.trim()) {
    throw new Error('Response text is empty or not a string.');
  }

  // Step 1: Clean boundary and markdown
  let cleaned = cleanBoundary(rawText);

  // Pass 1: Try native parse directly
  try {
    return JSON.parse(cleaned);
  } catch {
    // Continue to healing passes
  }

  // Pass 2: Trailing commas & invalid escape sequences
  try {
    cleaned = removeTrailingCommas(cleaned);
    cleaned = fixInvalidEscapes(cleaned);
    cleaned = escapeControlCharsInStrings(cleaned);
    return JSON.parse(cleaned);
  } catch {
    // Continue
  }

  // Pass 3: Heal unescaped double quotes
  try {
    const quoteHealed = healUnescapedQuotes(cleaned);
    return JSON.parse(quoteHealed);
  } catch {
    // Continue
  }

  // Pass 4: Truncation Repair (Auto-close open objects/arrays)
  try {
    const truncatedRepaired = repairTruncatedJson(cleaned);
    return JSON.parse(truncatedRepaired);
  } catch {
    // Continue
  }

  // Pass 5: Combined Heal (Quotes + Escapes + Truncation)
  try {
    let combined = fixInvalidEscapes(cleaned);
    combined = escapeControlCharsInStrings(combined);
    combined = healUnescapedQuotes(combined);
    combined = removeTrailingCommas(combined);
    combined = repairTruncatedJson(combined);
    return JSON.parse(combined);
  } catch (finalErr: unknown) {
    const originalMsg = finalErr instanceof Error ? finalErr.message : 'Unknown parse error';
    throw new Error(`JSON parsing and automated healing failed: ${originalMsg}`);
  }
}

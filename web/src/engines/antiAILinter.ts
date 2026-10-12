/**
 * web/src/engines/antiAILinter.ts
 * Deterministic Regex Pre-Flight Linter for LinkedIn Copy.
 * Audits text against banned vocabulary tokens, negative parallelisms, and purple prose formulas.
 */

export interface LintViolation {
  type: 'banned_word' | 'banned_pattern';
  match: string;
  message: string;
  suggestion?: string;
}

export interface LintResult {
  passed: boolean;
  violations: LintViolation[];
  score: number; // 0 to 100%
}

export const BANNED_VOCABULARY: Record<string, string> = {
  spearheaded: 'led, directed, built',
  delved: 'analyzed, examined, audited',
  testament: 'evidence, indicator, demonstration',
  tapestry: 'framework, structure, combination',
  beacon: 'standard, model, reference',
  foster: 'enable, cultivate, build',
  fostered: 'enabled, cultivated, built',
  holistic: 'end-to-end, comprehensive, complete',
  vibrant: 'active, growing, high-velocity',
  'game-changer': 'significant advantage, high-impact',
  linchpin: 'key driver, central component',
  catalyst: 'driver, accelerator',
  nexus: 'hub, connection point, center',
  pivotal: 'critical, key, decisive',
  multifaceted: 'cross-functional, varied',
  seamless: 'integrated, direct, low-friction',
  unwavering: 'consistent, reliable',
  groundbreaking: 'pioneering, first-of-kind',
};

export const BANNED_PATTERNS: Array<{ regex: RegExp; name: string; message: string }> = [
  {
    regex: /\bnot (only|just)\b.*?\bbut (also)?\b/i,
    name: 'negative_parallelism_not_just_but',
    message: "Avoid artificial negative parallelism ('not only X, but also Y'). State positive accomplishments directly.",
  },
  {
    regex: /\brather than\b/i,
    name: 'negative_parallelism_rather_than',
    message: "Avoid contrast padding ('rather than X'). Focus on the chosen method and its direct outcome.",
  },
  {
    regex: /\b(stands as|serves as|marks a pivotal)\b/i,
    name: 'copulative_purple_prose',
    message: "Avoid copulative inflation ('stands as a testament'). Use active, direct transitive verbs.",
  },
];

/**
 * Runs deterministic pre-flight regex checks on input text.
 * Execution latency: <1ms in browser.
 */
export function runAntiAILinter(text: string): LintResult {
  if (!text || text.trim() === '') {
    return { passed: true, violations: [], score: 100 };
  }

  const violations: LintViolation[] = [];

  // 1. Audit Banned Vocabulary (case-insensitive word boundaries)
  for (const [bannedWord, replacementSuggestion] of Object.entries(BANNED_VOCABULARY)) {
    const wordRegex = new RegExp(`\\b${bannedWord}\\b`, 'i');
    const match = text.match(wordRegex);
    if (match) {
      violations.push({
        type: 'banned_word',
        match: match[0],
        message: `Banned AI cliché detected: "${match[0]}".`,
        suggestion: `Consider replacing with: ${replacementSuggestion}.`,
      });
    }
  }

  // 2. Audit Banned Syntax Patterns
  for (const pattern of BANNED_PATTERNS) {
    const match = text.match(pattern.regex);
    if (match) {
      violations.push({
        type: 'banned_pattern',
        match: match[0],
        message: pattern.message,
      });
    }
  }

  const passed = violations.length === 0;
  // Score formula: 100 base, -15 per violation, clamped to 0
  const score = Math.max(0, 100 - violations.length * 15);

  return { passed, violations, score };
}

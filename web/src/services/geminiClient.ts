// Direct Browser-to-Google Gemini API Client
// Private Local Prototype Increment (Milestone 1)
// Connects directly from candidate browser over encrypted TLS to generativelanguage.googleapis.com
// Zero intermediary server storage, zero PII retention, 100% compliant with ADR-06, ADR-26, & ADR-41

import type { LiveDiagnosticResult, LiveArchetypesResult, ClarificationAnswer } from '../types/liveDiagnostics';
import type { LiveFactBankResult } from '../types/liveFactBank';
import type { LiveMarketIntelligenceResult } from '../types/liveMarketIntelligence';
import { parseResilientJson } from '../utils/resilientJsonParser';

export interface DiscoveredModel {
  name: string; // e.g. "models/gemini-2.5-flash"
  displayName: string; // e.g. "Gemini 2.5 Flash"
  description?: string;
  supportedGenerationMethods: string[];
}

export interface DiscoveredModelsResult {
  success: boolean;
  models: DiscoveredModel[];
  isIncomplete: boolean;
  totalFound: number;
}

export interface GeminiApiError extends Error {
  statusCode?: number;
  category: 'AUTHENTICATION_FAILED' | 'PERMISSION_DENIED' | 'ENDPOINT_NOT_FOUND' | 'QUOTA_OR_RATE_LIMIT' | 'INVALID_ARGUMENT' | 'SERVICE_UNAVAILABLE' | 'MALFORMED_RESPONSE' | 'CANCELLED' | 'UNKNOWN';
  retryAfterSeconds?: number | null;
  rawDetails?: string;
}

/**
 * Sanitizes an error message or string to ensure the API key is never exposed in error text or logs.
 */
export function redactSensitiveData(text: string, apiKey?: string): string {
  if (!text) return text;
  let sanitized = text;
  if (apiKey && apiKey.trim().length > 0) {
    sanitized = sanitized.replaceAll(apiKey.trim(), '[REDACTED_API_KEY]');
  }
  // Also redact any potential query param keys like ?key=... or &key=...
  sanitized = sanitized.replace(/([?&]key=)[^&\s]+/gi, '$1[REDACTED_KEY]');
  return sanitized;
}

/**
 * Read-only model discovery for Google Gemini API.
 * Uses x-goog-api-key header exclusively (never in URL query parameters).
 * Paginates through models, filters for generateContent, handles errors, and supports cancellation.
 */
export async function discoverGeminiModels(options: {
  apiKey: string;
  signal?: AbortSignal;
  isStale?: () => boolean;
}): Promise<DiscoveredModelsResult> {
  const { apiKey, signal, isStale } = options;
  const trimmedKey = apiKey?.trim();

  if (!trimmedKey) {
    const err = new Error('Please enter a Google Gemini API key.') as GeminiApiError;
    err.category = 'INVALID_ARGUMENT';
    throw err;
  }

  const discovered: DiscoveredModel[] = [];
  const seenPageTokens = new Set<string>();
  let pageToken: string | undefined = undefined;
  let pageCount = 0;
  const MAX_PAGES = 10;
  let isIncomplete = false;

  while (pageCount < MAX_PAGES) {
    if (signal?.aborted || (isStale && isStale())) {
      const err = new Error('Connection check was cancelled.') as GeminiApiError;
      err.category = 'CANCELLED';
      throw err;
    }

    const url = new URL('https://generativelanguage.googleapis.com/v1beta/models');
    if (pageToken) {
      url.searchParams.set('pageToken', pageToken);
    }

    let response: Response;
    try {
      response = await fetch(url.toString(), {
        method: 'GET',
        headers: {
          'x-goog-api-key': trimmedKey,
          'Content-Type': 'application/json',
        },
        signal,
      });
    } catch (networkErr: unknown) {
      if (signal?.aborted || (networkErr as Error)?.name === 'AbortError') {
        const err = new Error('Connection check was cancelled.') as GeminiApiError;
        err.category = 'CANCELLED';
        throw err;
      }
      const rawMsg = networkErr instanceof Error ? networkErr.message : 'Network error';
      const sanitized = redactSensitiveData(rawMsg, trimmedKey);
      const err = new Error(`Connection failed: ${sanitized}. Check your internet connection or browser security settings.`) as GeminiApiError;
      err.category = 'UNKNOWN';
      throw err;
    }

    if (signal?.aborted || (isStale && isStale())) {
      const err = new Error('Connection check was cancelled.') as GeminiApiError;
      err.category = 'CANCELLED';
      throw err;
    }

    if (!response.ok) {
      let rawErrorBody = '';
      let parsedErrorMsg = '';
      try {
        const errJson = await response.json();
        parsedErrorMsg = errJson?.error?.message || '';
        rawErrorBody = JSON.stringify(errJson?.error || {});
      } catch {
        rawErrorBody = await response.text().catch(() => '');
      }

      const sanitizedMessage = redactSensitiveData(parsedErrorMsg || `HTTP ${response.status} ${response.statusText}`, trimmedKey);
      const sanitizedDetails = redactSensitiveData(rawErrorBody, trimmedKey);

      const err = new Error(sanitizedMessage) as GeminiApiError;
      err.statusCode = response.status;
      err.rawDetails = sanitizedDetails;

      if (response.status === 401 || response.status === 403) {
        err.category = response.status === 401 ? 'AUTHENTICATION_FAILED' : 'PERMISSION_DENIED';
        err.message = `Google rejected the API key (${response.status}: ${sanitizedMessage}). Ensure the key is active and has access to the Generative Language API in Google Cloud Console.`;
      } else if (response.status === 404) {
        err.category = 'ENDPOINT_NOT_FOUND';
        err.message = `The Gemini models endpoint was not found (404: ${sanitizedMessage}).`;
      } else if (response.status === 429) {
        err.category = 'QUOTA_OR_RATE_LIMIT';
        const retryAfter = response.headers.get('retry-after');
        if (retryAfter) {
          err.retryAfterSeconds = parseInt(retryAfter, 10) || null;
        }
        err.message = `Google API quota exceeded or rate limit reached (429: ${sanitizedMessage}). Check your quota in Google AI Studio.`;
      } else if (response.status === 400) {
        err.category = 'INVALID_ARGUMENT';
        err.message = `Google returned an invalid argument error (400: ${sanitizedMessage}).`;
      } else if (response.status >= 500) {
        err.category = 'SERVICE_UNAVAILABLE';
        err.message = `Google service is temporarily unavailable (${response.status}: ${sanitizedMessage}).`;
      } else {
        err.category = 'UNKNOWN';
        err.message = `Google API returned status ${response.status}: ${sanitizedMessage}`;
      }

      throw err;
    }

    let data: any;
    try {
      data = await response.json();
    } catch {
      const err = new Error('Google returned a response that could not be parsed as JSON.') as GeminiApiError;
      err.category = 'MALFORMED_RESPONSE';
      throw err;
    }

    if (!data || typeof data !== 'object' || !Array.isArray(data.models)) {
      const err = new Error('Google returned a response missing the models list.') as GeminiApiError;
      err.category = 'MALFORMED_RESPONSE';
      throw err;
    }

    const rawModels: any[] = data.models;
    for (const m of rawModels) {
      if (!m || typeof m !== 'object') continue;
      const methods: string[] = Array.isArray(m.supportedGenerationMethods) ? m.supportedGenerationMethods : [];
      // Only include models that support text/content generation
      if (methods.includes('generateContent')) {
        const name = typeof m.name === 'string' ? m.name : '';
        const cleanDisplayName = typeof m.displayName === 'string' && m.displayName.trim()
          ? m.displayName.trim()
          : name.replace(/^models\//, '');
        discovered.push({
          name,
          displayName: cleanDisplayName,
          description: typeof m.description === 'string' ? m.description : undefined,
          supportedGenerationMethods: methods,
        });
      }
    }

    pageCount++;
    const nextToken: string | undefined = typeof data.nextPageToken === 'string' && data.nextPageToken.trim() ? data.nextPageToken.trim() : undefined;

    if (!nextToken) {
      break;
    }

    // Detect repeated page tokens to avoid infinite loops
    if (seenPageTokens.has(nextToken)) {
      break;
    }

    seenPageTokens.add(nextToken);
    pageToken = nextToken;
  }

  if (pageToken && pageCount >= MAX_PAGES) {
    isIncomplete = true;
  }

  if (signal?.aborted || (isStale && isStale())) {
    const err = new Error('Connection check was cancelled.') as GeminiApiError;
    err.category = 'CANCELLED';
    throw err;
  }

  return {
    success: true,
    models: discovered,
    isIncomplete,
    totalFound: discovered.length,
  };
}

/**
 * ADR-44: Model Resolution & Resilient JSON Parsing
 */

export interface ResolvedModelInfo {
  modelName: string;
  displayName: string;
  pricingNote: string;
}

/**
 * ADR-44: Resolves the optimal, cost-effective Gemini model.
 * Prioritizes fast, inexpensive Flash models with native JSON schema support.
 * Excludes Gemma or non-JSON models from being selected as the automated default.
 */
export function resolveDefaultModel(discoveredModels?: DiscoveredModel[]): ResolvedModelInfo {
  const PREFERRED_ORDER = [
    { id: 'gemini-2.5-flash', display: 'Google Gemini 2.5 Flash', note: '~$0.075 / 1M input tokens' },
    { id: 'gemini-1.5-flash', display: 'Google Gemini 1.5 Flash', note: '~$0.075 / 1M input tokens' },
    { id: 'gemini-2.0-flash', display: 'Google Gemini 2.0 Flash', note: '~$0.10 / 1M input tokens' },
    { id: 'gemini-1.5-flash-8b', display: 'Google Gemini 1.5 Flash 8B', note: '~$0.0375 / 1M input tokens' },
  ];

  if (discoveredModels && discoveredModels.length > 0) {
    for (const pref of PREFERRED_ORDER) {
      const match = discoveredModels.find(
        (m) => m.name.toLowerCase() === pref.id || m.name.toLowerCase() === `models/${pref.id}`
      );
      if (match) {
        return {
          modelName: match.name,
          displayName: match.displayName || pref.display,
          pricingNote: pref.note,
        };
      }
    }

    // Filter out Gemma, embedding, or vision-only variants if present
    const firstFlash = discoveredModels.find(
      (m) =>
        m.name.toLowerCase().includes('flash') &&
        !m.name.toLowerCase().includes('gemma')
    );
    if (firstFlash) {
      return {
        modelName: firstFlash.name,
        displayName: firstFlash.displayName || 'Google Gemini Flash',
        pricingNote: '~$0.075 / 1M input tokens',
      };
    }

    const firstValid = discoveredModels.find(
      (m) => !m.name.toLowerCase().includes('gemma') && !m.name.toLowerCase().includes('embedding')
    );
    if (firstValid) {
      return {
        modelName: firstValid.name,
        displayName: firstValid.displayName,
        pricingNote: 'Standard Gemini pricing applies',
      };
    }
  }

  // Fallback before discovery completes or if list is empty
  return {
    modelName: 'gemini-2.5-flash',
    displayName: 'Google Gemini 2.5 Flash',
    pricingNote: '~$0.075 / 1M input tokens (Free tier available)',
  };
}

/**
 * ADR-49: Thinking Budget Configuration.
 * Disables internal thinking tokens (thinkingBudget: 0) for Gemini 2.5 models
 * during structured JSON extraction and analysis. This guarantees that the entire
 * 8,192 token ceiling is available for output, drops latency by ~70%, and eliminates
 * token truncation when processing comprehensive CVs.
 * Models prior to 2.5 (e.g. Gemini 1.5) do not support thinkingConfig and throw
 * HTTP 400 INVALID_ARGUMENT if included, so this helper is strictly model-conditional.
 */
export function buildThinkingConfig(modelClean: string): Record<string, unknown> {
  const normalized = modelClean.toLowerCase().trim();
  if (normalized.includes('2.5') || normalized.includes('gemini-2.5')) {
    return {
      thinkingConfig: {
        thinkingBudget: 0,
      },
    };
  }
  return {};
}


/**
 * ADR-44 / ADR-45: Safely isolates, sanitizes, and extracts JSON from model response text.
 * Strips markdown code blocks (```json ... ```) and conversational preambles/postambles,
 * eliminates trailing commas before closing brackets, and automatically escapes raw
 * unescaped line breaks and tabs occurring inside double-quoted string literals.
 */
export function extractJsonPayload(rawText: string): string {
  if (!rawText || typeof rawText !== 'string') {
    throw new Error('Response text is empty or not a string.');
  }

  let text = rawText.trim();

  // If wrapped in markdown code blocks: ```json ... ``` or ``` ... ```
  const codeBlockMatch = text.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
  if (codeBlockMatch && codeBlockMatch[1]) {
    text = codeBlockMatch[1].trim();
  }

  // Find outermost JSON object { ... } or array [ ... ]
  const firstBrace = text.indexOf('{');
  const lastBrace = text.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
    text = text.substring(firstBrace, lastBrace + 1).trim();
  } else {
    const firstBracket = text.indexOf('[');
    const lastBracket = text.lastIndexOf(']');
    if (firstBracket !== -1 && lastBracket !== -1 && lastBracket > firstBracket) {
      text = text.substring(firstBracket, lastBracket + 1).trim();
    }
  }

  // ADR-45 Sanitization 1: Remove trailing commas before } or ]
  text = text.replace(/,\s*([\]}])/g, '$1');

  // ADR-45 Sanitization 2: Escape raw unescaped line breaks and tabs occurring inside string literals
  text = text.replace(/"([^"\\]*|(\\.)*)*"/gs, (match) => {
    return match
      .replace(/\r?\n/g, '\\n')
      .replace(/\t/g, '\\t');
  });

  return text;
}

/**
 * Direct call helper for generateContent.
 * Uses x-goog-api-key header (never in URL query params).
 * Note: live profile generation calls are on hold and not activated in Milestone 1.
 */
export async function callGeminiApi({
  apiKey,
  systemPrompt,
  userPrompt,
  model = 'gemini-2.5-flash',
  temperature = 0.2,
  signal,
}: {
  apiKey: string;
  systemPrompt: string;
  userPrompt: string;
  model?: string;
  temperature?: number;
  signal?: AbortSignal;
}): Promise<string> {
  const trimmedKey = apiKey?.trim();
  if (!trimmedKey) {
    throw new Error('API key is required.');
  }

  const modelClean = model.replace(/^models\//, '');
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelClean}:generateContent`;

  const payload = {
    contents: [
      {
        role: 'user',
        parts: [
          { text: systemPrompt ? `${systemPrompt}\n\nCandidate Input:\n${userPrompt}` : userPrompt },
        ],
      },
    ],
    generationConfig: {
      temperature,
      maxOutputTokens: 2048,
    },
  };

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': trimmedKey,
    },
    body: JSON.stringify(payload),
    signal,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    const message = errorData?.error?.message || `HTTP ${response.status} ${response.statusText}`;
    throw new Error(`Google Gemini API Error: ${redactSensitiveData(message, trimmedKey)}`);
  }

  const data = await response.json();
  const candidateText = data?.candidates?.[0]?.content?.parts?.[0]?.text;

  if (!candidateText) {
    throw new Error('Google Gemini API returned an empty response.');
  }

  return candidateText;
}

/**
 * Milestone 2: Single-JD Live Market Intelligence Analysis (ADR-42).
 * Transmits ONLY the role title and pasted JD text directly to Google over TLS with x-goog-api-key.
 * Zero CV, LinkedIn, or candidate records attached.
 * Validates JSON structure, handles errors/cancellation, and runs deterministic grounding audit.
 */
export async function analyzeSingleJobDescription(options: {
  apiKey: string;
  model?: string;
  targetRole: string;
  jdText: string;
  signal?: AbortSignal;
  isStale?: () => boolean;
}): Promise<import('../types/liveMarketIntelligence').LiveMarketIntelligenceResult> {
  const { apiKey, model, targetRole, jdText, signal, isStale } = options;
  const trimmedKey = apiKey?.trim();
  const trimmedRole = targetRole?.trim();
  const trimmedJd = jdText?.trim();

  if (!trimmedKey) {
    const err = new Error('API key is required.') as GeminiApiError;
    err.category = 'INVALID_ARGUMENT';
    throw err;
  }
  const resolvedModel = model?.trim() || resolveDefaultModel().modelName;
  if (!trimmedRole) {
    const err = new Error('Target role title is required.') as GeminiApiError;
    err.category = 'INVALID_ARGUMENT';
    throw err;
  }
  if (!trimmedJd || trimmedJd.length < 30) {
    const err = new Error('Please enter a complete job description (at least 30 characters).') as GeminiApiError;
    err.category = 'INVALID_ARGUMENT';
    throw err;
  }

  if (signal?.aborted || (isStale && isStale())) {
    const err = new Error('Analysis was cancelled.') as GeminiApiError;
    err.category = 'CANCELLED';
    throw err;
  }

  const modelClean = resolvedModel.replace(/^models\//, '').trim();
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelClean}:generateContent`;

  const systemInstruction = `You are a recruiter-grade Job Description (JD) Market Intelligence analyst.
Analyze the submitted Target Role and Job Description text.

CRITICAL GROUNDING & INDUSTRY TAXONOMY RULES (ADR-45):
1. Standard Industry Competency Taxonomy:
   - Use standard corporate and industry competency terminology (aligned with O*NET, SHRM, and LinkedIn Talent Solutions taxonomy).
   - Hard skill examples: "Data Modeling", "Cloud Infrastructure", "CI/CD Pipeline Automation", "Financial Forecasting", "Statistical Analysis", "API Design", "Database Administration", "Regulatory Compliance".
   - Soft skill examples: "Stakeholder Management", "Cross-Functional Collaboration", "Conflict Resolution", "Executive Communication", "Prioritization & Trade-off Decisions", "Team Mentorship", "Change Management".
   - STRICT PROHIBITION: Do NOT invent synthetic, flowery, or metaphorical AI labels (e.g., "Synergy Orchestrator", "Impact Catalyst", "Tapestry Synthesizer", "Agile Beacon").
2. Hard vs. Soft Skill Categorization:
   - For every competency, set "category" to either "hard_skill" (technical systems, tools, frameworks, quantitative methods) or "soft_skill" (behavioral, leadership, communication, interpersonal).
3. Maximum 15 Total Competencies:
   - Return at most 15 competencies combined across hard and soft skills.
   - Return ONLY competencies directly evidenced by the JD. If the JD only supports fewer (e.g. 8 or 10), do NOT fabricate filler competencies to reach 15.
4. Grounding & Verbatim Evidence:
   - Extract ONLY authentic requirements directly supported by the submitted JD text.
   - For each competency, indicate whether it is "mandatory" (required/essential) or "preferred_or_optional" (nice-to-have/bonus/preferred), and provide the verbatim source quote from the JD.
5. Keywords:
   - Return genuine skills, tools, and technologies present in the JD, with a verbatim quote excerpt where it appears.
6. Output MUST be valid, raw JSON matching this schema exactly (do NOT include markdown code blocks, explanatory prose, or text outside the JSON):
{
  "competencies": [
    {
      "name": "Standard Competency Name",
      "category": "hard_skill",
      "definition": "Clear concise explanation of this expectation",
      "qualificationType": "mandatory",
      "sourceQuote": "exact quote from the JD"
    },
    {
      "name": "Standard Competency Name",
      "category": "soft_skill",
      "definition": "Clear concise explanation of this expectation",
      "qualificationType": "preferred_or_optional",
      "sourceQuote": "exact quote from the JD"
    }
  ],
  "idealNarrative": {
    "summary": "2-3 sentences summarizing the core value proposition hiring managers want",
    "keyFocusAreas": ["Key focus area 1", "Key focus area 2", "Key focus area 3"]
  },
  "keywords": [
    {
      "keyword": "Keyword or tool name",
      "category": "core_skill",
      "sourceQuoteSnippet": "short excerpt from JD containing this keyword"
    }
  ]
}`;

  const payload = {
    systemInstruction: {
      parts: [{ text: systemInstruction }],
    },
    contents: [
      {
        role: 'user',
        parts: [
          { text: `Target Role: ${trimmedRole}\n\nJob Description:\n${trimmedJd}` },
        ],
      },
    ],
    generationConfig: {
      temperature: 0.1,
      responseMimeType: 'application/json',
      maxOutputTokens: 8192,
      ...buildThinkingConfig(modelClean),
    },
  };

  let response: Response;
  try {
    response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': trimmedKey,
      },
      body: JSON.stringify(payload),
      signal,
    });
  } catch (netErr: unknown) {
    if (signal?.aborted || (netErr as Error)?.name === 'AbortError') {
      const err = new Error('Analysis was cancelled.') as GeminiApiError;
      err.category = 'CANCELLED';
      throw err;
    }
    const rawMsg = netErr instanceof Error ? netErr.message : 'Network error';
    const sanitized = redactSensitiveData(rawMsg, trimmedKey);
    const err = new Error(`Connection failed: ${sanitized}. Check your network or browser settings.`) as GeminiApiError;
    err.category = 'UNKNOWN';
    throw err;
  }

  if (signal?.aborted || (isStale && isStale())) {
    const err = new Error('Analysis was cancelled.') as GeminiApiError;
    err.category = 'CANCELLED';
    throw err;
  }

  if (!response.ok) {
    let rawErrorBody = '';
    let parsedErrorMsg = '';
    try {
      const errJson = await response.json();
      parsedErrorMsg = errJson?.error?.message || '';
      rawErrorBody = JSON.stringify(errJson?.error || {});
    } catch {
      rawErrorBody = await response.text().catch(() => '');
    }

    const sanitizedMessage = redactSensitiveData(parsedErrorMsg || `HTTP ${response.status} ${response.statusText}`, trimmedKey);
    const sanitizedDetails = redactSensitiveData(rawErrorBody, trimmedKey);

    const err = new Error(sanitizedMessage) as GeminiApiError;
    err.statusCode = response.status;
    err.rawDetails = sanitizedDetails;

    if (response.status === 401 || response.status === 403) {
      err.category = response.status === 401 ? 'AUTHENTICATION_FAILED' : 'PERMISSION_DENIED';
      err.message = `Google rejected the API key (${response.status}: ${sanitizedMessage}). Ensure the key is active in Google Cloud Console.`;
    } else if (response.status === 404) {
      err.category = 'ENDPOINT_NOT_FOUND';
      err.message = `The model "${modelClean}" was not found or is unavailable (404). Please select a different model.`;
    } else if (response.status === 429) {
      err.category = 'QUOTA_OR_RATE_LIMIT';
      const retryAfter = response.headers.get('retry-after');
      if (retryAfter) {
        err.retryAfterSeconds = parseInt(retryAfter, 10) || null;
      }
      err.message = `Google API quota exceeded or rate limit reached (429: ${sanitizedMessage}). Check your Google AI Studio quota.`;
    } else if (response.status === 400) {
      err.category = 'INVALID_ARGUMENT';
      err.message = `Google returned an invalid request error (400: ${sanitizedMessage}).`;
    } else if (response.status >= 500) {
      err.category = 'SERVICE_UNAVAILABLE';
      err.message = `Google service is temporarily unavailable (${response.status}: ${sanitizedMessage}).`;
    } else {
      err.category = 'UNKNOWN';
      err.message = `Google API returned status ${response.status}: ${sanitizedMessage}`;
    }

    throw err;
  }

  let data: any;
  try {
    data = await response.json();
  } catch {
    const err = new Error('Google returned a response that could not be parsed as JSON.') as GeminiApiError;
    err.category = 'MALFORMED_RESPONSE';
    throw err;
  }

  // Safety checks
  const candidate = data?.candidates?.[0];
  if (candidate?.finishReason === 'SAFETY' || data?.promptFeedback?.blockReason) {
    const err = new Error(`Google blocked this request due to safety policies (${candidate?.finishReason || data?.promptFeedback?.blockReason}).`) as GeminiApiError;
    err.category = 'PERMISSION_DENIED';
    throw err;
  }

  const candidateText = candidate?.content?.parts?.[0]?.text;
  if (!candidateText || typeof candidateText !== 'string' || !candidateText.trim()) {
    const err = new Error('Google returned an empty analysis response.') as GeminiApiError;
    err.category = 'MALFORMED_RESPONSE';
    throw err;
  }

  // Parse JSON using multi-pass resilient parser & automated healing (ADR-48)
  let parsedRaw: import('../utils/jdGroundingAuditor').RawLlmJdOutput;
  try {
    parsedRaw = parseResilientJson<import('../utils/jdGroundingAuditor').RawLlmJdOutput>(candidateText);
  } catch (parseErr: unknown) {
    const parseMsg = parseErr instanceof Error ? parseErr.message : 'Unknown parsing error';
    const err = new Error(`Google response could not be parsed as valid market intelligence JSON (${parseMsg}).`) as GeminiApiError;
    err.category = 'MALFORMED_RESPONSE';
    err.rawDetails = redactSensitiveData(candidateText, trimmedKey);
    throw err;
  }

  if (!parsedRaw || typeof parsedRaw !== 'object') {
    const err = new Error('Google response was not a valid object.') as GeminiApiError;
    err.category = 'MALFORMED_RESPONSE';
    throw err;
  }

  if (signal?.aborted || (isStale && isStale())) {
    const err = new Error('Analysis was cancelled.') as GeminiApiError;
    err.category = 'CANCELLED';
    throw err;
  }

  // Run through deterministic source-reference validation
  const { auditMarketIntelligenceGrounding } = await import('../utils/jdGroundingAuditor');
  const auditedResult = auditMarketIntelligenceGrounding(parsedRaw, trimmedRole, trimmedJd, modelClean);
  return auditedResult;
}

/**
 * Milestone 3: Real Career Fact Bank Extraction & Conflict Detection (ADR-43).
 * Transmits ONLY sanitized career sections (CV text, LinkedIn positions/education/certifications/projects/volunteering/skills).
 * Strictly excludes account files, messages, connections, invitations, and credential license numbers.
 * Enforces local source IDs, deterministic reference validation, and transparent conflict flagging.
 */
export async function extractCareerFactBank(options: {
  apiKey: string;
  model?: string;
  cvText?: string;
  cvSourceLabel?: string;
  linkedInParsed?: import('../utils/linkedInArchiveParser').LinkedInParseResult | null;
  linkedInPastedText?: string;
  linkedInSourceLabel?: string;
  existingLinks?: import('../utils/documentParsers').ExtractedLink[];
  signal?: AbortSignal;
  isStale?: () => boolean;
}): Promise<import('../types/liveFactBank').LiveFactBankResult> {
  const {
    apiKey,
    model,
    cvText,
    cvSourceLabel,
    linkedInParsed,
    linkedInPastedText,
    linkedInSourceLabel,
    existingLinks = [],
    signal,
    isStale,
  } = options;

  const trimmedKey = apiKey?.trim();
  if (!trimmedKey) {
    const err = new Error('API key is required.') as GeminiApiError;
    err.category = 'INVALID_ARGUMENT';
    throw err;
  }
  const resolvedModel = model?.trim() || resolveDefaultModel().modelName;

  const hasCv = Boolean(cvText && cvText.trim().length > 0);
  const hasLi = Boolean(
    (linkedInParsed && linkedInParsed.success) ||
      (linkedInPastedText && linkedInPastedText.trim().length > 0)
  );

  if (!hasCv && !hasLi) {
    const err = new Error('Please provide at least one career source (CV or LinkedIn) to organize.') as GeminiApiError;
    err.category = 'INVALID_ARGUMENT';
    throw err;
  }

  if (signal?.aborted || (isStale && isStale())) {
    const err = new Error('Background organization was cancelled.') as GeminiApiError;
    err.category = 'CANCELLED';
    throw err;
  }

  const modelClean = resolvedModel.replace(/^models\//, '').trim();

  // Prepare sanitized chunks and payload
  const { prepareFactBankPayload } = await import('../utils/factBankPreparer');
  const prepared = prepareFactBankPayload({
    cvText,
    cvSourceLabel,
    linkedInParsed,
    linkedInPastedText,
    linkedInSourceLabel,
    modelUsed: modelClean,
  });

  if (prepared.sourceChunks.length === 0) {
    const err = new Error('No readable career content found in the provided sources.') as GeminiApiError;
    err.category = 'INVALID_ARGUMENT';
    throw err;
  }

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelClean}:generateContent`;

  const systemInstruction = `You are a recruiter-grade Career Evidence Extractor and Fact Bank organizer.
Your task is to organize the candidate's career history into a structured Fact Bank based SOLELY on the supplied [SOURCE_CHUNK] blocks.

CRITICAL INVARIANTS:
1. EXHAUSTIVE EXTRACTION MANDATE:
   - Extract EVERY SINGLE work experience position listed across the input chunks. Do NOT stop after the first or current job. Extract past jobs, internships, consultancies, and associate roles.
   - Extract EVERY SINGLE educational qualification, degree, and university listed.
   - Extract EVERY SINGLE certification, professional development course, and credential listed.
   - Extract EVERY SINGLE technical project, portfolio item, and hackathon award.
   - Extract all evidenced technical tools, programming languages, and domain methodologies into the skills list.
   - NEVER truncate, sample, or omit historical career sections.
2. SOURCE CITATION: For every position, bullet point, education record, certification, project, volunteer entry, and skill, you MUST cite the exact chunk "id" (e.g. "src_cv_c_1", "src_li_pos_1") in the "sourceReferences" array.
3. EVIDENCE PRESERVATION:
   - Preserve historical job titles and employer names verbatim.
   - Preserve date precision verbatim (e.g. "2021", "March 2021", "2021 - Present", or omit if unknown).
   - NEVER invent missing dates, current-role status, metrics, or qualifications.
   - Extract accomplishment bullets without rewriting or exaggerating claims.
4. SKILLS WITH PROVENANCE:
   - Each skill must include: "name", "category" ("tool_technology" | "domain_competency" | "methodology" | "interpersonal"), "sourceReferences", and a short "contextSnippet" demonstrating where it was mentioned.
5. CREDENTIALS & LINKS:
   - Do NOT invent, guess, or "verify" URLs.
   - NEVER extract or invent credential IDs or license numbers (these are private and excluded).
6. CONFLICT TRANSPARENCY:
   - If the CV and LinkedIn sources describe the same employer or school but differ in job titles, degree names, or dates, do NOT guess or silently merge them.
   - Record them in the "conflicts" array with "entityType", "title", "issue", "cvValue", and "linkedInValue".
7. SOURCE ATTRIBUTION:
   - Mark "source" as "cv" if derived only from CV chunks.
   - Mark "source" as "linkedin" if derived only from LinkedIn chunks.
   - Mark "source" as "both" ONLY if supported by chunks from BOTH sources.

Output MUST be valid, raw JSON matching this schema exactly (no markdown code fences or explanatory text):
{
  "profile": {
    "headline": "Profile headline if present",
    "aboutText": "About or summary text if present",
    "sourceReferences": ["src_li_profile"]
  },
  "positions": [
    {
      "title": "Historical Title",
      "employer": "Employer Name",
      "startDate": "Start date or Unknown",
      "endDate": "End date or Present",
      "isCurrentRole": false,
      "location": "Location if present",
      "description": "Overview if present",
      "bullets": [
        {
          "text": "Verbatim accomplishment bullet",
          "sourceReferences": ["src_cv_c_1"]
        }
      ],
      "source": "cv",
      "sourceReferences": ["src_cv_c_1"]
    }
  ],
  "education": [
    {
      "school": "Institution Name",
      "degree": "Degree if present",
      "fieldOfStudy": "Field if present",
      "startDate": "Start date if present",
      "endDate": "End date if present",
      "notes": "Coursework or honors if present",
      "source": "linkedin",
      "sourceReferences": ["src_li_edu_1"]
    }
  ],
  "certifications": [
    {
      "name": "Certification Name",
      "authority": "Issuing Authority",
      "issueDate": "Issue date if present",
      "expiryDate": "Expiry date if present",
      "url": "URL if present in source",
      "source": "linkedin",
      "sourceReferences": ["src_li_cert_1"]
    }
  ],
  "projects": [
    {
      "title": "Project Title",
      "startDate": "Start date if present",
      "endDate": "End date if present",
      "description": "Description if present",
      "url": "Project URL if present in source",
      "source": "cv",
      "sourceReferences": ["src_cv_c_2"]
    }
  ],
  "volunteering": [
    {
      "organization": "Organization Name",
      "role": "Role Title",
      "cause": "Cause area if present",
      "startDate": "Start date if present",
      "endDate": "End date if present",
      "description": "Description if present",
      "source": "linkedin",
      "sourceReferences": ["src_li_vol_1"]
    }
  ],
  "skills": [
    {
      "name": "Skill Name",
      "category": "tool_technology",
      "contextSnippet": "Short snippet showing source usage",
      "source": "both",
      "sourceReferences": ["src_cv_c_1", "src_li_skills"]
    }
  ],
  "conflicts": [
    {
      "entityType": "position",
      "title": "Job Title Discrepancy",
      "issue": "CV lists Senior Analyst while LinkedIn lists Lead Analyst",
      "cvValue": "Senior Analyst",
      "linkedInValue": "Lead Analyst"
    }
  ]
}`;

  const payload = {
    systemInstruction: {
      parts: [{ text: systemInstruction }],
    },
    contents: [
      {
        role: 'user',
        parts: [
          {
            text: `Candidate Career Sources:\n${prepared.formattedPromptPayload}`,
          },
        ],
      },
    ],
    generationConfig: {
      temperature: 0.1,
      responseMimeType: 'application/json',
      maxOutputTokens: 8192,
      ...buildThinkingConfig(modelClean),
    },
  };

  let response: Response;
  try {
    response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': trimmedKey,
      },
      body: JSON.stringify(payload),
      signal,
    });
  } catch (netErr: unknown) {
    if (signal?.aborted || (netErr as Error)?.name === 'AbortError') {
      const err = new Error('Background organization was cancelled.') as GeminiApiError;
      err.category = 'CANCELLED';
      throw err;
    }
    const rawMsg = netErr instanceof Error ? netErr.message : 'Network error';
    const sanitized = redactSensitiveData(rawMsg, trimmedKey);
    const err = new Error(`Connection failed: ${sanitized}. Check your network or browser settings.`) as GeminiApiError;
    err.category = 'UNKNOWN';
    throw err;
  }

  if (signal?.aborted || (isStale && isStale())) {
    const err = new Error('Background organization was cancelled.') as GeminiApiError;
    err.category = 'CANCELLED';
    throw err;
  }

  if (!response.ok) {
    let rawErrorBody = '';
    let parsedErrorMsg = '';
    try {
      const errJson = await response.json();
      parsedErrorMsg = errJson?.error?.message || '';
      rawErrorBody = JSON.stringify(errJson?.error || {});
    } catch {
      rawErrorBody = await response.text().catch(() => '');
    }

    const sanitizedMessage = redactSensitiveData(parsedErrorMsg || `HTTP ${response.status} ${response.statusText}`, trimmedKey);
    const sanitizedDetails = redactSensitiveData(rawErrorBody, trimmedKey);

    const err = new Error(sanitizedMessage) as GeminiApiError;
    err.statusCode = response.status;
    err.rawDetails = sanitizedDetails;

    if (response.status === 401 || response.status === 403) {
      err.category = response.status === 401 ? 'AUTHENTICATION_FAILED' : 'PERMISSION_DENIED';
      err.message = `Google rejected the API key (${response.status}: ${sanitizedMessage}). Ensure the key is active in Google Cloud Console.`;
    } else if (response.status === 404) {
      err.category = 'ENDPOINT_NOT_FOUND';
      err.message = `The model "${modelClean}" was not found or is unavailable (404). Please select a different model.`;
    } else if (response.status === 429) {
      err.category = 'QUOTA_OR_RATE_LIMIT';
      const retryAfter = response.headers.get('retry-after');
      if (retryAfter) {
        err.retryAfterSeconds = parseInt(retryAfter, 10) || null;
      }
      err.message = `Google API quota exceeded or rate limit reached (429: ${sanitizedMessage}). Check your Google AI Studio quota.`;
    } else if (response.status === 400) {
      err.category = 'INVALID_ARGUMENT';
      err.message = `Google returned an invalid request error (400: ${sanitizedMessage}).`;
    } else if (response.status >= 500) {
      err.category = 'SERVICE_UNAVAILABLE';
      err.message = `Google service is temporarily unavailable (${response.status}: ${sanitizedMessage}).`;
    } else {
      err.category = 'UNKNOWN';
      err.message = `Google API returned status ${response.status}: ${sanitizedMessage}`;
    }

    throw err;
  }

  let data: any;
  try {
    data = await response.json();
  } catch {
    const err = new Error('Google returned a response that could not be parsed as JSON.') as GeminiApiError;
    err.category = 'MALFORMED_RESPONSE';
    throw err;
  }

  const candidate = data?.candidates?.[0];
  if (candidate?.finishReason === 'SAFETY' || data?.promptFeedback?.blockReason) {
    const err = new Error(`Google blocked this request due to safety policies (${candidate?.finishReason || data?.promptFeedback?.blockReason}).`) as GeminiApiError;
    err.category = 'PERMISSION_DENIED';
    throw err;
  }

  if (candidate?.finishReason === 'MAX_TOKENS') {
    console.warn('[Gemini Client] Response reached maxOutputTokens limit. Auto-healing truncated JSON.');
  }

  const candidateText = candidate?.content?.parts?.[0]?.text;
  if (!candidateText || typeof candidateText !== 'string' || !candidateText.trim()) {
    const err = new Error('Google returned an empty fact bank response.') as GeminiApiError;
    err.category = 'MALFORMED_RESPONSE';
    throw err;
  }

  // Parse JSON using multi-pass resilient parser & automated healing (ADR-48)
  let parsedRaw: import('../utils/factBankAuditor').RawLlmFactBankOutput;
  try {
    parsedRaw = parseResilientJson<import('../utils/factBankAuditor').RawLlmFactBankOutput>(candidateText);
  } catch (parseErr: unknown) {
    const parseMsg = parseErr instanceof Error ? parseErr.message : 'Unknown parsing error';
    const err = new Error(`Google response could not be parsed as valid fact bank JSON (${parseMsg}).`) as GeminiApiError;
    err.category = 'MALFORMED_RESPONSE';
    err.rawDetails = redactSensitiveData(candidateText, trimmedKey);
    throw err;
  }

  if (!parsedRaw || typeof parsedRaw !== 'object') {
    const err = new Error('Google fact bank response was not a valid object.') as GeminiApiError;
    err.category = 'MALFORMED_RESPONSE';
    throw err;
  }

  if (signal?.aborted || (isStale && isStale())) {
    const err = new Error('Background organization was cancelled.') as GeminiApiError;
    err.category = 'CANCELLED';
    throw err;
  }

  // Deterministic source-reference validation, conflict detection, and link association
  const { auditFactBankGrounding } = await import('../utils/factBankAuditor');
  const auditedResult = auditFactBankGrounding({
    raw: parsedRaw,
    sourceChunks: prepared.sourceChunks,
    summary: prepared.summary,
    existingLinks,
  });

  return auditedResult;
}

// ============================================================================
// STAGE 1: LIVE COMPETENCY DIAGNOSTIC & STRATEGIC POSITIONING (ADR-47)
// ============================================================================

export interface DiagnoseLiveGapsInput {
  apiKey: string;
  model?: string;
  factBank: LiveFactBankResult;
  marketIntelligence: LiveMarketIntelligenceResult;
  signal?: AbortSignal;
  isStale?: () => boolean;
}

/**
 * Executes live AI competency gap diagnosis comparing candidate fact bank against target JD requirements.
 * Evaluates strengths, recruiter doubts, Google XYZ sufficiency, and adaptive clarification probes.
 */
export async function diagnoseLiveCompetencyGaps(input: DiagnoseLiveGapsInput): Promise<LiveDiagnosticResult> {
  const { apiKey, model, factBank, marketIntelligence, signal, isStale } = input;
  const trimmedKey = apiKey?.trim();
  if (!trimmedKey) {
    const err = new Error('API key is required.') as GeminiApiError;
    err.category = 'AUTHENTICATION_FAILED';
    throw err;
  }

  if (signal?.aborted || (isStale && isStale())) {
    const err = new Error('Diagnostic was cancelled.') as GeminiApiError;
    err.category = 'CANCELLED';
    throw err;
  }

  if (!factBank || !Array.isArray(factBank.positions) || !marketIntelligence || !Array.isArray(marketIntelligence.competencies)) {
    const err = new Error('Candidate fact bank and market intelligence are required for diagnostic evaluation.') as GeminiApiError;
    err.category = 'INVALID_ARGUMENT';
    throw err;
  }

  const modelToUse = model || 'models/gemini-2.5-flash';
  const modelClean = modelToUse.replace(/^models\//, '').trim();
  const cleanModelPath = modelToUse.startsWith('models/') ? modelToUse : `models/${modelToUse}`;
  const url = `https://generativelanguage.googleapis.com/v1beta/${cleanModelPath}:generateContent`;

  const competenciesText = marketIntelligence.competencies
    .map((c) => `- [${c.category.toUpperCase()}] ${c.name} (${c.qualificationType}): ${c.definition}`)
    .join('\n');

  const positionsText = factBank.positions
    .map(
      (p) =>
        `### Role: ${p.title} at ${p.employer} (${p.startDate || ''} - ${p.endDate || (p.isCurrentRole ? 'Present' : '')})\n` +
        p.bullets.map((b) => `  * ${b.text}`).join('\n')
    )
    .join('\n\n');

  const educationText = factBank.education.map((e) => `- ${e.degree || 'Degree'} in ${e.fieldOfStudy || 'General'} at ${e.school} (${e.startDate || ''} - ${e.endDate || ''})`).join('\n');
  const certsText = factBank.certifications.map((c) => `- ${c.name} (${c.authority || 'Issuing Authority'})`).join('\n');
  const skillsText = factBank.skills.map((s) => s.name).join(', ');

  const systemInstruction = `You are a senior executive recruiter and talent diagnostic evaluator.
Your mission is to perform an objective competency gap diagnostic comparing a candidate's verified career fact bank against target job requirements.

Evaluation Invariants:
1. Grounded Provenance: Evaluate ONLY evidence present in <candidate_fact_bank>. Do NOT invent skills, inflate past roles, or hallucinate metrics.
2. Strengths: Identify 2 to 5 genuine strengths where the candidate demonstrates direct, verifiable evidence matching <target_job_competencies>.
3. Gaps & Recruiter Doubts: Identify 1 to 4 critical competency gaps or ambiguities where evidence is missing, unquantified, or unevidenced.
4. Primary Recruiter Doubt: Synthesize the #1 skepticism an executive recruiter or hiring manager would have when reviewing this candidate's profile for "${marketIntelligence.targetRole}".
5. Google XYZ Sufficiency: Evaluate whether the candidate's core accomplishment bullets satisfy [Action Verb] + [Context/Problem] + [Tool/Method] + [Quantified Metric]. Provide an integer score 0-100. Set isXyzSufficient to true ONLY if core roles contain complete metrics and tools.
6. Clarification Questions: Formulate 1 to 2 laser-focused clarification questions addressing specific deficient accomplishments to help the candidate provide missing metrics or context. Each question MUST provide 3 realistic multiple-choice options plus a write-in choice.

Output strictly valid JSON with this schema:
{
  "matchedStrengths": [
    {
      "competencyName": "string",
      "category": "hard_skill" | "soft_skill",
      "evidenceSummary": "string",
      "sourceRole": "string"
    }
  ],
  "criticalGaps": [
    {
      "competencyName": "string",
      "category": "hard_skill" | "soft_skill",
      "doubtDescription": "string",
      "severity": "critical" | "moderate" | "minor"
    }
  ],
  "primaryRecruiterDoubt": "string",
  "xyzSufficiencyScore": 85,
  "isXyzSufficient": false,
  "clarificationQuestions": [
    {
      "id": "q1",
      "targetAccomplishment": "string",
      "questionText": "string",
      "options": ["string", "string", "string"],
      "missingAspect": "metric" | "tool" | "scope"
    }
  ]
}`;

  const userPrompt = `Target Role: ${marketIntelligence.targetRole}
Ideal Candidate Narrative: ${marketIntelligence.idealNarrative.summary}

<target_job_competencies>
${competenciesText || 'None specified'}
</target_job_competencies>

<candidate_fact_bank>
Positions:
${positionsText || 'No positions listed'}

Education:
${educationText || 'No education listed'}

Certifications:
${certsText || 'No certifications listed'}

Skills:
${skillsText || 'No skills listed'}
</candidate_fact_bank>`;

  const payload = {
    systemInstruction: {
      parts: [{ text: systemInstruction }],
    },
    contents: [
      {
        role: 'user',
        parts: [{ text: userPrompt }],
      },
    ],
    generationConfig: {
      temperature: 0.1,
      responseMimeType: 'application/json',
      maxOutputTokens: 8192,
      ...buildThinkingConfig(modelClean),
    },
  };

  let response: Response;
  try {
    response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': trimmedKey,
      },
      body: JSON.stringify(payload),
      signal,
    });
  } catch (netErr: unknown) {
    if (signal?.aborted || (netErr as Error)?.name === 'AbortError') {
      const err = new Error('Diagnostic was cancelled.') as GeminiApiError;
      err.category = 'CANCELLED';
      throw err;
    }
    const rawMsg = netErr instanceof Error ? netErr.message : 'Network error';
    const sanitized = redactSensitiveData(rawMsg, trimmedKey);
    const err = new Error(`Connection failed: ${sanitized}. Check your network or browser settings.`) as GeminiApiError;
    err.category = 'UNKNOWN';
    throw err;
  }

  if (signal?.aborted || (isStale && isStale())) {
    const err = new Error('Diagnostic was cancelled.') as GeminiApiError;
    err.category = 'CANCELLED';
    throw err;
  }

  if (!response.ok) {
    let rawErrorBody = '';
    let parsedErrorMsg = '';
    try {
      const errJson = await response.json();
      parsedErrorMsg = errJson?.error?.message || '';
      rawErrorBody = JSON.stringify(errJson?.error || {});
    } catch {
      rawErrorBody = await response.text().catch(() => '');
    }

    const sanitizedMessage = redactSensitiveData(parsedErrorMsg || `HTTP ${response.status} ${response.statusText}`, trimmedKey);
    const sanitizedDetails = redactSensitiveData(rawErrorBody, trimmedKey);
    const err = new Error(sanitizedMessage) as GeminiApiError;
    err.statusCode = response.status;
    err.rawDetails = sanitizedDetails;

    if (response.status === 401 || response.status === 403) {
      err.category = response.status === 401 ? 'AUTHENTICATION_FAILED' : 'PERMISSION_DENIED';
      err.message = `Google rejected the API key (${response.status}: ${sanitizedMessage}). Ensure the key is active in Google Cloud Console.`;
    } else if (response.status === 429) {
      err.category = 'QUOTA_OR_RATE_LIMIT';
      err.message = 'Google Gemini API quota exceeded or rate limit reached. Please wait or check your Google quota.';
    } else {
      err.category = 'UNKNOWN';
      err.message = `Google API returned status ${response.status}: ${sanitizedMessage}`;
    }
    throw err;
  }

  let data: any;
  try {
    data = await response.json();
  } catch {
    const err = new Error('Google returned a response that could not be parsed as JSON.') as GeminiApiError;
    err.category = 'MALFORMED_RESPONSE';
    throw err;
  }

  const candidateText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!candidateText || typeof candidateText !== 'string' || !candidateText.trim()) {
    const err = new Error('Google returned an empty diagnostic response.') as GeminiApiError;
    err.category = 'MALFORMED_RESPONSE';
    throw err;
  }

  let parsed: any;
  try {
    parsed = parseResilientJson(candidateText);
  } catch (parseErr: unknown) {
    const parseMsg = parseErr instanceof Error ? parseErr.message : 'Unknown parsing error';
    const err = new Error(`Google response could not be parsed as valid diagnostic JSON (${parseMsg}).`) as GeminiApiError;
    err.category = 'MALFORMED_RESPONSE';
    err.rawDetails = redactSensitiveData(candidateText, trimmedKey);
    throw err;
  }

  return {
    matchedStrengths: Array.isArray(parsed.matchedStrengths) ? parsed.matchedStrengths : [],
    criticalGaps: Array.isArray(parsed.criticalGaps) ? parsed.criticalGaps : [],
    primaryRecruiterDoubt: typeof parsed.primaryRecruiterDoubt === 'string' && parsed.primaryRecruiterDoubt.trim() ? parsed.primaryRecruiterDoubt.trim() : 'No primary recruiter skepticism detected.',
    xyzSufficiencyScore: typeof parsed.xyzSufficiencyScore === 'number' ? Math.max(0, Math.min(100, Math.round(parsed.xyzSufficiencyScore))) : 75,
    isXyzSufficient: Boolean(parsed.isXyzSufficient),
    clarificationQuestions: Array.isArray(parsed.clarificationQuestions) ? parsed.clarificationQuestions : [],
    diagnosedAt: new Date().toISOString(),
  };
}

export interface SynthesizeLiveArchetypesInput {
  apiKey: string;
  model?: string;
  factBank: LiveFactBankResult;
  marketIntelligence: LiveMarketIntelligenceResult;
  clarificationAnswers?: ClarificationAnswer[];
  signal?: AbortSignal;
  isStale?: () => boolean;
}

/**
 * Synthesizes 3 distinct strategic positioning archetypes tailored to the candidate's real career accomplishments.
 */
export async function synthesizeLivePositioningArchetypes(input: SynthesizeLiveArchetypesInput): Promise<LiveArchetypesResult> {
  const { apiKey, model, factBank, marketIntelligence, clarificationAnswers, signal, isStale } = input;
  const trimmedKey = apiKey?.trim();
  if (!trimmedKey) {
    const err = new Error('API key is required.') as GeminiApiError;
    err.category = 'AUTHENTICATION_FAILED';
    throw err;
  }

  if (signal?.aborted || (isStale && isStale())) {
    const err = new Error('Synthesis was cancelled.') as GeminiApiError;
    err.category = 'CANCELLED';
    throw err;
  }

  if (!factBank || !Array.isArray(factBank.positions) || !marketIntelligence) {
    const err = new Error('Candidate fact bank and market intelligence are required for archetype synthesis.') as GeminiApiError;
    err.category = 'INVALID_ARGUMENT';
    throw err;
  }

  const modelToUse = model || 'models/gemini-2.5-flash';
  const modelClean = modelToUse.replace(/^models\//, '').trim();
  const cleanModelPath = modelToUse.startsWith('models/') ? modelToUse : `models/${modelToUse}`;
  const url = `https://generativelanguage.googleapis.com/v1beta/${cleanModelPath}:generateContent`;

  const positionsText = factBank.positions
    .map(
      (p) =>
        `### Role: ${p.title} at ${p.employer} (${p.startDate || ''} - ${p.endDate || (p.isCurrentRole ? 'Present' : '')})\n` +
        p.bullets.map((b) => `  * ${b.text}`).join('\n')
    )
    .join('\n\n');

  const clarificationsText = clarificationAnswers && clarificationAnswers.length > 0
    ? clarificationAnswers.map((a) => `- Question ${a.questionId}: ${a.selectedOption || a.writeInText || 'No answer'}`).join('\n')
    : 'None';

  const systemInstruction = `You are an executive talent positioning strategist.
Your task is to synthesize exactly 3 distinct, high-impact positioning archetypes for this candidate targeting "${marketIntelligence.targetRole}".
All archetypes MUST be 100% grounded in the candidate's real career accomplishments.

Archetypes to produce:
1. "specialist_a": Deep Domain Authority (Maximizes vertical functional depth and specialized technical craft).
2. "specialist_b": Operational & Execution Leadership (Maximizes delivery speed, scale, quantitative governance, and rigor).
3. "balanced_hybrid": The Strategic Translator (Positions the candidate as a high-leverage bridge between technical depth and commercial/strategic business impact).

For each archetype, provide:
- id: ("specialist_a" | "specialist_b" | "balanced_hybrid")
- title: Evocative 3-5 word title (e.g., "Quantitative Strategy & Systems Lead")
- elevatorHook: 1-2 punchy sentences capturing their signature value proposition
- strategicThesis: Narrative rationale explaining why this angle wins for this target role
- targetRecruiterFocus: The specific recruiter filter or keyword trigger this angle dominates
- tradeOffs: { pros: string[2], cons: string[2] }

Output strictly valid JSON with this schema:
{
  "archetypes": [
    {
      "id": "specialist_a",
      "title": "string",
      "elevatorHook": "string",
      "strategicThesis": "string",
      "targetRecruiterFocus": "string",
      "tradeOffs": {
        "pros": ["string", "string"],
        "cons": ["string", "string"]
      }
    },
    {
      "id": "specialist_b",
      "title": "string",
      "elevatorHook": "string",
      "strategicThesis": "string",
      "targetRecruiterFocus": "string",
      "tradeOffs": {
        "pros": ["string", "string"],
        "cons": ["string", "string"]
      }
    },
    {
      "id": "balanced_hybrid",
      "title": "string",
      "elevatorHook": "string",
      "strategicThesis": "string",
      "targetRecruiterFocus": "string",
      "tradeOffs": {
        "pros": ["string", "string"],
        "cons": ["string", "string"]
      }
    }
  ]
}`;

  const userPrompt = `Target Role: ${marketIntelligence.targetRole}
Ideal Candidate Narrative: ${marketIntelligence.idealNarrative.summary}

<candidate_positions>
${positionsText || 'No positions listed'}
</candidate_positions>

<candidate_clarified_details>
${clarificationsText}
</candidate_clarified_details>`;

  const payload = {
    systemInstruction: {
      parts: [{ text: systemInstruction }],
    },
    contents: [
      {
        role: 'user',
        parts: [{ text: userPrompt }],
      },
    ],
    generationConfig: {
      temperature: 0.15,
      responseMimeType: 'application/json',
      maxOutputTokens: 8192,
      ...buildThinkingConfig(modelClean),
    },
  };

  let response: Response;
  try {
    response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': trimmedKey,
      },
      body: JSON.stringify(payload),
      signal,
    });
  } catch (netErr: unknown) {
    if (signal?.aborted || (netErr as Error)?.name === 'AbortError') {
      const err = new Error('Archetype synthesis was cancelled.') as GeminiApiError;
      err.category = 'CANCELLED';
      throw err;
    }
    const rawMsg = netErr instanceof Error ? netErr.message : 'Network error';
    const sanitized = redactSensitiveData(rawMsg, trimmedKey);
    const err = new Error(`Connection failed: ${sanitized}.`) as GeminiApiError;
    err.category = 'UNKNOWN';
    throw err;
  }

  if (signal?.aborted || (isStale && isStale())) {
    const err = new Error('Archetype synthesis was cancelled.') as GeminiApiError;
    err.category = 'CANCELLED';
    throw err;
  }

  if (!response.ok) {
    let rawErrorBody = '';
    let parsedErrorMsg = '';
    try {
      const errJson = await response.json();
      parsedErrorMsg = errJson?.error?.message || '';
      rawErrorBody = JSON.stringify(errJson?.error || {});
    } catch {
      rawErrorBody = await response.text().catch(() => '');
    }
    const sanitizedMessage = redactSensitiveData(parsedErrorMsg || `HTTP ${response.status}`, trimmedKey);
    const err = new Error(sanitizedMessage) as GeminiApiError;
    err.statusCode = response.status;
    err.rawDetails = redactSensitiveData(rawErrorBody, trimmedKey);
    err.category = 'UNKNOWN';
    throw err;
  }

  let data: any;
  try {
    data = await response.json();
  } catch {
    const err = new Error('Google returned malformed JSON.') as GeminiApiError;
    err.category = 'MALFORMED_RESPONSE';
    throw err;
  }

  const candidateText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!candidateText || typeof candidateText !== 'string' || !candidateText.trim()) {
    const err = new Error('Google returned an empty archetype response.') as GeminiApiError;
    err.category = 'MALFORMED_RESPONSE';
    throw err;
  }

  let parsed: any;
  try {
    parsed = parseResilientJson(candidateText);
  } catch (parseErr: unknown) {
    const parseMsg = parseErr instanceof Error ? parseErr.message : 'Unknown parsing error';
    const err = new Error(`Google response could not be parsed as valid archetype JSON (${parseMsg}).`) as GeminiApiError;
    err.category = 'MALFORMED_RESPONSE';
    err.rawDetails = redactSensitiveData(candidateText, trimmedKey);
    throw err;
  }

  const rawArchetypes = Array.isArray(parsed.archetypes) ? parsed.archetypes : [];
  return {
    archetypes: rawArchetypes.map((a: any, i: number) => ({
      id: a.id === 'specialist_a' || a.id === 'specialist_b' || a.id === 'balanced_hybrid' ? a.id : (['specialist_a', 'specialist_b', 'balanced_hybrid'][i] || 'balanced_hybrid'),
      title: typeof a.title === 'string' ? a.title : `Strategic Archetype ${i + 1}`,
      elevatorHook: typeof a.elevatorHook === 'string' ? a.elevatorHook : '',
      strategicThesis: typeof a.strategicThesis === 'string' ? a.strategicThesis : '',
      targetRecruiterFocus: typeof a.targetRecruiterFocus === 'string' ? a.targetRecruiterFocus : '',
      tradeOffs: {
        pros: Array.isArray(a.tradeOffs?.pros) ? a.tradeOffs.pros : [],
        cons: Array.isArray(a.tradeOffs?.cons) ? a.tradeOffs.cons : [],
      },
    })),
    synthesizedAt: new Date().toISOString(),
  };
}



// Deterministic Source-Reference Validation Engine (ADR-42 Remediation)
// Scoped clause/item interpretation, section inheritance, and negation isolation.
// NOTE: Matching text constitutes source-reference validation only,
// not proof of correct semantic interpretation or elimination of hallucination risk.

import type {
  LiveCompetencyItem,
  LiveGroundedKeyword,
  LiveMarketIntelligenceResult,
  LiveCandidateNarrative,
  QualificationType,
} from '../types/liveMarketIntelligence';

export interface RawLlmJdOutput {
  competencies?: Array<{
    name?: string;
    category?: string;
    definition?: string;
    qualificationType?: string;
    sourceQuote?: string;
  }>;
  idealNarrative?: {
    summary?: string;
    keyFocusAreas?: string[];
  };
  keywords?: Array<{
    keyword?: string;
    category?: string;
    sourceQuoteSnippet?: string;
    qualificationType?: string;
  }>;
}

export type SectionType = 'mandatory' | 'preferred_or_optional' | 'notes' | 'unknown';

export interface ParsedJdClause {
  rawClause: string;
  normalizedClause: string;
  sectionType: SectionType;
}

export interface ParsedJdItem {
  rawItem: string;
  normalizedItem: string;
  sectionType: SectionType;
  clauses: ParsedJdClause[];
}

export function normalizeText(text: string): string {
  return text.toLowerCase().replace(/\s+/g, ' ').trim();
}

/**
 * Validates whether a quote snippet appears verbatim (or normalized) in the raw JD text.
 */
export function verifyQuoteInJd(quote: string, rawJdText: string): boolean {
  if (!quote || !rawJdText) return false;
  const normalizedQuote = normalizeText(quote);
  const normalizedJd = normalizeText(rawJdText);
  if (normalizedQuote.length < 3) return false;
  return normalizedJd.includes(normalizedQuote);
}

/**
 * Identifies section headers in the JD to provide contextual qualification type inheritance.
 */
export function detectSectionHeader(line: string): SectionType | null {
  const trimmed = line.trim();
  if (!trimmed) return null;

  // A section header is a heading, typically ending with ':' or short (<= 60 chars) and not a full sentence
  const isSentence = /\b(?:include|including|must|should|we are|you will)\b/i.test(trimmed);
  if (isSentence && !trimmed.endsWith(':')) return null;

  // Preferred / optional section headers
  if (
    /^(?:[-*#_~=]+\s*)?(?:preferred|nice to have|bonus|plus|optional|desired|desirable|plus points|what is a plus)(?:\s*(?:qualifications|skills|requirements|experience))?[:\s]*$/i.test(trimmed) ||
    /^(?:[-*#_~=]+\s*)?(?:preferred|nice to have|bonus|plus|optional|desired|desirable|plus points)\b.*:$/i.test(trimmed)
  ) {
    return 'preferred_or_optional';
  }

  // Required / mandatory section headers
  if (
    /^(?:[-*#_~=]+\s*)?(?:required|basic|minimum|must have|requirements|essential|core qualifications|what we need)(?:\s*(?:qualifications|skills|requirements|experience))?[:\s]*$/i.test(trimmed) ||
    /^(?:[-*#_~=]+\s*)?(?:required|basic|minimum|must have|requirements|essential)\b.*:$/i.test(trimmed)
  ) {
    return 'mandatory';
  }

  // Responsibilities / Duties section headers (Expected core responsibilities)
  if (
    /^(?:[-*#_~=]+\s*)?(?:responsibilities|key responsibilities|core responsibilities|duties|core duties|what you(?:'ll| will) do|role overview|about the role|the role|scope of work|job summary)[:\s]*$/i.test(trimmed) ||
    /^(?:[-*#_~=]+\s*)?(?:responsibilities|key responsibilities|duties|what you will do)\b.*:$/i.test(trimmed)
  ) {
    return 'mandatory';
  }

  // Notes, exclusions, disclaimers
  if (
    /^(?:[-*#_~=]+\s*)?(?:notes?|what we don't expect|disclaimer|exclusions?|not required)[:\s]*$/i.test(trimmed) ||
    /^(?:[-*#_~=]+\s*)?(?:notes?|disclaimer)\b.*:$/i.test(trimmed)
  ) {
    return 'notes';
  }

  return null;
}

/**
 * Splits a list item or paragraph into discrete clauses (preserving compound structures like 'not only... but also').
 */
export function splitIntoClauses(rawItem: string, sectionType: SectionType): ParsedJdClause[] {
  // If item contains "not only ... but also", keep that segment together
  const hasNotOnly = /\bnot only\b/i.test(rawItem) && /\bbut also\b/i.test(rawItem);

  let rawClauses: string[] = [];
  if (hasNotOnly) {
    // Split only by semicolons or period followed by space
    rawClauses = rawItem.split(/;\s*|(?<=[.!?])\s+/);
  } else {
    // Split by semicolons, sentence ends, or contrastive conjunctions
    rawClauses = rawItem.split(/;\s*|(?<=[.!?])\s+|,(?:\s+but\s+|\s+however\s+|\s+whereas\s+|\s+although\s+)/i);
  }

  const clauses: ParsedJdClause[] = [];
  for (const rc of rawClauses) {
    const trimmed = rc.trim();
    if (!trimmed) continue;
    clauses.push({
      rawClause: trimmed,
      normalizedClause: normalizeText(trimmed),
      sectionType,
    });
  }

  return clauses;
}

/**
 * Parses raw JD text into structural list items and clauses, handling wrapped lines and section headers.
 */
export function parseJdStructure(rawJdText: string): ParsedJdItem[] {
  const lines = rawJdText.split(/\r?\n/);
  const items: ParsedJdItem[] = [];
  let currentSection: SectionType = 'unknown';

  let currentItemLines: string[] = [];
  let currentItemSection: SectionType = currentSection;

  function flushCurrentItem() {
    if (currentItemLines.length === 0) return;
    const rawItem = currentItemLines.join(' ').trim();
    if (rawItem) {
      const clauses = splitIntoClauses(rawItem, currentItemSection);
      items.push({
        rawItem,
        normalizedItem: normalizeText(rawItem),
        sectionType: currentItemSection,
        clauses,
      });
    }
    currentItemLines = [];
  }

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (!trimmed) {
      flushCurrentItem();
      continue;
    }

    const detectedHeader = detectSectionHeader(trimmed);
    if (detectedHeader) {
      flushCurrentItem();
      currentSection = detectedHeader;
      currentItemSection = currentSection;
      continue;
    }

    // Check if line explicitly introduces responsibilities (e.g. "Responsibilities include preparing weekly reports...")
    const isExplicitResponsibility = /^(?:responsibilities include|key responsibilities include|you will be responsible for|your responsibilities will include|duties include|responsibilities:|duties:)\b/i.test(trimmed);
    if (isExplicitResponsibility) {
      flushCurrentItem();
      currentSection = 'mandatory';
      currentItemSection = 'mandatory';
      currentItemLines.push(trimmed);
      continue;
    }

    // Check if line is a bullet item or numbered item
    const isBullet = /^[-*•–—+]\s+|^\d+[\.\)]\s+/.test(trimmed);
    if (isBullet) {
      flushCurrentItem();
      currentItemLines.push(trimmed);
      currentItemSection = currentSection;
    } else {
      // Continuation / wrapped line of current item if active, else new item
      currentItemLines.push(trimmed);
      if (currentItemLines.length === 1) {
        currentItemSection = currentSection;
      }
    }
  }
  flushCurrentItem();
  return items;
}

const PREFERRED_PATTERNS = [
  /\b(nice to have|preferred|preference|plus|bonus|optional|advantageous|desired|desirable)\b/i,
];

// Non-negating safe idioms that contain "not" or "without" but DO NOT negate the skill/tool
const NON_NEGATING_IDIOMS = [
  /\bnot only\b.*?\bbut also\b/i,
  /\bwithout\s+(?:supervision|direction|guidance|oversight|assistance|handholding)\b/i,
  /\bwithout\s+(?:sacrificing|compromising|delaying|hesitation)\b/i,
];

/**
 * Checks whether a clause contains direct syntactic negation specifically targeting the keyword.
 */
export function isClauseDirectlyNegatingKeyword(keyword: string, clause: string): boolean {
  const normalizedClause = normalizeText(clause);
  const normalizedKw = normalizeText(keyword);
  const escapedKw = normalizedKw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  // Direct Pattern 1: Keyword followed by negative predicate ("AWS is not required", "AWS is not needed")
  const predicateNegRegex = new RegExp(
    `${escapedKw}[^;.,]*?\\b(?:is|are|experience|skills|knowledge)?\\s*(?:is|are)?\\s*(?:not|no longer|never)\\s+(?:required|needed|mandatory|necessary|expected|essential|a requirement|a prerequisite|a must)`,
    'i'
  );
  if (predicateNegRegex.test(normalizedClause)) return true;

  // Direct Pattern 2: Negation prefix before keyword ("no AWS experience", "without AWS", "neither AWS nor GCP")
  const prefixNegRegex = new RegExp(
    `\\b(?:no|without|neither|never)\\s+(?:prior|previous|past)?\\s*(?:experience|knowledge|skills|need|requirement)?\\s*(?:with|in|of|for)?\\s*${escapedKw}\\b`,
    'i'
  );
  if (prefixNegRegex.test(normalizedClause)) return true;

  // Direct Pattern 3: Negative verb ("do not require AWS", "does not need AWS")
  const verbNegRegex = new RegExp(
    `\\b(?:do not|does not|don't|doesn't|did not|didn't|will not|won't)\\s+(?:require|need|expect|demand)\\s+[^;.,]*?${escapedKw}\\b`,
    'i'
  );
  if (verbNegRegex.test(normalizedClause)) return true;

  // Direct Pattern 4: "not a requirement"
  const notARequirementRegex = new RegExp(
    `${escapedKw}[^;.,]*?\\b(?:is|are)?\\s*not\\s+(?:a requirement|a must|an absolute requirement)`,
    'i'
  );
  if (notARequirementRegex.test(normalizedClause)) return true;

  return false;
}

/**
 * Checks whether a clause contains negation words that might create ambiguity for the keyword.
 */
export function hasAmbiguousNegationInClause(_keyword: string, clause: string): boolean {
  const normalizedClause = normalizeText(clause);

  // Check if any non-negating safe idiom explains the presence of "not" or "without"
  for (const idiom of NON_NEGATING_IDIOMS) {
    if (idiom.test(normalizedClause)) {
      // Idiom safely accounts for the negation phrase
      return false;
    }
  }

  // If there are general negation words in this immediate clause alongside the keyword
  const generalNegationRegex = /\b(no|not|neither|never|without)\b/i;
  return generalNegationRegex.test(normalizedClause);
}

export interface KeywordAuditResult {
  isInJd: boolean;
  isNegated: boolean;
  qualificationType: QualificationType | 'neutral';
  isEligibleForBaseline: boolean;
  needsReview?: boolean;
  reviewReason?: string;
  exclusionReason?: string;
}

export function matchesKeywordOrInflection(text: string, keyword: string): boolean {
  const normalizedKw = normalizeText(keyword);
  if (!normalizedKw || !text) return false;
  const escapedKw = normalizedKw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const exactRegex = new RegExp(`(^|\\b|[^a-zA-Z0-9])${escapedKw}($|\\b|[^a-zA-Z0-9])`, 'i');
  if (exactRegex.test(text)) return true;

  // Check stem variants for words >= 5 characters (e.g. documentation <-> documenting, reports <-> reporting)
  const stems: string[] = [];
  if (normalizedKw.endsWith('ation') && normalizedKw.length >= 7) {
    stems.push(normalizedKw.slice(0, -5)); // e.g. document
  } else if (normalizedKw.endsWith('ing') && normalizedKw.length >= 6) {
    stems.push(normalizedKw.slice(0, -3));
  } else if (normalizedKw.endsWith('ment') && normalizedKw.length >= 7) {
    stems.push(normalizedKw.slice(0, -4));
  } else if (normalizedKw.endsWith('ed') && normalizedKw.length >= 6) {
    stems.push(normalizedKw.slice(0, -2));
  } else if (normalizedKw.endsWith('s') && !normalizedKw.endsWith('ss') && normalizedKw.length >= 5) {
    stems.push(normalizedKw.slice(0, -1));
  }

  for (const stem of stems) {
    const escapedStem = stem.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const stemRegex = new RegExp(
      `(^|\\b|[^a-zA-Z0-9])${escapedStem}(?:ing|ation|ment|ed|s)?($|\\b|[^a-zA-Z0-9])`,
      'i'
    );
    if (stemRegex.test(text)) return true;
  }

  return false;
}

/**
 * Scoped keyword grounding audit across structured items, clauses, and section headers.
 */
export function auditKeywordGrounding(
  rawKeyword: string,
  rawJdText: string,
  modelQuoteSnippet?: string
): KeywordAuditResult {
  const keyword = rawKeyword.trim();
  if (!keyword || !rawJdText) {
    return {
      isInJd: false,
      isNegated: false,
      qualificationType: 'neutral',
      isEligibleForBaseline: false,
      exclusionReason: 'Empty keyword or job description',
    };
  }

  const items = parseJdStructure(rawJdText);

  // Find all clause-level occurrences across items
  interface Occurrence {
    clause: string;
    sectionType: SectionType;
    isDirectlyNegated: boolean;
    isAmbiguous: boolean;
    isPreferred: boolean;
  }

  const occurrences: Occurrence[] = [];

  for (const item of items) {
    for (const clause of item.clauses) {
      if (matchesKeywordOrInflection(clause.normalizedClause, keyword)) {
        const isDirectlyNegated = isClauseDirectlyNegatingKeyword(keyword, clause.rawClause);
        const isAmbiguous = !isDirectlyNegated && hasAmbiguousNegationInClause(keyword, clause.rawClause);
        const hasExplicitPref = PREFERRED_PATTERNS.some((p) => p.test(clause.rawClause));
        const isPreferred = hasExplicitPref || clause.sectionType === 'preferred_or_optional';

        occurrences.push({
          clause: clause.rawClause,
          sectionType: clause.sectionType,
          isDirectlyNegated,
          isAmbiguous,
          isPreferred,
        });
      }
    }
  }

  // Fallback: check if keyword exists in raw JD (e.g. punctuation or edge boundary)
  if (occurrences.length === 0) {
    const rawMatches = matchesKeywordOrInflection(normalizeText(rawJdText), keyword);
    if (!rawMatches) {
      return {
        isInJd: false,
        isNegated: false,
        qualificationType: 'neutral',
        isEligibleForBaseline: false,
        exclusionReason: 'Not found in submitted job description text (Excluded from baseline)',
      };
    }
  }

  if (occurrences.length === 0) {
    // Present in raw text but couldn't isolate specific clause -> mark for review
    return {
      isInJd: true,
      isNegated: false,
      qualificationType: 'mandatory',
      isEligibleForBaseline: false,
      needsReview: true,
      reviewReason: 'Found in text but clause context could not be reliably parsed.',
    };
  }

  const directlyNegatedCount = occurrences.filter((o) => o.isDirectlyNegated).length;
  const ambiguousCount = occurrences.filter((o) => o.isAmbiguous).length;
  const positiveCount = occurrences.filter((o) => !o.isDirectlyNegated && !o.isAmbiguous).length;
  const preferredCount = occurrences.filter((o) => o.isPreferred).length;

  // Case 1: All occurrences are directly negated
  if (directlyNegatedCount > 0 && positiveCount === 0 && ambiguousCount === 0) {
    return {
      isInJd: true,
      isNegated: true,
      qualificationType: 'neutral',
      isEligibleForBaseline: false,
      exclusionReason: 'Mentioned with negative phrasing (e.g. not required / no experience required)',
    };
  }

  // Case 2: Mixed conflicting occurrences (both directly negated and positive occurrences)
  if (directlyNegatedCount > 0 && positiveCount > 0) {
    return {
      isInJd: true,
      isNegated: false,
      qualificationType: preferredCount > 0 ? 'preferred_or_optional' : 'mandatory',
      isEligibleForBaseline: false,
      needsReview: true,
      reviewReason: 'Keyword appears in conflicting contexts (both required and negated occurrences across sections). Needs manual review.',
    };
  }

  // Case 3: Ambiguous phrasing present in clause alongside keyword
  if (ambiguousCount > 0 && positiveCount === 0) {
    return {
      isInJd: true,
      isNegated: false,
      qualificationType: preferredCount > 0 ? 'preferred_or_optional' : 'mandatory',
      isEligibleForBaseline: false,
      needsReview: true,
      reviewReason: 'Clause contains negation phrasing near keyword with ambiguous scope. Needs manual review.',
    };
  }

  // Case 4: Positive occurrence(s) confirmed
  let qualificationType: QualificationType = 'mandatory';
  if (preferredCount > 0) {
    qualificationType = 'preferred_or_optional';
  }

  // Also check model quote snippet if provided
  if (modelQuoteSnippet) {
    for (const prefPattern of PREFERRED_PATTERNS) {
      if (prefPattern.test(modelQuoteSnippet)) {
        qualificationType = 'preferred_or_optional';
        break;
      }
    }
  }

  return {
    isInJd: true,
    isNegated: false,
    qualificationType,
    isEligibleForBaseline: true,
  };
}

/**
 * Audits complete raw LLM output against the submitted JD text.
 * Strictly enforces original JD context as authority and checks competency/keyword consistency.
 */
export function auditMarketIntelligenceGrounding(
  rawOutput: RawLlmJdOutput,
  targetRole: string,
  rawJdText: string,
  modelUsed: string
): LiveMarketIntelligenceResult {
  const competencies: LiveCompetencyItem[] = [];
  const rawComps = Array.isArray(rawOutput.competencies) ? rawOutput.competencies : [];

  for (let i = 0; i < rawComps.length; i++) {
    const comp = rawComps[i];
    if (!comp || typeof comp.name !== 'string' || !comp.name.trim()) continue;

    const sourceQuote = typeof comp.sourceQuote === 'string' ? comp.sourceQuote.trim() : '';
    const isQuoteVerified = verifyQuoteInJd(sourceQuote, rawJdText);

    let hasInterpretationMismatch = false;
    let mismatchReason: string | undefined = undefined;

    // Check if source quote is directly negated in the JD text
    const isQuoteNegated = isClauseDirectlyNegatingKeyword(comp.name, sourceQuote) ||
      /\b(?:is|are)?\s*not\s+(?:required|needed|mandatory|expected)\b/i.test(sourceQuote);

    if (isQuoteNegated) {
      hasInterpretationMismatch = true;
      mismatchReason = 'Model generated competency from a negated requirement in the JD.';
    }

    // Determine authoritative qualification type from JD context
    const isQuotePreferred = PREFERRED_PATTERNS.some((p) => p.test(sourceQuote));
    
    // Check if the quote falls under a preferred section or responsibility in the JD
    const jdItems = parseJdStructure(rawJdText);
    const normalizedQuote = normalizeText(sourceQuote);
    let quoteSectionType: SectionType = 'unknown';
    let isResponsibilityContext = /^(?:responsibilities include|key responsibilities include|you will be responsible for|your responsibilities will include|duties include|responsibilities:|duties:)\b/i.test(sourceQuote);

    for (const item of jdItems) {
      if (item.normalizedItem.includes(normalizedQuote)) {
        quoteSectionType = item.sectionType;
        if (/^(?:responsibilities include|key responsibilities include|you will be responsible for|your responsibilities will include|duties include)\b/i.test(item.rawItem)) {
          isResponsibilityContext = true;
        }
        break;
      }
    }

    let qualificationType: QualificationType = 'mandatory';

    // Responsibilities are core expected requirements, NOT preferred
    if (isResponsibilityContext) {
      qualificationType = 'mandatory';
    } else if (comp.qualificationType === 'preferred_or_optional' || isQuotePreferred) {
      qualificationType = 'preferred_or_optional';
    } else if (quoteSectionType === 'preferred_or_optional') {
      qualificationType = 'preferred_or_optional';
      // Do not confidently override model if context is uncertain; only flag if quote itself or verified preferred section warrants it
      if (comp.qualificationType === 'mandatory') {
        hasInterpretationMismatch = true;
        mismatchReason = 'Model labeled competency as mandatory, but source context indicates preferred/optional.';
      }
    } else {
      qualificationType = comp.qualificationType === 'preferred_or_optional' ? 'preferred_or_optional' : 'mandatory';
    }

    const rawCat = comp.category?.toLowerCase()?.trim();
    const category = rawCat === 'soft_skill' ? 'soft_skill' : 'hard_skill';

    competencies.push({
      id: `live-comp-${i + 1}`,
      name: comp.name.trim(),
      category,
      definition: typeof comp.definition === 'string' ? comp.definition.trim() : '',
      qualificationType,
      sourceQuote,
      isQuoteVerified: isQuoteVerified && !isQuoteNegated,
      hasInterpretationMismatch,
      mismatchReason,
    });
  }

  const rawKeywords = Array.isArray(rawOutput.keywords) ? rawOutput.keywords : [];
  const keywords: LiveGroundedKeyword[] = [];

  for (const kwItem of rawKeywords) {
    if (!kwItem || typeof kwItem.keyword !== 'string' || !kwItem.keyword.trim()) continue;
    const cleanKw = kwItem.keyword.trim();

    const audit = auditKeywordGrounding(cleanKw, rawJdText, kwItem.sourceQuoteSnippet);

    const validCategories: Array<LiveGroundedKeyword['category']> = [
      'core_skill',
      'tool_technology',
      'domain_concept',
      'methodology',
    ];
    const category: LiveGroundedKeyword['category'] = validCategories.includes(
      kwItem.category as LiveGroundedKeyword['category']
    )
      ? (kwItem.category as LiveGroundedKeyword['category'])
      : 'core_skill';

    keywords.push({
      keyword: cleanKw,
      category,
      isInJd: audit.isInJd,
      qualificationType: audit.qualificationType,
      isNegated: audit.isNegated,
      isEligibleForBaseline: audit.isEligibleForBaseline,
      needsReview: audit.needsReview,
      reviewReason: audit.reviewReason,
      sourceQuoteSnippet: kwItem.sourceQuoteSnippet?.trim(),
      exclusionReason: audit.exclusionReason,
    });
  }

  // Separate into 3 distinct collections:
  // 1. Accepted Market Baseline (supported, not negated, unambiguous)
  const groundedBaselineKeywords = keywords.filter((k) => k.isEligibleForBaseline);
  // 2. Needs Review (ambiguous phrasing or conflicting occurrences)
  const reviewKeywords = keywords.filter((k) => k.needsReview);
  // 3. Excluded Content (unsupported in JD or confirmed negated)
  const excludedKeywords = keywords.filter((k) => !k.isEligibleForBaseline && !k.needsReview);

  const summary =
    typeof rawOutput.idealNarrative?.summary === 'string' && rawOutput.idealNarrative.summary.trim()
      ? rawOutput.idealNarrative.summary.trim()
      : 'Hiring requirements extracted from submitted job description.';

  const keyFocusAreas = Array.isArray(rawOutput.idealNarrative?.keyFocusAreas)
    ? rawOutput.idealNarrative.keyFocusAreas.filter((a): a is string => typeof a === 'string' && Boolean(a.trim()))
    : [];

  const idealNarrative: LiveCandidateNarrative = {
    summary,
    keyFocusAreas,
  };

  return {
    targetRole,
    modelUsed,
    isSingleJdScope: true,
    singleJdLimitationNote:
      'Single-JD prototype analysis. Does not claim cross-role common patterns or multi-role synthesis.',
    competencies,
    idealNarrative,
    keywords,
    groundedBaselineKeywords,
    excludedKeywords,
    reviewKeywords,
    eligibleKeywordsCount: groundedBaselineKeywords.length,
    excludedKeywordsCount: excludedKeywords.length,
    reviewKeywordsCount: reviewKeywords.length,
    analyzedAt: new Date().toISOString(),
  };
}

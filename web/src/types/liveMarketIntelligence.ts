export type QualificationType = 'mandatory' | 'preferred_or_optional';
export type CompetencyCategory = 'hard_skill' | 'soft_skill';

export interface LiveCompetencyItem {
  id: string;
  name: string;
  category: CompetencyCategory;
  definition: string;
  qualificationType: QualificationType;
  sourceQuote: string;
  isQuoteVerified: boolean;
  hasInterpretationMismatch?: boolean;
  mismatchReason?: string;
}

export interface LiveCandidateNarrative {
  summary: string;
  keyFocusAreas: string[];
}

export interface LiveGroundedKeyword {
  keyword: string;
  category: 'core_skill' | 'tool_technology' | 'domain_concept' | 'methodology';
  isInJd: boolean;
  qualificationType: QualificationType | 'neutral';
  isNegated: boolean; // e.g., "no prior coding experience required"
  isEligibleForBaseline: boolean; // MUST be in JD, not negated, and not ambiguous
  needsReview?: boolean; // Set when context is ambiguous or conflicting
  reviewReason?: string;
  sourceQuoteSnippet?: string;
  exclusionReason?: string;
}

export interface LiveMarketIntelligenceResult {
  targetRole: string;
  modelUsed: string;
  isSingleJdScope: boolean;
  singleJdLimitationNote: string;
  competencies: LiveCompetencyItem[];
  idealNarrative: LiveCandidateNarrative;
  keywords: LiveGroundedKeyword[];
  groundedBaselineKeywords: LiveGroundedKeyword[];
  excludedKeywords: LiveGroundedKeyword[];
  reviewKeywords: LiveGroundedKeyword[];
  eligibleKeywordsCount: number;
  excludedKeywordsCount: number;
  reviewKeywordsCount: number;
  analyzedAt: string;
  isOutdated?: boolean;
}

export interface LiveJdAnalysisInput {
  targetRole: string;
  jdText: string;
  selectedModel: string;
}

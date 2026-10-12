/**
 * Type definitions for Stage 2: Recruiter SEO Blueprint & Keyword Architecture
 * Strictly conforming to ADR-34 and Figma PRODUCT_HANDOFF.txt
 */

export type KeywordFitCategory = 'direct_proof' | 'transferable' | 'needs_confirmation';

export type KeywordProvenance =
  | 'Source-backed'
  | 'Source-backed (Aligned)'
  | 'User-confirmed'
  | 'Excluded because it is unsupported';

export interface TargetTitleOption {
  id: string;
  title: string;
  tag: string;
  subtitle: string;
  fromStage1: string;
  sourceRationale: string;
  isHybrid?: boolean;
}

export interface KeywordFitItem {
  id: string;
  keyword: string;
  category: KeywordFitCategory;
  provenance: KeywordProvenance;
  sourceEvidence: string;
  alignedFrom?: string;
  promptQuestion?: string;
  promptExplanation?: string;
  targetRoleHint?: string;
  employerAssociation?: string;
  roleAssociation?: string;
  isIncluded: boolean;
  priority: 'lead' | 'support';
  isPinned: boolean;
}

export interface SeoBlueprintState {
  selectedTitleId: string;
  keywords: KeywordFitItem[];
  pinnedSkillIds: string[];
  isBlueprintApproved: boolean;
  approvalTimestamp?: string;
}

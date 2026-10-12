// Type definitions for Stage 1 Real Background Fact Bank Extraction (Milestone 3 / ADR-43)
// Enforces source-backed provenance, complete evidence preservation,
// strict payload exclusions, transparent conflict detection, and optional review.

import type { ExtractedLink } from '../utils/documentParsers';

export interface SourceChunk {
  id: string; // e.g. "src_cv_p1", "src_li_pos_1"
  source: 'cv' | 'linkedin';
  section: 'profile' | 'position' | 'education' | 'certification' | 'project' | 'volunteering' | 'skills' | 'text';
  label: string;
  text: string;
}

export interface ExtractedFactProfile {
  headline?: string;
  aboutText?: string;
  sourceReferences: string[];
  isSourceBacked: boolean;
  auditNotice?: string;
}

export interface ExtractedFactBullet {
  id: string;
  text: string;
  sourceReferences: string[];
  isSourceBacked: boolean;
  auditNotice?: string;
}

export interface ExtractedFactPosition {
  id: string;
  title: string;
  employer: string;
  startDate?: string;
  endDate?: string;
  isCurrentRole?: boolean;
  location?: string;
  description?: string;
  bullets: ExtractedFactBullet[];
  source: 'cv' | 'linkedin' | 'both';
  sourceReferences: string[];
  isSourceBacked: boolean;
  auditNotice?: string;
}

export interface ExtractedFactEducation {
  id: string;
  school: string;
  degree?: string;
  fieldOfStudy?: string;
  startDate?: string;
  endDate?: string;
  notes?: string;
  source: 'cv' | 'linkedin' | 'both';
  sourceReferences: string[];
  isSourceBacked: boolean;
  auditNotice?: string;
}

export interface ExtractedFactCertification {
  id: string;
  name: string;
  authority?: string;
  issueDate?: string;
  expiryDate?: string;
  url?: string;
  // Credential IDs / License numbers are strictly excluded from AI payload by default
  source: 'cv' | 'linkedin' | 'both';
  sourceReferences: string[];
  isSourceBacked: boolean;
  auditNotice?: string;
}

export interface ExtractedFactProject {
  id: string;
  title: string;
  startDate?: string;
  endDate?: string;
  description?: string;
  url?: string;
  source: 'cv' | 'linkedin' | 'both';
  sourceReferences: string[];
  isSourceBacked: boolean;
  auditNotice?: string;
}

export interface ExtractedFactVolunteer {
  id: string;
  organization: string;
  role?: string;
  cause?: string;
  startDate?: string;
  endDate?: string;
  description?: string;
  source: 'cv' | 'linkedin' | 'both';
  sourceReferences: string[];
  isSourceBacked: boolean;
  auditNotice?: string;
}

export interface ExtractedFactSkill {
  id: string;
  name: string;
  category?: 'tool_technology' | 'domain_competency' | 'methodology' | 'interpersonal';
  contextSnippet?: string;
  source: 'cv' | 'linkedin' | 'both';
  sourceReferences: string[];
  isSourceBacked: boolean;
  auditNotice?: string;
}

export interface FactConflict {
  id: string;
  entityType: 'position' | 'education' | 'certification' | 'project' | 'volunteering';
  title: string;
  issue: string;
  cvValue?: string;
  linkedInValue?: string;
  status: 'unresolved' | 'user_confirmed';
  resolutionNote?: string;
}

export interface FactBankSourceSummary {
  cvIncluded: boolean;
  cvCharCount: number;
  cvSourceLabel: string;
  linkedInIncluded: boolean;
  linkedInRecordCount: number;
  linkedInSourceLabel: string;
  modelUsed: string;
  sanitizedPayloadCharCount: number;
  excludedSections: string[];
}

export interface LiveFactBankResult {
  profile?: ExtractedFactProfile;
  positions: ExtractedFactPosition[];
  education: ExtractedFactEducation[];
  certifications: ExtractedFactCertification[];
  projects: ExtractedFactProject[];
  volunteering: ExtractedFactVolunteer[];
  skills: ExtractedFactSkill[];
  links: ExtractedLink[];
  conflicts: FactConflict[];
  sourceChunks: SourceChunk[];
  sourceSummary: FactBankSourceSummary;
  extractedAt: string;
  isOutdated?: boolean;
  reviewStatus: 'unreviewed' | 'user_confirmed';
}

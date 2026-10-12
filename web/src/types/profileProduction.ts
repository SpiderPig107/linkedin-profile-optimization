/**
 * TypeScript Data Models for Stage 3: Profile Construction & Section Approvals
 * Adheres to ADR-35 and Figma PRODUCT_HANDOFF specifications.
 */

export interface RoleBulletDraft {
  id: string;
  originalEvidence: string;
  draftText: string;
  userEditedText?: string;
  allocatedKeywords: string[];
  isEdited: boolean;
}

export interface RoleExperienceDraft {
  roleId: string;
  company: string;
  title: string;
  tenure: string;
  bullets: RoleBulletDraft[];
  atomicSkillTags: string[]; // Max 5 skills per role
  isApproved: boolean;
}

export type SampleScenarioId = 'maya' | 'alex';

export type CredentialClassification =
  | 'degree'
  | 'continuing_education'
  | 'professional_certification';

export interface CredentialEntryDraft {
  id: string;
  classification: CredentialClassification;
  institution: string;
  name: string;
  fieldOfStudy?: string;
  dateRange: string;
  description?: string;
  verificationUrl?: string;
  isVerificationPageOnly?: boolean; // Informational program page notice
  credentialId?: string; // Stored discretely, omitted from narrative
  atomicSkillTags: string[]; // Max 5 skills per entry
  isApproved: boolean;
  isEdited?: boolean;
}

export interface ProjectEntryDraft {
  id: string;
  title: string;
  dateRange: string;
  description: string;
  projectUrl?: string;
  isSampleLink?: boolean; // Labeled sample repository link
  atomicSkillTags: string[]; // Max 5 skills per entry
  isApproved: boolean;
  isEdited?: boolean;
}

export interface TraceableSkillItem {
  id: string;
  name: string;
  category: 'industry_knowledge' | 'tools_technologies' | 'interpersonal';
  source: string; // e.g., 'CV: Excel reports', 'LinkedIn: weekly updates', 'User-confirmed'
  isPinned: boolean;
  isIncluded: boolean;
}

export interface SkillCategoryGroup {
  id: string;
  label: string;
  skills: TraceableSkillItem[];
}

export type AboutAngleKey = 'operational_depth' | 'cross_functional' | 'hybrid_bridge' | 'custom_thesis';

export interface AboutAngleOption {
  key: AboutAngleKey;
  label: string;
  description: string;
}

export type AboutLengthKey = 'concise' | 'balanced' | 'deep';

export interface AboutLengthBracket {
  key: AboutLengthKey;
  label: string;
  charRange: string;
  minChars: number;
  maxChars: number;
}

export interface AboutPreference {
  angle: AboutAngleKey;
  customThesis?: string;
  lengthBracket: AboutLengthKey;
}

export interface AboutSectionDraft {
  angle: AboutAngleKey;
  customThesis?: string;
  lengthBracket: AboutLengthKey;
  draftText: string;
  userEditedText?: string;
  charCount: number;
  isEdited: boolean;
  isApproved: boolean;
}

export interface HeadlineOptionDraft {
  id: string;
  anchorTitle: string; // Must strictly match currently approved title
  supportingWording: string;
  headlineText: string;
  charCount: number;
  isCustomEdited?: boolean;
}

export interface Stage3SectionApprovalState {
  experienceApproved: boolean;
  educationApproved: boolean;
  certificationsApproved: boolean;
  projectsApproved: boolean;
  skillsBankApproved: boolean;
  aboutApproved: boolean;
  headlineApproved: boolean;
}

export type Stage3StepKey =
  | 'step3_experience'
  | 'step3_education'
  | 'step3_certifications'
  | 'step3_projects'
  | 'step3_skills'
  | 'step3_about_style'
  | 'step3_about_review'
  | 'step3_headline';

export interface Stage4Payload {
  scenarioId: SampleScenarioId;
  anchorTitle: string;
  headline: HeadlineOptionDraft;
  aboutDraft: AboutSectionDraft;
  experienceRoles: RoleExperienceDraft[];
  educationEntries: CredentialEntryDraft[];
  certificationEntries: CredentialEntryDraft[];
  projects: ProjectEntryDraft[];
  skillCategories: SkillCategoryGroup[];
  pinnedSkills: import('./seoBlueprint').KeywordFitItem[];
  keywordItems: import('./seoBlueprint').KeywordFitItem[];
  approvals: Stage3SectionApprovalState;
}



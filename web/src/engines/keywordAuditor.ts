/**
 * web/src/engines/keywordAuditor.ts
 * Role-Level Relevance Gating & Honest Omission Auditor (ADR-23).
 * Verifies that target blueprint skills are mapped only to evidenced roles,
 * preventing artificial skill grafting onto unaligned historical positions.
 */

export interface RoleAuditInput {
  roleTitle: string;
  companyName: string;
  isLegacyOrUnaligned: boolean;
  assignedSkills: string[];
  rawExperienceText: string;
}

export interface RoleAuditResult {
  roleTitle: string;
  companyName: string;
  isZeroBlueprintRole: boolean;
  exceedsSkillLimit: boolean;
  assignedSkills: string[];
  validSkills: string[];
  ungroundedSkills: string[];
  passed: boolean;
  message: string;
}

export const MAX_SKILLS_PER_ROLE = 5;

/**
 * Audits tagged skills on a candidate role against raw evidence and honest omission rules.
 */
export function auditRoleKeywords(role: RoleAuditInput): RoleAuditResult {
  const isZeroBlueprintRole = role.isLegacyOrUnaligned;
  const exceedsSkillLimit = role.assignedSkills.length > MAX_SKILLS_PER_ROLE;
  const rawTextLower = (role.rawExperienceText || '').toLowerCase();

  const validSkills: string[] = [];
  const ungroundedSkills: string[] = [];

  for (const skill of role.assignedSkills) {
    const skillNormalized = skill.toLowerCase().trim();
    // Check if skill is evidenced in raw text
    const hasEvidence = rawTextLower.includes(skillNormalized) ||
      (skillNormalized === 'spring boot' && rawTextLower.includes('spring')) ||
      (skillNormalized === 'microservices' && rawTextLower.includes('microservice')) ||
      (skillNormalized === 'saas' && (rawTextLower.includes('saas') || rawTextLower.includes('ticketing platform')));

    if (hasEvidence) {
      validSkills.push(skill);
    } else {
      ungroundedSkills.push(skill);
    }
  }

  // If this is a Zero-Blueprint role, it must have 0 ungrounded blueprint skills forced into it
  let passed = !exceedsSkillLimit;
  let message = 'Role passes relevance gating and honest omission standards.';

  if (exceedsSkillLimit) {
    passed = false;
    message = `Role exceeds the maximum limit of ${MAX_SKILLS_PER_ROLE} tagged skills (${role.assignedSkills.length} assigned).`;
  } else if (isZeroBlueprintRole && ungroundedSkills.length > 0) {
    passed = false;
    message = `Honest Omission violation: Skill "${ungroundedSkills.join(', ')}" artificially grafted onto legacy unaligned role without raw CV proof.`;
  }

  return {
    roleTitle: role.roleTitle,
    companyName: role.companyName,
    isZeroBlueprintRole,
    exceedsSkillLimit,
    assignedSkills: role.assignedSkills,
    validSkills,
    ungroundedSkills,
    passed,
    message,
  };
}

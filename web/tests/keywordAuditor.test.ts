import { describe, it, expect } from 'vitest';
import { auditRoleKeywords, MAX_SKILLS_PER_ROLE } from '../src/engines/keywordAuditor';

describe('keywordAuditor Engine (ADR-23 Role-Level Relevance Gating)', () => {
  it('should pass an aligned role with valid evidenced skills under the 5-skill limit', () => {
    const roleInput = {
      roleTitle: 'Major Project Manager',
      companyName: 'SECUTIX',
      isLegacyOrUnaligned: false,
      assignedSkills: ['SaaS', 'Project Management', 'Customer Service'],
      rawExperienceText: 'Provide Professional service and customer service to Major clients regarding ticketing platform SaaS. Project management across teams.',
    };

    const result = auditRoleKeywords(roleInput);
    expect(result.passed).toBe(true);
    expect(result.validSkills).toHaveLength(3);
    expect(result.ungroundedSkills).toHaveLength(0);
    expect(result.exceedsSkillLimit).toBe(false);
  });

  it('should flag roles exceeding the maximum of 5 tagged skills', () => {
    const roleInput = {
      roleTitle: 'Senior Software Engineer',
      companyName: 'CloudScale',
      isLegacyOrUnaligned: false,
      assignedSkills: ['Go', 'Redis', 'Docker', 'Kubernetes', 'Kafka', 'Python'],
      rawExperienceText: 'Engineered Go microservices with Redis, Docker, Kubernetes, Kafka, and Python.',
    };

    const result = auditRoleKeywords(roleInput);
    expect(result.passed).toBe(false);
    expect(result.exceedsSkillLimit).toBe(true);
    expect(result.assignedSkills.length).toBeGreaterThan(MAX_SKILLS_PER_ROLE);
    expect(result.message).toContain('exceeds the maximum limit');
  });

  it('should flag Honest Omission violations when modern target skills are grafted onto legacy unaligned roles', () => {
    const roleInput = {
      roleTitle: 'Technician and Training Specialist',
      companyName: 'Intel Products Vietnam',
      isLegacyOrUnaligned: true, // Legacy zero-blueprint role
      assignedSkills: ['Google Ads', 'Digital Advertising'], // Hallucinated modern skills
      rawExperienceText: 'Lead project team to improve factory technician training quality. SOP compliance.',
    };

    const result = auditRoleKeywords(roleInput);
    expect(result.passed).toBe(false);
    expect(result.isZeroBlueprintRole).toBe(true);
    expect(result.ungroundedSkills).toContain('Google Ads');
    expect(result.message).toContain('Honest Omission violation');
  });
});

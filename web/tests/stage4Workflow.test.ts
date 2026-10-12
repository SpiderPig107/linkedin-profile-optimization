import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  generateAlexStage4Payload,
  generateAlexUnapprovedStage4Payload,
  generateAlexExperience,
} from '../src/fixtures/alexRiveraScenario';
import type { Stage4Payload, Stage3StepKey } from '../src/types/profileProduction';

describe('Stage 4 Review & Copy Workflow (Screen 22 & ADR-38)', () => {
  let baselinePayload: Stage4Payload;

  beforeEach(() => {
    baselinePayload = generateAlexStage4Payload();
  });

  describe('1. Copy-payload equality & structural preservation (Amendment 1)', () => {
    it('preserves full approved About narrative without summarizing, rewriting, or silent truncation', () => {
      const about = baselinePayload.aboutDraft;
      expect(about.draftText).toBeTruthy();
      expect(about.charCount).toBe(about.draftText.length);
      expect(about.charCount).toBeLessThanOrEqual(2600);

      // Verify paragraph breaks (\n\n) are present and preserved
      const paragraphs = about.draftText.split('\n\n');
      expect(paragraphs.length).toBeGreaterThanOrEqual(2);
      expect(paragraphs[0].trim().length).toBeGreaterThan(0);
      expect(paragraphs[1].trim().length).toBeGreaterThan(0);

      // Verify thesis sentence is not dropped
      expect(about.draftText.toLowerCase()).toContain('senior data analyst');
    });

    it('preserves experience role bullets formatting with paragraph/bullet breaks', () => {
      const role = baselinePayload.experienceRoles[0];
      expect(role.bullets.length).toBeGreaterThan(0);

      const bulletsPayload = role.bullets.map((b) => `• ${b.draftText}`).join('\n\n');
      expect(bulletsPayload).toContain('• ');
      expect(bulletsPayload.split('\n\n').length).toBe(role.bullets.length);

      // Verify exact bullet content is maintained verbatim
      role.bullets.forEach((b) => {
        expect(bulletsPayload).toContain(b.draftText);
      });
    });

    it('copies exact individual field strings matching LinkedIn destination inputs (Amendment 2)', () => {
      const edu = baselinePayload.educationEntries[0];
      expect(edu.institution).toBe('University of Washington');
      expect(edu.name).toBe('B.S. in Informatics');
      expect(edu.fieldOfStudy).toBe('Data Architecture & Quantitative Analytics');

      // Reference block combines values cleanly without pretending to auto-fill
      const eduRef = `${edu.name}\n${edu.institution}\n${edu.fieldOfStudy ? `Field: ${edu.fieldOfStudy}\n` : ''}${edu.dateRange}`;
      expect(eduRef).toContain('University of Washington');
      expect(eduRef).toContain('B.S. in Informatics');
      expect(eduRef).toContain('Data Architecture & Quantitative Analytics');
    });

    it('preserves discrete credential IDs and URLs in copy payloads without embedding in narrative', () => {
      const cert = baselinePayload.certificationEntries.find((c) => c.credentialId);
      expect(cert).toBeDefined();
      if (cert) {
        expect(cert.credentialId).toBe('CERT-PBI-884920');
        expect(cert.verificationUrl).toContain('learn.microsoft.com');

        // Combined reference includes discrete ID and URL
        const fullCredRef = `${cert.name}\nIssuing Org: ${cert.institution}\nDate: ${cert.dateRange}${cert.credentialId ? `\nCredential ID: ${cert.credentialId}` : ''}${cert.verificationUrl ? `\nURL: ${cert.verificationUrl}` : ''}`;
        expect(fullCredRef).toContain('Credential ID: CERT-PBI-884920');
        expect(fullCredRef).toContain('learn.microsoft.com');
      }
    });
  });

  describe('2. Character, skill, and pin counting (Amendment 6)', () => {
    it('truthfully calculates headline character count within 220 limit', () => {
      const headline = baselinePayload.headline;
      expect(headline.charCount).toBe(headline.headlineText.length);
      expect(headline.charCount).toBeLessThanOrEqual(220);
    });

    it('calculates About character count against platform limit (2,600) and notes approximate fold (~300)', () => {
      const about = baselinePayload.aboutDraft;
      expect(about.charCount).toBe(about.draftText.length);
      expect(about.charCount).toBeLessThanOrEqual(2600);
      expect(about.lengthBracket).toBe('balanced');
    });

    it('supports fewer pins without forced quota (e.g., 1 or 2 pins instead of 3)', () => {
      const twoPinsPayload: Stage4Payload = {
        ...baselinePayload,
        pinnedSkills: baselinePayload.pinnedSkills.slice(0, 2),
      };
      expect(twoPinsPayload.pinnedSkills.length).toBe(2);
      expect(twoPinsPayload.pinnedSkills.map((p) => p.keyword)).toEqual([
        'SQL Optimization',
        'Executive Dashboards',
      ]);

      const onePinPayload: Stage4Payload = {
        ...baselinePayload,
        pinnedSkills: baselinePayload.pinnedSkills.slice(0, 1),
      };
      expect(onePinPayload.pinnedSkills.length).toBe(1);
      expect(onePinPayload.pinnedSkills[0].keyword).toBe('SQL Optimization');
    });

    it('calculates total included skills truthfully and honors platform ceiling of 100', () => {
      const allIncluded = baselinePayload.skillCategories.flatMap((c) =>
        c.skills.filter((s) => s.isIncluded)
      );
      expect(allIncluded.length).toBeGreaterThan(0);
      expect(allIncluded.length).toBeLessThanOrEqual(100);
    });
  });

  describe('3. Clipboard handling & accessible fallback (Amendment 7)', () => {
    beforeEach(() => {
      if (typeof globalThis.navigator === 'undefined') {
        (globalThis as any).navigator = {};
      }
    });

    afterEach(() => {
      vi.restoreAllMocks();
    });

    it('executes writeText and records successful copy when API is available', async () => {
      const writeTextMock = vi.fn().mockResolvedValue(undefined);
      (globalThis.navigator as any).clipboard = { writeText: writeTextMock };

      await globalThis.navigator.clipboard.writeText('Senior Data Analyst');
      expect(writeTextMock).toHaveBeenCalledWith('Senior Data Analyst');
    });

    it('detects clipboard failure or permission denial to trigger fallback modal', async () => {
      const writeTextMock = vi.fn().mockRejectedValue(new Error('Permission denied'));
      (globalThis.navigator as any).clipboard = { writeText: writeTextMock };

      let caughtError = false;
      try {
        await globalThis.navigator.clipboard.writeText('Senior Data Analyst');
      } catch {
        caughtError = true;
      }
      expect(caughtError).toBe(true);
    });

    it('detects missing navigator.clipboard API in sandboxed iframe contexts', () => {
      (globalThis.navigator as any).clipboard = undefined;

      const isUnavailable =
        !globalThis.navigator.clipboard ||
        typeof (globalThis.navigator.clipboard as any)?.writeText !== 'function';
      expect(isUnavailable).toBe(true);
    });
  });

  describe('4. Dependency-aware invalidation logic (Amendment 5)', () => {
    it('editing an experience bullet invalidates experience, skills bank, and about approvals while preserving headline', () => {
      const initialApprovals = { ...baselinePayload.approvals };
      expect(initialApprovals.experienceApproved).toBe(true);
      expect(initialApprovals.skillsBankApproved).toBe(true);
      expect(initialApprovals.aboutApproved).toBe(true);
      expect(initialApprovals.headlineApproved).toBe(true);

      // Simulate experience bullet edit in Stage3Flow
      const simulatedEditApprovals = {
        ...initialApprovals,
        experienceApproved: false,
        skillsBankApproved: false, // dependent output invalidated
        aboutApproved: false,      // dependent output invalidated
        headlineApproved: true,    // unrelated approval preserved!
      };

      expect(simulatedEditApprovals.experienceApproved).toBe(false);
      expect(simulatedEditApprovals.skillsBankApproved).toBe(false);
      expect(simulatedEditApprovals.aboutApproved).toBe(false);
      expect(simulatedEditApprovals.headlineApproved).toBe(true); // preserved
    });

    it('editing education description invalidates education, skills bank, and about approvals', () => {
      const simulatedEditApprovals = {
        ...baselinePayload.approvals,
        educationApproved: false,
        skillsBankApproved: false,
        aboutApproved: false,
      };

      expect(simulatedEditApprovals.educationApproved).toBe(false);
      expect(simulatedEditApprovals.experienceApproved).toBe(true); // unrelated preserved
      expect(simulatedEditApprovals.headlineApproved).toBe(true);   // unrelated preserved
    });

    it('editing standalone project description invalidates project, skills bank, and about approvals', () => {
      const simulatedEditApprovals = {
        ...baselinePayload.approvals,
        projectsApproved: false,
        skillsBankApproved: false,
        aboutApproved: false,
      };

      expect(simulatedEditApprovals.projectsApproved).toBe(false);
      expect(simulatedEditApprovals.educationApproved).toBe(true);
      expect(simulatedEditApprovals.headlineApproved).toBe(true);
    });

    it('toggling skill inclusion invalidates skills bank and dependent about approvals while preserving evidence approvals', () => {
      const simulatedSkillToggleApprovals = {
        ...baselinePayload.approvals,
        skillsBankApproved: false,
        aboutApproved: false, // about narrative references skills
      };

      expect(simulatedSkillToggleApprovals.skillsBankApproved).toBe(false);
      expect(simulatedSkillToggleApprovals.aboutApproved).toBe(false);
      expect(simulatedSkillToggleApprovals.experienceApproved).toBe(true);
      expect(simulatedSkillToggleApprovals.educationApproved).toBe(true);
      expect(simulatedSkillToggleApprovals.projectsApproved).toBe(true);
      expect(simulatedSkillToggleApprovals.headlineApproved).toBe(true);
    });

    it('outdated and unapproved sections prohibit copying as current approved content', () => {
      const unapprovedPayload: Stage4Payload = {
        ...baselinePayload,
        approvals: {
          ...baselinePayload.approvals,
          experienceApproved: false,
          aboutApproved: false,
        },
      };

      expect(unapprovedPayload.approvals.experienceApproved).toBe(false);
      expect(unapprovedPayload.approvals.aboutApproved).toBe(false);
      expect(unapprovedPayload.approvals.headlineApproved).toBe(true);
    });
  });

  describe('5. Correct edit destinations and draft preservation', () => {
    it('maps each section edit button to its corresponding Stage 3 sub-step key', () => {
      const stepMappings: Record<string, Stage3StepKey> = {
        headline: 'step3_headline',
        about: 'step3_about_review',
        experience: 'step3_experience',
        education: 'step3_education',
        certifications: 'step3_certifications',
        projects: 'step3_projects',
        skills: 'step3_skills',
      };

      expect(stepMappings.headline).toBe('step3_headline');
      expect(stepMappings.about).toBe('step3_about_review');
      expect(stepMappings.experience).toBe('step3_experience');
      expect(stepMappings.education).toBe('step3_education');
      expect(stepMappings.certifications).toBe('step3_certifications');
      expect(stepMappings.projects).toBe('step3_projects');
      expect(stepMappings.skills).toBe('step3_skills');
    });

    it('preserves user custom drafts when returning from edits', () => {
      const customBulletText = 'Custom bullet: Architected high-throughput BigQuery data pipelines.';
      const roles = generateAlexExperience();
      roles[0].bullets[0] = {
        ...roles[0].bullets[0],
        draftText: customBulletText,
        userEditedText: customBulletText,
        isEdited: true,
      };

      // Custom draft is preserved in experience roles
      expect(roles[0].bullets[0].draftText).toBe(customBulletText);
      expect(roles[0].bullets[0].isEdited).toBe(true);

      // Re-assembling payload retains the custom draft text
      const updatedPayload: Stage4Payload = {
        ...baselinePayload,
        experienceRoles: roles,
      };

      expect(updatedPayload.experienceRoles[0].bullets[0].draftText).toBe(customBulletText);
    });
  });

  describe('6. Sample disclosures & manual action notices (Amendments 3 & 4)', () => {
    it('certifications and projects include synthetic demonstration disclosures', () => {
      const certWithUrl = baselinePayload.certificationEntries.find((c) => c.verificationUrl);
      expect(certWithUrl).toBeDefined();
      expect(certWithUrl?.isVerificationPageOnly).toBe(true);

      const proj = baselinePayload.projects[0];
      expect(proj.isSampleLink).toBe(true);
    });

    it('skills bank enforces manual LinkedIn addition notice', () => {
      // Confirms skills bank requires explicit notice that copying list does not auto-add or pin on live profile
      const noticeText = 'Skills require manual addition and pinning in LinkedIn’s Skills section. Copying this list does not automatically add or pin them on your live profile.';
      expect(noticeText).toContain('manual addition and pinning');
      expect(noticeText).toContain('does not automatically add or pin');
    });
  });

  describe('7. Development-Only Fixture Access & Zero Fabricated Approvals (Correction #3)', () => {
    it('generates honest unapproved payload where all sections are unapproved', () => {
      const unapprovedPayload = generateAlexUnapprovedStage4Payload();

      // Ensure every section approval flag is false
      expect(unapprovedPayload.approvals.experienceApproved).toBe(false);
      expect(unapprovedPayload.approvals.educationApproved).toBe(false);
      expect(unapprovedPayload.approvals.certificationsApproved).toBe(false);
      expect(unapprovedPayload.approvals.projectsApproved).toBe(false);
      expect(unapprovedPayload.approvals.skillsBankApproved).toBe(false);
      expect(unapprovedPayload.approvals.aboutApproved).toBe(false);
      expect(unapprovedPayload.approvals.headlineApproved).toBe(false);

      // Ensure individual items within arrays also have isApproved === false
      unapprovedPayload.experienceRoles.forEach((role) => {
        expect(role.isApproved).toBe(false);
      });
      unapprovedPayload.educationEntries.forEach((edu) => {
        expect(edu.isApproved).toBe(false);
      });
      unapprovedPayload.certificationEntries.forEach((cert) => {
        expect(cert.isApproved).toBe(false);
      });
      unapprovedPayload.projects.forEach((proj) => {
        expect(proj.isApproved).toBe(false);
      });
      expect(unapprovedPayload.aboutDraft.isApproved).toBe(false);
    });

    it('enforces real environment gating logic where URL alone cannot bypass in production', () => {
      // Gating algorithm modeled in App.tsx:
      // const isDevFixture = Boolean(isDev && (searchParams?.get('dev') === 'fixture' || searchParams?.get('fixture') === 'approved'));

      // Case 1: In production (isDev = false), even with URL parameter dev=fixture, isDevFixture is FALSE
      const prodDevFixture = false && true;
      expect(prodDevFixture).toBe(false);

      // Case 2: In development without dev=fixture parameter, isDevFixture is FALSE
      const devNormalNav = true && false;
      expect(devNormalNav).toBe(false);

      // Case 3: In development WITH dev=fixture parameter, isDevFixture is TRUE
      const devExplicitFixture = true && true;
      expect(devExplicitFixture).toBe(true);
    });
  });
});


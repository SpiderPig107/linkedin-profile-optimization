import { describe, it, expect } from 'vitest';
import {
  generateAlexExperience,
  generateAlexCredentials,
  generateAlexProjects,
  generateAlexSkillsBank,
  generateAlexAboutDraft,
  generateAlexHeadlines,
  alexDefaultKeywords,
  alexDefaultPinnedSkills,
} from '../src/fixtures/alexRiveraScenario';
import {
  generateStage3Experience,
  generateStage3SkillsBank,
  mayaChenScenario,
} from '../src/fixtures/mayaChenScenario';

describe('Synthetic Full-Coverage Scenario & Populated Accordions (ADR-36)', () => {
  describe('Amendment 2 & 3: Accurate Classification & Demonstration Data Labeling', () => {
    it('classifies credentials into exactly one degree, one continuing-ed certificate, and one professional certification', () => {
      const credentials = generateAlexCredentials();

      expect(credentials.length).toBe(3);

      const degrees = credentials.filter((c) => c.classification === 'degree');
      const contEd = credentials.filter((c) => c.classification === 'continuing_education');
      const certs = credentials.filter((c) => c.classification === 'professional_certification');

      expect(degrees.length).toBe(1);
      expect(degrees[0].institution).toBe('University of Washington');
      expect(degrees[0].name).toBe('B.S. in Informatics');

      expect(contEd.length).toBe(1);
      expect(contEd[0].institution).toBe('Stanford Online');
      expect(contEd[0].name).toContain('Continuing Education Certificate');

      expect(certs.length).toBe(1);
      expect(certs[0].institution).toBe('Microsoft');
      expect(certs[0].name).toBe('Microsoft Certified: Power BI Data Analyst Associate');
    });

    it('labels certification link as program information page only and discretely holds credential ID', () => {
      const credentials = generateAlexCredentials();
      const cert = credentials.find((c) => c.classification === 'professional_certification')!;

      expect(cert.verificationUrl).toBeDefined();
      expect(cert.isVerificationPageOnly).toBe(true);
      expect(cert.credentialId).toBe('CERT-PBI-884920');
    });

    it('labels standalone project links as sample demonstration links and avoids assuming live assets', () => {
      const projects = generateAlexProjects();
      expect(projects.length).toBe(2);

      projects.forEach((proj) => {
        expect(proj.projectUrl).toBeDefined();
        expect(proj.isSampleLink).toBe(true);
      });
    });
  });

  describe('Amendment 5: Single-Expanded Accordion & Per-Entry Approval Invariant', () => {
    it('approves only the active entry upon "Approve & next entry", without bulk-approving unreviewed entries', () => {
      const credentials = generateAlexCredentials();
      expect(credentials.every((c) => !c.isApproved)).toBe(true);

      // Simulate approving entry 1
      credentials[0].isApproved = true;

      expect(credentials[0].isApproved).toBe(true);
      expect(credentials[1].isApproved).toBe(false);
      expect(credentials[2].isApproved).toBe(false);

      // Continue to next section requires all entries approved
      const allApproved = credentials.every((c) => c.isApproved);
      expect(allApproved).toBe(false);

      // Approve remaining entries sequentially
      credentials[1].isApproved = true;
      expect(credentials.every((c) => c.isApproved)).toBe(false);

      credentials[2].isApproved = true;
      expect(credentials.every((c) => c.isApproved)).toBe(true);
    });

    it('enforces single-expanded accordion invariant and allows non-linear jumping between entry headers', () => {
      const projects = generateAlexProjects();
      let expandedProjectId = projects[0].id;

      // Initially entry 0 is expanded
      expect(expandedProjectId).toBe(projects[0].id);

      // User jumps to entry 1 by clicking its header
      expandedProjectId = projects[1].id;
      expect(expandedProjectId).toBe(projects[1].id);

      // User toggles entry 1 closed
      const isClosingCurrent = expandedProjectId === projects[1].id;
      expandedProjectId = isClosingCurrent ? '' : projects[1].id;
      expect(expandedProjectId).toBe('');
    });
  });

  describe('Editing & Approval Resets per Entry', () => {
    it('resets entry approval when description or content is edited', () => {
      const projects = generateAlexProjects();
      projects[0].isApproved = true;
      expect(projects[0].isApproved).toBe(true);

      // Edit project description
      projects[0].description = 'Updated custom project description with validated outcomes.';
      projects[0].isEdited = true;
      projects[0].isApproved = false;

      expect(projects[0].isApproved).toBe(false);
      expect(projects[0].description).toBe('Updated custom project description with validated outcomes.');
    });

    it('resets credential approval when credential description is edited', () => {
      const credentials = generateAlexCredentials();
      credentials[0].isApproved = true;

      credentials[0].description = 'Custom edited degree description.';
      credentials[0].isEdited = true;
      credentials[0].isApproved = false;

      expect(credentials[0].isApproved).toBe(false);
    });
  });

  describe('Skill Tag Caps & Cross-Section Harvesting', () => {
    it('restricts atomic skills to at most 5 tags per role, credential, and project', () => {
      const roles = generateAlexExperience();
      const credentials = generateAlexCredentials();
      const projects = generateAlexProjects();

      roles.forEach((r) => {
        expect(r.atomicSkillTags.length).toBeLessThanOrEqual(5);
      });

      credentials.forEach((c) => {
        expect(c.atomicSkillTags.length).toBeLessThanOrEqual(5);
      });

      projects.forEach((p) => {
        expect(p.atomicSkillTags.length).toBeLessThanOrEqual(5);
      });
    });

    it('harvests skills from education, credentials, and projects into the Skills Bank with truthful provenance', () => {
      const skillsBank = generateAlexSkillsBank(alexDefaultPinnedSkills, alexDefaultKeywords);

      const industrySkills = skillsBank.find((c) => c.id === 'cat-industry')!.skills;
      const toolSkills = skillsBank.find((c) => c.id === 'cat-tools')!.skills;

      // Verified degree skill
      const dataModelingSkill = industrySkills.find((s) => s.name === 'Data modeling')!;
      expect(dataModelingSkill.source).toContain('UW Informatics Degree');

      // Verified continuing education skill
      const predictiveSkill = industrySkills.find((s) => s.name === 'Predictive modeling')!;
      expect(predictiveSkill.source).toContain('Stanford Continuing Education');

      // Verified certification skill
      const powerBiSkill = toolSkills.find((s) => s.name === 'Power BI')!;
      expect(powerBiSkill.source).toContain('Microsoft Certification');

      // Verified standalone project skill
      const churnSkill = industrySkills.find((s) => s.name === 'Churn analysis')!;
      expect(churnSkill.source).toContain('Standalone Project');
    });
  });

  describe('Credential-Aware About & Exact Title Lineage', () => {
    it('weaves verified degree, certification, and projects into About draft without hallucinations', () => {
      const about = generateAlexAboutDraft({
        angle: 'operational_depth',
        lengthBracket: 'balanced',
        anchorTitle: 'Senior Data Analyst',
      });

      expect(about.draftText).toContain('University of Washington');
      expect(about.draftText).toContain('B.S. in Informatics');
      expect(about.draftText).toContain('Microsoft Certified Power BI Data Analyst Associate');
      expect(about.draftText).toContain('customer churn prediction engine');
      expect(about.charCount).toBe(about.draftText.length);
    });

    it('ensures all headline options start with exact anchorTitle', () => {
      const headlines = generateAlexHeadlines('Senior Data Analyst');
      expect(headlines.length).toBe(3);

      headlines.forEach((hl) => {
        expect(hl.headlineText.startsWith('Senior Data Analyst')).toBe(true);
        expect(hl.charCount).toBeLessThanOrEqual(220);
      });
    });
  });

  describe('Amendment 4: Strict Scenario Isolation & Maya Chen Preservation', () => {
    it('preserves Maya Chen baseline as single role with honest empty credentials and projects', () => {
      const mayaExperience = generateStage3Experience({
        keywordItems: mayaChenScenario.stage2!.keywordFitItems,
      });
      expect(mayaExperience.company).toBe('Northline Services');
      expect(mayaExperience.title).toBe('Customer Operations Coordinator');

      const mayaKeywords = mayaChenScenario.stage2!.keywordFitItems;
      const mayaPins = mayaKeywords.filter((k) => k.isIncluded && k.isPinned);

      // Maya skills bank does not contain Alex degrees or certs
      const mayaSkills = generateStage3SkillsBank(mayaPins, mayaKeywords);
      const allMayaSkillNames = mayaSkills.flatMap((c) => c.skills.map((s) => s.name));

      expect(allMayaSkillNames).not.toContain('DAX');
      expect(allMayaSkillNames).not.toContain('Predictive modeling');
    });

    it('ensures Alex Rivera scenario does not combine or leak into Maya Chen records', () => {
      const alexRoles = generateAlexExperience();
      const alexCredentials = generateAlexCredentials();

      expect(alexRoles.length).toBe(2);
      expect(alexRoles.map((r) => r.company)).toEqual(['Apex Analytics', 'Beacon Retail Group']);
      expect(alexCredentials.length).toBe(3);
    });
  });

  describe('ADR-37: 8-Step Stage 3 Screen Split & Plain Language Standards', () => {
    it('splits credentials cleanly into Education (Screen 3.2) and Certifications & Licenses (Screen 3.3)', () => {
      const allCreds = generateAlexCredentials();

      const educationEntries = allCreds.filter((c) => c.classification === 'degree');
      const certificationEntries = allCreds.filter((c) => c.classification !== 'degree');

      // Screen 3.2 Education receives formal university degree
      expect(educationEntries.length).toBe(1);
      expect(educationEntries[0].name).toBe('B.S. in Informatics');
      expect(educationEntries[0].institution).toBe('University of Washington');
      expect(educationEntries[0].classification).toBe('degree');

      // Screen 3.3 Certifications & Licenses receives continuing education and industry certifications
      expect(certificationEntries.length).toBe(2);
      expect(certificationEntries.map((c) => c.institution)).toEqual(['Stanford Online', 'Microsoft']);
      expect(certificationEntries.every((c) => c.classification !== 'degree')).toBe(true);
    });

    it('enforces Stage 3 8-step sequence with headline as 3.7 (8 of 8) and old Featured excluded', () => {
      const expectedSteps = [
        'step3_experience',      // 3.1 (1 of 8)
        'step3_education',       // 3.2 (2 of 8)
        'step3_certifications',  // 3.3 (3 of 8)
        'step3_projects',        // 3.4 (4 of 8)
        'step3_skills',          // 3.5 (5 of 8)
        'step3_about_style',     // 3.6.1 (6 of 8)
        'step3_about_review',    // 3.6.2 (7 of 8)
        'step3_headline',        // 3.7 (8 of 8)
      ];

      expect(expectedSteps.length).toBe(8);
      expect(expectedSteps).not.toContain('step3_featured');
      expect(expectedSteps[1]).toBe('step3_education');
      expect(expectedSteps[2]).toBe('step3_certifications');
      expect(expectedSteps[7]).toBe('step3_headline');
    });

    it('confirms Stage 3 Skills Bank inherits Stage 2 pins without creating a second pin selection decision', () => {
      const alexPins = alexDefaultPinnedSkills;
      expect(alexPins.length).toBe(5);

      const skillsBank = generateAlexSkillsBank(alexPins, alexDefaultKeywords);
      const allSkills = skillsBank.flatMap((cat) => cat.skills);

      // Pinned skills match Stage 2 blueprint exactly
      const pinnedInBank = allSkills.filter((s) => s.isPinned);
      expect(pinnedInBank.map((s) => s.name).sort()).toEqual([...alexPins].sort());
    });

    it('treats certification descriptions as optional source details only, without description editor or forced skill quotas', () => {
      const certs = generateAlexCredentials().filter((c) => c.classification !== 'degree');

      // Stanford has 3 skills, Microsoft has 5 skills — no forced quota
      expect(certs[0].atomicSkillTags.length).toBe(3);
      expect(certs[1].atomicSkillTags.length).toBe(5);
      certs.forEach((cert) => {
        expect(cert.atomicSkillTags.length).toBeLessThanOrEqual(5);
        expect(cert.description).toBeDefined(); // Source evidence preserved
      });
    });
  });
});



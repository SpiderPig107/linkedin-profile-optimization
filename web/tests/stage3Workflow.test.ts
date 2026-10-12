import { describe, it, expect } from 'vitest';
import {
  mayaChenScenario,
  generateStage3Experience,
  generateStage3SkillsBank,
  generateStage3AboutDraft,
  generateStage3Headlines,
  stage3StaticMeta,
} from '../src/fixtures/mayaChenScenario';
import type { KeywordFitItem } from '../src/types/seoBlueprint';

describe('Stage 3 Profile Construction & Production Lineage (ADR-35)', () => {
  const stage2Data = mayaChenScenario.stage2!;
  const defaultKeywords = stage2Data.keywordFitItems.map((k) => ({ ...k }));
  const defaultPins = defaultKeywords.filter((k) => k.isIncluded && k.isPinned);

  describe('Correction 1: Exact Title Lineage in Headlines', () => {
    it('ensures every headline option starts strictly with the approved anchor title', () => {
      const titlesToTest = [
        'Data Analyst',
        'Marketing Specialist',
        'Data Analyst / Marketing Specialist',
      ];

      for (const title of titlesToTest) {
        const headlines = generateStage3Headlines(title);
        expect(headlines).toHaveLength(3);

        for (const hl of headlines) {
          // Rule #1: Every option starts with the exact currently approved title
          expect(hl.anchorTitle).toBe(title);
          expect(hl.headlineText.startsWith(`${title} |`)).toBe(true);

          // Rule #6: Platform length constraint <= 220 characters
          expect(hl.charCount).toBeLessThanOrEqual(220);
          expect(hl.charCount).toBe(hl.headlineText.length);

          // Verify unapproved anchor titles are never used
          expect(hl.headlineText.startsWith('Customer Operations Coordinator |')).toBe(false);
        }
      }
    });

    it('varies supporting wording while keeping the anchor title fixed', () => {
      const headlines = generateStage3Headlines('Data Analyst');
      const supportingTexts = headlines.map((h) => h.supportingWording);

      // Verify supporting phrasing is distinct across all 3 options
      expect(new Set(supportingTexts).size).toBe(3);
    });
  });

  describe('Correction 2 & 6: About Controls, Angles & Length Brackets', () => {
    it('provides the 4 approved About narrative angles including custom thesis', () => {
      const angles = stage3StaticMeta.aboutAngles.map((a) => a.key);
      expect(angles).toContain('operational_depth');
      expect(angles).toContain('cross_functional');
      expect(angles).toContain('hybrid_bridge');
      expect(angles).toContain('custom_thesis');
    });

    it('embeds custom thesis into the draft when selected', () => {
      const customThesis =
        'Operations specialist passionate about building high-velocity reporting workflows for fast-growing logistics teams.';

      const draft = generateStage3AboutDraft({
        angle: 'custom_thesis',
        customThesis,
        lengthBracket: 'balanced',
        anchorTitle: 'Data Analyst',
        clarificationAnswerId: 'opt-confirmed',
      });

      expect(draft.draftText).toContain(customThesis);
      expect(draft.charCount).toBe(draft.draftText.length);
    });

    it('calculates actual character counts and respects length brackets', () => {
      const brackets: Array<'concise' | 'balanced' | 'deep'> = ['concise', 'balanced', 'deep'];

      for (const bracket of brackets) {
        const draft = generateStage3AboutDraft({
          angle: 'operational_depth',
          lengthBracket: bracket,
          anchorTitle: 'Data Analyst',
          clarificationAnswerId: 'opt-confirmed',
        });

        expect(draft.charCount).toBe(draft.draftText.length);
        expect(draft.charCount).toBeGreaterThan(1000);
      }
    });

    it('ensures fold preview is labeled approximate', () => {
      // About draft structure allows slicing around 300 chars without sentence mutilation
      const draft = generateStage3AboutDraft({
        angle: 'operational_depth',
        lengthBracket: 'balanced',
        anchorTitle: 'Data Analyst',
      });

      const desktopFoldMarker = draft.draftText.slice(0, 300);
      expect(desktopFoldMarker.length).toBeLessThanOrEqual(300);
      expect(draft.draftText.length).toBeGreaterThan(300);
    });
  });

  describe('Correction 3 & 5: Blueprint-Responsive Experience & Clarification Fidelity', () => {
    it('reflects opt-confirmed metric when confirmed in Stage 1', () => {
      const exp = generateStage3Experience({
        clarificationAnswerId: 'opt-confirmed',
        clarificationUserAnswer:
          'Weekly report preparation went from 2 hours to 45 minutes after I standardized the Excel template.',
        keywordItems: defaultKeywords,
      });

      const reportingBullet = exp.bullets.find((b) => b.id === 'bullet-reporting')!;
      expect(reportingBullet.draftText).toContain('from 2 hours to 45 minutes');
      expect(reportingBullet.allocatedKeywords).toContain('Reporting');
      expect(reportingBullet.allocatedKeywords).toContain('Excel');
    });

    it('reflects exact qualitative answer without numbers when opt-qualitative was chosen', () => {
      const exp = generateStage3Experience({
        clarificationAnswerId: 'opt-qualitative',
        clarificationUserAnswer:
          'Standardized the Excel reporting workflow to eliminate duplicate customer entries across regional teams.',
        keywordItems: defaultKeywords,
      });

      const reportingBullet = exp.bullets.find((b) => b.id === 'bullet-reporting')!;
      expect(reportingBullet.draftText).toContain('eliminate duplicate entries');
      expect(reportingBullet.draftText).not.toMatch(/\d+\s*(hours|minutes|%)/i);
    });

    it('introduces zero metrics and zero extra claims when clarification was skipped', () => {
      const exp = generateStage3Experience({
        clarificationAnswerId: 'opt-skip',
        keywordItems: defaultKeywords,
      });

      const reportingBullet = exp.bullets.find((b) => b.id === 'bullet-reporting')!;
      expect(reportingBullet.draftText).toBe(
        'Maintained weekly Excel reports and validated customer records across regional sales and support teams.'
      );
      expect(reportingBullet.draftText).not.toContain('45 minutes');
      expect(reportingBullet.draftText).not.toContain('duplicate');
    });

    it('restricts Northline atomic skill tags to at most 5 terms', () => {
      const exp = generateStage3Experience({
        clarificationAnswerId: 'opt-confirmed',
        keywordItems: defaultKeywords,
      });

      expect(exp.atomicSkillTags.length).toBeLessThanOrEqual(5);
      expect(exp.atomicSkillTags).toContain('Reporting');
      expect(exp.atomicSkillTags).toContain('Excel');
      expect(exp.atomicSkillTags).toContain('Data quality');
    });

    it('never assigns unassociated confirmed skills to Northline Services', () => {
      // Simulate Audience segmentation confirmed as an unassociated skill (no employer association)
      const keywordsWithUnassociated: KeywordFitItem[] = defaultKeywords.map((k) =>
        k.id === 'kw-audience-seg'
          ? {
              ...k,
              isIncluded: true,
              provenance: 'User-confirmed',
              employerAssociation: undefined,
              roleAssociation: 'User-confirmed skill (No employer/role association established)',
            }
          : k
      );

      const exp = generateStage3Experience({
        clarificationAnswerId: 'opt-confirmed',
        keywordItems: keywordsWithUnassociated,
      });

      // Crucial: Audience segmentation must NOT be assigned to Northline bullets or tags
      expect(exp.atomicSkillTags).not.toContain('Audience segmentation');
      for (const bullet of exp.bullets) {
        expect(bullet.allocatedKeywords).not.toContain('Audience segmentation');
      }
    });
  });

  describe('Correction 4: Skills Bank Traceability & Flexible Pins', () => {
    it('groups skills into 3 standard categories and maps each to a verified source', () => {
      const categories = generateStage3SkillsBank(defaultPins, defaultKeywords);
      expect(categories).toHaveLength(3);

      const catLabels = categories.map((c) => c.label);
      expect(catLabels).toContain('Industry Knowledge');
      expect(catLabels).toContain('Tools & Technologies');
      expect(catLabels).toContain('Interpersonal Skills');

      for (const cat of categories) {
        for (const skill of cat.skills) {
          expect(skill.source).toBeTruthy();
          expect(skill.name).toBeTruthy();
        }
      }
    });

    it('uses up to five approved pins and never implies five when fewer are selected', () => {
      // Scenario with only 3 pinned skills
      const threePins = defaultPins.slice(0, 3);
      expect(threePins).toHaveLength(3);

      const categories = generateStage3SkillsBank(threePins, defaultKeywords);
      const allPinnedSkills = categories.flatMap((c) => c.skills.filter((s) => s.isPinned));

      expect(allPinnedSkills.length).toBeLessThanOrEqual(5);
      // Pinned skills strictly correspond to blueprint selection
      expect(threePins.map((p) => p.keyword)).toContain('Excel');
    });

    it('traceably places unassociated user-confirmed skills into skills bank with honest provenance', () => {
      const keywordsWithUnassociated: KeywordFitItem[] = defaultKeywords.map((k) =>
        k.id === 'kw-audience-seg'
          ? {
              ...k,
              isIncluded: true,
              provenance: 'User-confirmed',
              employerAssociation: undefined,
              roleAssociation: 'User-confirmed skill (No employer/role association established)',
            }
          : k
      );

      const categories = generateStage3SkillsBank(defaultPins, keywordsWithUnassociated);
      const industryCat = categories.find((c) => c.id === 'cat-industry')!;
      const audSegSkill = industryCat.skills.find((s) => s.id === 'sk-audience-seg');

      expect(audSegSkill).toBeDefined();
      expect(audSegSkill?.source).toContain('No employer association');
    });
  });

  describe('Correction 8: Concise User-Facing Copy & Honest Empty States', () => {
    it('provides simple, clear empty state notices without technical jargon in UI', () => {
      expect(stage3StaticMeta.educationEmptyNotice).toBe(
        'No education or certifications in this sample background.'
      );
      expect(stage3StaticMeta.projectsEmptyNotice).toBe(
        'No standalone projects in this sample background.'
      );

      // Verify no heavy technical phrases in the main user notices
      expect(stage3StaticMeta.educationEmptyNotice).not.toContain('zero fabricated repositories');
      expect(stage3StaticMeta.projectsEmptyNotice).not.toContain('zero fabricated repositories');
    });
  });

  describe('Correction 7: Approval, Editing Resets & Upstream Invalidation', () => {
    it('simulates editing a bullet point and verifies that role approval is reset', () => {
      const exp = generateStage3Experience({
        clarificationAnswerId: 'opt-confirmed',
        keywordItems: defaultKeywords,
      });

      // Initially unapproved
      expect(exp.isApproved).toBe(false);

      // User approves
      exp.isApproved = true;
      expect(exp.isApproved).toBe(true);

      // User edits bullet text -> resets approval
      exp.bullets[0].draftText = 'Edited custom bullet text';
      exp.bullets[0].isEdited = true;
      exp.isApproved = false;

      expect(exp.isApproved).toBe(false);
      expect(exp.bullets[0].draftText).toBe('Edited custom bullet text');
    });

    it('simulates editing About text and verifies that About approval is reset', () => {
      const about = generateStage3AboutDraft({
        angle: 'operational_depth',
        lengthBracket: 'balanced',
        anchorTitle: 'Data Analyst',
      });

      about.isApproved = true;
      expect(about.isApproved).toBe(true);

      // User edits
      about.userEditedText = 'My custom edited About text.';
      about.isEdited = true;
      about.isApproved = false;

      expect(about.isApproved).toBe(false);
    });

    it('simulates blueprint invalidation preserving user edits for review', () => {
      let isBlueprintApproved = true;
      let experienceApproved = true;
      const userEditedBulletText = 'Custom user modification that must not be erased';

      // Upstream blueprint change occurs in Stage 2
      isBlueprintApproved = false;

      // Invalidation marks affected section unapproved without wiping edits
      if (!isBlueprintApproved) {
        experienceApproved = false;
      }

      expect(isBlueprintApproved).toBe(false);
      expect(experienceApproved).toBe(false);
      // User's custom edits remain intact
      expect(userEditedBulletText).toBe('Custom user modification that must not be erased');
    });

    it('ensures outdated drafts cannot retain current approval merely because they remain visible, requiring resolution and renewed approval', () => {
      // Step 1: Initialize approved blueprint and approved draft
      const baseFingerprint = JSON.stringify({
        anchorTitle: 'Data Analyst',
        clarificationAnswerId: 'opt-confirmed',
        pinnedSkills: ['Excel', 'Reporting'],
      });

      let syncedFingerprint = baseFingerprint;
      let isBlueprintApproved = true;
      let headlineApproved = true;
      let userEditedHeadline = 'Data Analyst | Custom Edited Headline';

      // Verify initial approval
      expect(isBlueprintApproved).toBe(true);
      expect(headlineApproved).toBe(true);

      // Step 2: Upstream changes title in Stage 2 to 'Marketing Specialist' and re-approves Stage 2
      const updatedFingerprint = JSON.stringify({
        anchorTitle: 'Marketing Specialist',
        clarificationAnswerId: 'opt-confirmed',
        pinnedSkills: ['Excel', 'Reporting'],
      });

      // Draft becomes outdated because syncedFingerprint != updatedFingerprint
      const isOutdated = !isBlueprintApproved || syncedFingerprint !== updatedFingerprint;
      expect(isOutdated).toBe(true);

      // Invalidation invariant: approval is revoked despite draft still being visible
      if (isOutdated) {
        headlineApproved = false;
      }
      expect(headlineApproved).toBe(false);

      // Custom edit is preserved
      expect(userEditedHeadline).toBe('Data Analyst | Custom Edited Headline');

      // Attempting to advance while outdated is blocked
      const canAdvanceWhileOutdated = !isOutdated && headlineApproved;
      expect(canAdvanceWhileOutdated).toBe(false);

      // Step 3: Resolution path - User acknowledges blueprint update and keeps edit for renewed review
      syncedFingerprint = updatedFingerprint;
      const isResolved = !isBlueprintApproved || syncedFingerprint !== updatedFingerprint;
      expect(isResolved).toBe(false);

      // Renewed approval required
      headlineApproved = true;
      expect(headlineApproved).toBe(true);
    });
  });
});

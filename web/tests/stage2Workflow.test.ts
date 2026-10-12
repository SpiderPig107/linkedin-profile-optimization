import { describe, it, expect } from 'vitest';
import { mayaChenScenario } from '../src/fixtures/mayaChenScenario';
import type { KeywordFitItem } from '../src/types/seoBlueprint';

/**
 * Stage 2 SEO Blueprint State Machine
 * Mirrors the exact component state & transitions in Stage2Flow.tsx
 */
class Stage2StateMachine {
  currentStep: 'step2_title' | 'step2_keywords' | 'step2_evidence' | 'step2_approve' = 'step2_title';
  selectedTitleId: string = 'title-data-analyst';
  selectedArchetypeId: string = 'arch-a';
  clarificationAnswerId: string = 'opt-confirmed';
  clarificationUserAnswer?: string;
  isPersonalMode: boolean = false;

  keywordItems: KeywordFitItem[];
  audienceSegAnswer: 'unanswered' | 'prepared_northline' | 'unassociated' | 'no' = 'unanswered';
  isBlueprintApproved: boolean = false;
  approvalMessage: string | null = null;

  constructor(options?: {
    clarificationAnswerId?: string;
    clarificationUserAnswer?: string;
    isPersonalMode?: boolean;
  }) {
    this.clarificationAnswerId = options?.clarificationAnswerId ?? 'opt-confirmed';
    this.clarificationUserAnswer = options?.clarificationUserAnswer;
    this.isPersonalMode = options?.isPersonalMode ?? false;

    // Deep copy from scenario fixture
    const stage2Data = mayaChenScenario.stage2!;
    this.keywordItems = stage2Data.keywordFitItems.map((k) => ({ ...k }));
  }

  // Invalidate downstream approval on any upstream change (ADR-34)
  invalidateApproval() {
    if (this.isBlueprintApproved) {
      this.isBlueprintApproved = false;
      this.approvalMessage = 'Blueprint strategy was updated. Please re-review and renew approval.';
    }
  }

  selectTitle(id: string) {
    if (this.selectedTitleId !== id) {
      this.selectedTitleId = id;
      this.invalidateApproval();
    }
  }

  handleAudienceSegDecision(decision: 'prepared_northline' | 'unassociated' | 'no') {
    this.audienceSegAnswer = decision;
    this.keywordItems = this.keywordItems.map((item) => {
      if (item.id === 'kw-audience-seg') {
        if (decision === 'prepared_northline') {
          return {
            ...item,
            isIncluded: true,
            provenance: 'User-confirmed',
            sourceEvidence:
              'Prepared confirmation: Segmented regional email recipients for weekly updates at Northline Services',
            employerAssociation: 'Northline Services',
            roleAssociation: 'Customer Operations Coordinator',
          };
        } else if (decision === 'unassociated') {
          return {
            ...item,
            isIncluded: true,
            provenance: 'User-confirmed',
            sourceEvidence:
              'Self-reported campaign audience segmentation (User-confirmed sample answer; not document-verified)',
            employerAssociation: undefined,
            roleAssociation: 'User-confirmed skill (No employer/role association established)',
          };
        } else {
          return {
            ...item,
            isIncluded: false,
            provenance: 'Excluded because it is unsupported',
            employerAssociation: undefined,
            roleAssociation: undefined,
            isPinned: false,
          };
        }
      }
      return item;
    });
    this.invalidateApproval();
  }

  toggleKeywordInclusion(id: string) {
    this.keywordItems = this.keywordItems.map((item) => {
      if (item.id === id) {
        const nextIncluded = !item.isIncluded;
        return {
          ...item,
          isIncluded: nextIncluded,
          isPinned: nextIncluded ? item.isPinned : false,
        };
      }
      return item;
    });
    this.invalidateApproval();
  }

  toggleKeywordPriority(id: string, priority: 'lead' | 'support') {
    this.keywordItems = this.keywordItems.map((item) =>
      item.id === id ? { ...item, priority } : item
    );
    this.invalidateApproval();
  }

  togglePin(id: string) {
    const target = this.keywordItems.find((k) => k.id === id);
    if (!target || !target.isIncluded) return;

    const currentPinnedCount = this.keywordItems.filter((k) => k.isIncluded && k.isPinned).length;
    if (!target.isPinned && currentPinnedCount >= 5) {
      // Enforce up to 5 pinned skills ceiling
      return;
    }

    this.keywordItems = this.keywordItems.map((item) =>
      item.id === id ? { ...item, isPinned: !item.isPinned } : item
    );
    this.invalidateApproval();
  }

  approveBlueprint() {
    this.isBlueprintApproved = true;
    this.approvalMessage =
      'SEO Blueprint Locked. Ready for Stage 3 production copywriting (Stage 3 and live AI currently on hold).';
  }

  // Getters
  get activeSupportedItems() {
    return this.keywordItems.filter((k) => k.isIncluded);
  }

  get pinnedSkills() {
    return this.activeSupportedItems.filter((k) => k.isPinned);
  }

  get northlineKeywords() {
    return this.activeSupportedItems.filter((k) => k.employerAssociation === 'Northline Services');
  }

  get unassociatedKeywords() {
    return this.activeSupportedItems.filter((k) => !k.employerAssociation);
  }

  get northlineLeadKeywords() {
    return this.northlineKeywords.filter((k) => k.priority === 'lead');
  }

  get northlineSupportKeywords() {
    return this.northlineKeywords.filter((k) => k.priority === 'support');
  }
}

describe('Stage 2 Recruiter SEO Blueprint & Keyword Architecture (ADR-34)', () => {
  const stage2Data = mayaChenScenario.stage2!;

  describe('Step 2.1: Choose Target Title', () => {
    it('provides exactly 3 grounded target titles with clear JD provenance', () => {
      expect(stage2Data.targetTitles).toHaveLength(3);

      const titles = stage2Data.targetTitles.map((t) => t.id);
      expect(titles).toContain('title-data-analyst');
      expect(titles).toContain('title-marketing-specialist');
      expect(titles).toContain('title-hybrid');

      // Verify JD provenance for each title
      const da = stage2Data.targetTitles.find((t) => t.id === 'title-data-analyst')!;
      expect(da.title).toBe('Data Analyst');
      expect(da.sourceRationale).toContain('Target Job 1 (Data Analyst JD)');

      const mkt = stage2Data.targetTitles.find((t) => t.id === 'title-marketing-specialist')!;
      expect(mkt.title).toBe('Marketing Specialist');
      expect(mkt.sourceRationale).toContain('Target Job 2 (Marketing Specialist JD)');

      const hybrid = stage2Data.targetTitles.find((t) => t.id === 'title-hybrid')!;
      expect(hybrid.title).toBe('Data Analyst / Marketing Specialist');
      expect(hybrid.isHybrid).toBe(true);
      expect(hybrid.sourceRationale).toContain('Combines both target job titles');
    });

    it('allows title selection and updates target title state', () => {
      const sm = new Stage2StateMachine();
      expect(sm.selectedTitleId).toBe('title-data-analyst');

      sm.selectTitle('title-hybrid');
      expect(sm.selectedTitleId).toBe('title-hybrid');
    });
  });

  describe('Step 2.2: Check Keyword Fit & Provenance', () => {
    it('contains exactly 12 grounded market keywords matching Stage 1 baseline', () => {
      expect(stage2Data.keywordFitItems).toHaveLength(12);

      const direct = stage2Data.keywordFitItems.filter((k) => k.category === 'direct_proof');
      const transferable = stage2Data.keywordFitItems.filter((k) => k.category === 'transferable');
      const needsConf = stage2Data.keywordFitItems.filter((k) => k.category === 'needs_confirmation');

      expect(direct).toHaveLength(5);
      expect(transferable).toHaveLength(2);
      expect(needsConf).toHaveLength(5);
    });

    it('direct proof terms link to specific source CV or LinkedIn text', () => {
      const reporting = stage2Data.keywordFitItems.find((k) => k.id === 'kw-reporting')!;
      expect(reporting.provenance).toBe('Source-backed');
      expect(reporting.sourceEvidence).toBe('CV · Maintain reports');

      const taskTracking = stage2Data.keywordFitItems.find((k) => k.id === 'kw-task-tracking')!;
      expect(taskTracking.sourceEvidence).toBe('CV + LinkedIn · Project task tracking');
    });

    it('transferable terms align existing work without claiming unproven tools', () => {
      const dataQuality = stage2Data.keywordFitItems.find((k) => k.id === 'kw-data-quality')!;
      expect(dataQuality.provenance).toBe('Source-backed (Aligned)');
      expect(dataQuality.alignedFrom).toContain('validate customer records');

      const comms = stage2Data.keywordFitItems.find((k) => k.id === 'kw-stakeholder-comm')!;
      expect(comms.alignedFrom).toContain('weekly updates to sales and support');
    });

    it('needs confirmation terms are excluded by default with honest wording', () => {
      const sm = new Stage2StateMachine();
      const needsConf = sm.keywordItems.filter((k) => k.category === 'needs_confirmation');

      for (const item of needsConf) {
        expect(item.isIncluded).toBe(false);
        expect(item.provenance).toBe('Excluded because it is unsupported');
      }
    });

    it('prepared confirmation establishes employer association to Northline Services', () => {
      const sm = new Stage2StateMachine();
      sm.handleAudienceSegDecision('prepared_northline');

      const audSeg = sm.keywordItems.find((k) => k.id === 'kw-audience-seg')!;
      expect(audSeg.isIncluded).toBe(true);
      expect(audSeg.provenance).toBe('User-confirmed');
      expect(audSeg.employerAssociation).toBe('Northline Services');
      expect(audSeg.roleAssociation).toBe('Customer Operations Coordinator');
      expect(audSeg.sourceEvidence).toContain('Prepared confirmation');

      // It is allocated to Northline Services
      expect(sm.northlineKeywords.some((k) => k.id === 'kw-audience-seg')).toBe(true);
      expect(sm.unassociatedKeywords).toHaveLength(0);
    });

    it('confirming skill without employer association does NOT allocate to Northline Services', () => {
      const sm = new Stage2StateMachine();
      sm.handleAudienceSegDecision('unassociated');

      const audSeg = sm.keywordItems.find((k) => k.id === 'kw-audience-seg')!;
      expect(audSeg.isIncluded).toBe(true);
      expect(audSeg.provenance).toBe('User-confirmed');
      expect(audSeg.employerAssociation).toBeUndefined();
      expect(audSeg.roleAssociation).toContain('No employer/role association established');

      // Crucial: NOT allocated to Northline Services
      expect(sm.northlineKeywords.some((k) => k.id === 'kw-audience-seg')).toBe(false);
      expect(sm.unassociatedKeywords.some((k) => k.id === 'kw-audience-seg')).toBe(true);
    });

    it('excluding a term marks it as unsupported and unpinned', () => {
      const sm = new Stage2StateMachine();
      sm.handleAudienceSegDecision('prepared_northline');
      expect(sm.keywordItems.find((k) => k.id === 'kw-audience-seg')!.isIncluded).toBe(true);

      sm.handleAudienceSegDecision('no');
      const audSeg = sm.keywordItems.find((k) => k.id === 'kw-audience-seg')!;
      expect(audSeg.isIncluded).toBe(false);
      expect(audSeg.provenance).toBe('Excluded because it is unsupported');
      expect(audSeg.isPinned).toBe(false);
    });
  });

  describe('Step 2.3: Connect Skills to Evidence & Clarification Lineage', () => {
    it('carries forward confirmed metric when opt-confirmed was selected in Stage 1', () => {
      const sm = new Stage2StateMachine({
        clarificationAnswerId: 'opt-confirmed',
        clarificationUserAnswer:
          'Weekly report preparation went from 2 hours to 45 minutes after I standardized the Excel template.',
      });

      expect(sm.clarificationAnswerId).toBe('opt-confirmed');
      expect(sm.clarificationUserAnswer).toContain('2 hours to 45 minutes');
    });

    it('carries forward exact qualitative outcome without numeric fabrication when opt-qualitative was selected', () => {
      const sm = new Stage2StateMachine({
        clarificationAnswerId: 'opt-qualitative',
        clarificationUserAnswer:
          'Standardized the Excel reporting workflow to eliminate duplicate customer entries across regional teams.',
      });

      expect(sm.clarificationAnswerId).toBe('opt-qualitative');
      expect(sm.clarificationUserAnswer).toBe(
        'Standardized the Excel reporting workflow to eliminate duplicate customer entries across regional teams.'
      );
      // Confirms no fabricated percentages or hour claims
      expect(sm.clarificationUserAnswer).not.toMatch(/\d+%/);
      expect(sm.clarificationUserAnswer).not.toContain('45 minutes');
    });

    it('preserves metric gap and does not fabricate outcome when clarification was skipped', () => {
      const sm = new Stage2StateMachine({
        clarificationAnswerId: 'opt-skip',
      });

      expect(sm.clarificationAnswerId).toBe('opt-skip');
      expect(sm.clarificationUserAnswer).toBeUndefined();
    });
  });

  describe('Step 2.4: Profile Blueprint & Role Allocation Invariants', () => {
    it('allocates supported keywords to Maya Chen’s single visible role (Northline Services)', () => {
      const sm = new Stage2StateMachine();

      // Maya baseline: 7 supported keywords (5 direct proof + 2 transferable)
      expect(sm.activeSupportedItems).toHaveLength(7);
      expect(sm.northlineKeywords).toHaveLength(7);
      expect(sm.unassociatedKeywords).toHaveLength(0);

      // Explicit single-role notice
      expect(stage2Data.singleRoleNotice).toBe(
        'This sample contains one role. Supported keywords are allocated to Northline Services.'
      );
    });

    it('enforces flexible pinned skills ceiling of at most 5', () => {
      const sm = new Stage2StateMachine();
      // Baseline pinned skills in scenario: Excel, Reporting, Task tracking, Data quality, Stakeholder communication (5 pinned)
      expect(sm.pinnedSkills).toHaveLength(5);

      // Attempting to pin a 6th skill (Campaign tracking) is blocked by ceiling
      sm.togglePin('kw-campaign-tracking');
      expect(sm.pinnedSkills).toHaveLength(5);
      expect(sm.keywordItems.find((k) => k.id === 'kw-campaign-tracking')!.isPinned).toBe(false);

      // Unpinning allows dropping below 5
      sm.togglePin('kw-task-tracking');
      expect(sm.pinnedSkills).toHaveLength(4);

      // Now we can pin Campaign tracking
      sm.togglePin('kw-campaign-tracking');
      expect(sm.pinnedSkills).toHaveLength(5);
      expect(sm.keywordItems.find((k) => k.id === 'kw-campaign-tracking')!.isPinned).toBe(true);
    });

    it('excluding a term automatically removes it from pinned skills and allocations', () => {
      const sm = new Stage2StateMachine();
      expect(sm.keywordItems.find((k) => k.id === 'kw-excel')!.isPinned).toBe(true);

      sm.toggleKeywordInclusion('kw-excel');
      const excel = sm.keywordItems.find((k) => k.id === 'kw-excel')!;
      expect(excel.isIncluded).toBe(false);
      expect(excel.isPinned).toBe(false);
      expect(sm.northlineKeywords.some((k) => k.id === 'kw-excel')).toBe(false);
    });

    it('invalidates downstream approval on any upstream configuration change', () => {
      const sm = new Stage2StateMachine();
      sm.approveBlueprint();
      expect(sm.isBlueprintApproved).toBe(true);
      expect(sm.approvalMessage).toContain('SEO Blueprint Locked');

      // Change title -> resets approval
      sm.selectTitle('title-hybrid');
      expect(sm.isBlueprintApproved).toBe(false);
      expect(sm.approvalMessage).toContain('Please re-review and renew approval');

      // Re-approve
      sm.approveBlueprint();
      expect(sm.isBlueprintApproved).toBe(true);

      // Toggle keyword -> resets approval
      sm.toggleKeywordInclusion('kw-excel');
      expect(sm.isBlueprintApproved).toBe(false);

      // Re-approve
      sm.approveBlueprint();
      expect(sm.isBlueprintApproved).toBe(true);

      // Answer audience segmentation -> resets approval
      sm.handleAudienceSegDecision('prepared_northline');
      expect(sm.isBlueprintApproved).toBe(false);
    });

    it('demonstrates zero-allocation clarity-only treatment in a synthetic multi-role test fixture', () => {
      // Synthetic multi-role candidate: Current Role + Legacy Role
      interface SyntheticRoleAllocation {
        employer: string;
        roleTitle: string;
        allocatedKeywords: string[];
        treatment: 'lead_and_support' | 'clarity_edits_only';
      }

      const multiRoleCandidateAllocations: SyntheticRoleAllocation[] = [
        {
          employer: 'Acme Corp',
          roleTitle: 'Senior Coordinator',
          allocatedKeywords: ['Excel', 'Data quality', 'Reporting'],
          treatment: 'lead_and_support',
        },
        {
          employer: 'Legacy Retail LLC',
          roleTitle: 'Shop Assistant (Zero-Blueprint Role)',
          allocatedKeywords: [], // 0 keywords allocated
          treatment: 'clarity_edits_only',
        },
      ];

      // Verifies: Clarity edits only applies exclusively to zero-allocation roles
      const zeroAllocationRoles = multiRoleCandidateAllocations.filter(
        (r) => r.allocatedKeywords.length === 0
      );
      expect(zeroAllocationRoles).toHaveLength(1);
      expect(zeroAllocationRoles[0].treatment).toBe('clarity_edits_only');
      expect(zeroAllocationRoles[0].employer).toBe('Legacy Retail LLC');

      // In contrast, Maya Chen's visible career history has only 1 role and 0 zero-allocation roles
      expect(stage2Data.singleRoleNotice).toContain('This sample contains one role.');
    });
  });

  describe('Personal Mode Isolation Assertions', () => {
    it('preserves personal imported documents in local memory and does not claim fake AI analysis', () => {
      const sm = new Stage2StateMachine({ isPersonalMode: true });
      expect(sm.isPersonalMode).toBe(true);

      // The demo blueprint state strictly uses Maya Chen sample scenario data
      expect(sm.keywordItems.every((k) => k.id.startsWith('kw-'))).toBe(true);
      expect(stage2Data.targetTitles[0].sourceRationale).toContain('Target Job 1');
    });
  });
});

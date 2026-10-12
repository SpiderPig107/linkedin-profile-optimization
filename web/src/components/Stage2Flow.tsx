import React, { useState } from 'react';
import { mayaChenScenario } from '../fixtures/mayaChenScenario';
import { alexRiveraScenario } from '../fixtures/alexRiveraScenario';
import type { KeywordFitItem } from '../types/seoBlueprint';

export interface Stage2FlowProps {
  scenarioId?: 'maya' | 'alex';
  selectedArchetypeId?: string;
  clarificationAnswerId?: string;
  clarificationUserAnswer?: string;
  isPersonalMode?: boolean;
  onBackToStage1: () => void;
  onRestartDemo: () => void;
  onExitDemo: () => void;
  onBlueprintApprovedChange?: (isApproved: boolean) => void;
  onProceedToStage3?: (data: {
    selectedTitleId: string;
    targetTitle: string;
    keywordItems: KeywordFitItem[];
    pinnedSkills: KeywordFitItem[];
    isBlueprintApproved: boolean;
  }) => void;
}

export type Stage2Step = 'step2_title' | 'step2_keywords' | 'step2_evidence' | 'step2_approve';

export const Stage2Flow: React.FC<Stage2FlowProps> = ({
  scenarioId = 'alex',
  selectedArchetypeId = 'arch-a',
  clarificationAnswerId = 'opt-confirmed',
  clarificationUserAnswer,
  isPersonalMode = false,
  onBackToStage1,
  onRestartDemo,
  onExitDemo,
  onBlueprintApprovedChange,
  onProceedToStage3,
}) => {
  const scenario = scenarioId === 'maya' ? mayaChenScenario : alexRiveraScenario;
  const stage2Data = scenario.stage2!;

  // Current Step State: 2.1 -> 2.2 -> 2.3 -> 2.4
  const [currentStep, setCurrentStep] = useState<Stage2Step>('step2_title');

  // Step 2.1: Target Title Selection
  const [selectedTitleId, setSelectedTitleId] = useState<string>(stage2Data.targetTitles[0].id);

  // Step 2.2: Keyword Fit Items State (initialized from scenario baseline)
  const [keywordItems, setKeywordItems] = useState<KeywordFitItem[]>(
    stage2Data.keywordFitItems.map((item) => ({ ...item }))
  );


  // Interactive Question State for Step 2.2 (Audience segmentation)
  const [audienceSegAnswer, setAudienceSegAnswer] = useState<
    'unanswered' | 'prepared_northline' | 'unassociated' | 'no'
  >('unanswered');

  // Step 2.3: Evidence Accordion State
  const [skillsAccordionOpen, setSkillsAccordionOpen] = useState<boolean>(false);

  // Step 2.4: Approval State
  const [isBlueprintApproved, setIsBlueprintApproved] = useState<boolean>(false);
  const [approvalMessage, setApprovalMessage] = useState<string | null>(null);

  // Invalidate downstream approval on any upstream change (ADR-34)
  const invalidateApproval = () => {
    if (isBlueprintApproved) {
      setIsBlueprintApproved(false);
      setApprovalMessage('Blueprint strategy was updated. Please re-review and renew approval.');
      onBlueprintApprovedChange?.(false);
    }
  };

  // Helper to retrieve the current title object
  const currentTitle =
    stage2Data.targetTitles.find((t) => t.id === selectedTitleId) || stage2Data.targetTitles[0];

  // Helper to retrieve the Stage 1 selected archetype title
  const currentArchetype =
    scenario.positioningArchetypes.find((a) => a.id === selectedArchetypeId) ||
    scenario.positioningArchetypes[0];

  // Handler: Title selection change (Step 2.1)
  const handleSelectTitle = (id: string) => {
    if (id !== selectedTitleId) {
      setSelectedTitleId(id);
      invalidateApproval();
    }
  };

  // Handler: Confirm or reject stretch keyword (Step 2.2)
  const handleAudienceSegDecision = (
    decision: 'prepared_northline' | 'unassociated' | 'no'
  ) => {
    setAudienceSegAnswer(decision);
    setKeywordItems((prev) =>
      prev.map((item) => {
        if (item.category === 'needs_confirmation') {
          if (decision === 'prepared_northline') {
            return {
              ...item,
              isIncluded: true,
              provenance: 'User-confirmed',
              sourceEvidence:
                scenarioId === 'alex'
                  ? 'Prepared confirmation: Integrated Snowflake data feeds into analytical schemas at Apex Analytics'
                  : 'Prepared confirmation: Segmented regional email recipients for weekly updates at Northline Services',
              employerAssociation: scenarioId === 'alex' ? 'Apex Analytics' : 'Northline Services',
              roleAssociation: scenarioId === 'alex' ? 'Senior Data Analyst' : 'Customer Operations Coordinator',
            };
          } else if (decision === 'unassociated') {
            return {
              ...item,
              isIncluded: true,
              provenance: 'User-confirmed',
              sourceEvidence:
                scenarioId === 'alex'
                  ? 'Self-reported cloud warehouse experience (User-confirmed sample answer; not document-verified)'
                  : 'Self-reported campaign audience segmentation (User-confirmed sample answer; not document-verified)',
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
      })
    );
    invalidateApproval();
  };

  // Handler: Toggle keyword inclusion (Step 2.4)
  const handleToggleKeyword = (id: string) => {
    setKeywordItems((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          const nextIncluded = !item.isIncluded;
          return {
            ...item,
            isIncluded: nextIncluded,
            isPinned: nextIncluded ? item.isPinned : false,
          };
        }
        return item;
      })
    );
    invalidateApproval();
  };

  // Handler: Toggle keyword priority (Lead vs Support)
  const handleTogglePriority = (id: string, priority: 'lead' | 'support') => {
    setKeywordItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, priority } : item))
    );
    invalidateApproval();
  };

  // Handler: Toggle pinned skill (Up to 5 allowed, ADR-34)
  const handleTogglePin = (id: string) => {
    const target = keywordItems.find((k) => k.id === id);
    if (!target || !target.isIncluded) return;

    const currentPinnedCount = keywordItems.filter((k) => k.isIncluded && k.isPinned).length;

    if (!target.isPinned && currentPinnedCount >= 5) {
      // Cannot pin more than 5
      return;
    }

    setKeywordItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, isPinned: !item.isPinned } : item))
    );
    invalidateApproval();
  };

  // Handler: Approve Blueprint (Step 2.4)
  const handleApproveBlueprint = () => {
    setIsBlueprintApproved(true);
    setApprovalMessage('SEO Blueprint Locked. Ready for Stage 3 production copywriting (Stage 3 and live AI currently on hold).');
    onBlueprintApprovedChange?.(true);
  };

  // Filtered views
  const directProofItems = keywordItems.filter((k) => k.category === 'direct_proof');
  const transferableItems = keywordItems.filter((k) => k.category === 'transferable');
  const needsConfirmationItems = keywordItems.filter((k) => k.category === 'needs_confirmation');
  const activeSupportedItems = keywordItems.filter((k) => k.isIncluded);
  const pinnedSkills = activeSupportedItems.filter((k) => k.isPinned);

  // Grounded Role Allocation (ADR-34 & ADR-37)
  const uniqueEmployers = Array.from(
    new Set(activeSupportedItems.map((k) => k.employerAssociation).filter(Boolean))
  ) as string[];
  const unassociatedKeywords = activeSupportedItems.filter(
    (k) => !k.employerAssociation
  );

  // Clarification outcome snippet based on Step 1.5 choice
  const hasConfirmedClarificationMetric = clarificationAnswerId === 'opt-confirmed';
  const hasQualitativeClarificationOutcome = clarificationAnswerId === 'opt-qualitative';

  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto', paddingBottom: '3rem' }}>
      {/* Personal Mode Isolation Notice */}
      {isPersonalMode && (
        <div
          role="status"
          style={{
            marginBottom: '1rem',
            padding: '0.75rem 1rem',
            backgroundColor: '#f0f9ff',
            border: '1px solid #bae6fd',
            borderRadius: '6px',
            fontSize: '0.85rem',
            color: '#0369a1',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
          }}
        >
          <span>ℹ</span>
          <span>
            <strong>Personal import active:</strong> Your uploaded documents remain in local memory. Live AI analysis for custom profiles is on hold. The blueprint below runs on the verified sample scenario ({scenario.candidateName}) to demonstrate keyword architecture and role allocation.
          </span>
        </div>
      )}

      {/* Persistent Stepper Bar */}
      <nav aria-label="Stage 2 Blueprint Stepper" style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #e2e8f0', paddingBottom: '0.75rem', flexWrap: 'wrap', gap: '0.75rem' }}>
        <div style={{ display: 'flex', gap: '1.5rem', fontSize: '0.85rem', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={onBackToStage1}
            style={{
              background: 'none',
              border: 'none',
              color: '#64748b',
              cursor: 'pointer',
              padding: 0,
              fontSize: '0.85rem',
            }}
          >
            ✓ Understand your fit (Stage 1)
          </button>
          <span style={{ fontWeight: 600, color: '#2563eb', borderBottom: '2px solid #2563eb', paddingBottom: '0.75rem', marginBottom: '-0.75rem' }}>
            Plan your positioning (Stage 2)
          </span>
          <span style={{ color: '#94a3b8' }}>Build your profile (Stage 3 — on hold)</span>
          <span style={{ color: '#94a3b8' }}>Review &amp; copy (Stage 4 — on hold)</span>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onRestartDemo}
            style={{ fontSize: '0.75rem', padding: '0.2rem 0.55rem' }}
          >
            Restart demo
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onExitDemo}
            style={{ fontSize: '0.75rem', padding: '0.2rem 0.55rem' }}
          >
            Exit demo
          </button>
        </div>
      </nav>

      {/* Sub-step Stepper Indicator */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', fontSize: '0.78rem', color: '#64748b' }}>
        <span>
          PLAN YOUR POSITIONING ·{' '}
          <strong>
            {currentStep === 'step2_title' && 'STEP 2.1'}
            {currentStep === 'step2_keywords' && 'STEP 2.2'}
            {currentStep === 'step2_evidence' && 'STEP 2.3'}
            {currentStep === 'step2_approve' && 'STEP 2.4'}
          </strong>
        </span>
        <span>
          {currentStep === 'step2_title' && '1 of 4'}
          {currentStep === 'step2_keywords' && '2 of 4'}
          {currentStep === 'step2_evidence' && '3 of 4'}
          {currentStep === 'step2_approve' && '4 of 4'}
        </span>
      </div>

      {/* Approval Status Advisory if invalidated */}
      {approvalMessage && (
        <div
          role="status"
          style={{
            marginBottom: '1rem',
            padding: '0.6rem 0.85rem',
            backgroundColor: isBlueprintApproved ? '#f0fdf4' : '#fffbeb',
            border: `1px solid ${isBlueprintApproved ? '#bbf7d0' : '#fef3c7'}`,
            borderRadius: '6px',
            fontSize: '0.82rem',
            color: isBlueprintApproved ? '#166534' : '#92400e',
          }}
        >
          {approvalMessage}
        </div>
      )}

      {/* ========================================================================= */}
      {/* STEP 2.1: CHOOSE YOUR TARGET TITLE                                        */}
      {/* ========================================================================= */}
      {currentStep === 'step2_title' && (
        <section aria-label="Step 2.1 Choose Target Title">
          <header style={{ marginBottom: '1.25rem' }}>
            <h1 style={{ fontSize: '1.65rem', fontWeight: 700, margin: '0 0 0.4rem 0', color: '#0f172a' }}>
              Select Your Target Title
            </h1>
            <p style={{ fontSize: '0.92rem', color: '#475569', margin: '0 0 0.75rem 0' }}>
              Choose the target title that anchors your LinkedIn search strategy.
            </p>
            <span
              style={{
                display: 'inline-block',
                fontSize: '0.72rem',
                backgroundColor: '#f1f5f9',
                color: '#475569',
                padding: '0.2rem 0.6rem',
                borderRadius: '12px',
              }}
            >
              ⓘ Illustrative sample data · No live analysis or document extraction performed
            </span>
          </header>

          {/* Context banner showing Stage 1 selection */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              backgroundColor: '#f8fafc',
              border: '1px solid #e2e8f0',
              borderRadius: '6px',
              padding: '0.75rem 1rem',
              marginBottom: '1.25rem',
              fontSize: '0.82rem',
            }}
          >
            <div>
              <span style={{ fontSize: '0.7rem', textTransform: 'uppercase', color: '#64748b', fontWeight: 600 }}>
                Stage 1 Positioning
              </span>
              <div style={{ fontWeight: 600, color: '#0f172a' }}>
                {currentArchetype.badge} · {currentArchetype.title}
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <span style={{ fontSize: '0.7rem', textTransform: 'uppercase', color: '#64748b', fontWeight: 600 }}>
                Primary Target
              </span>
              <div style={{ fontWeight: 600, color: '#2563eb' }}>{currentTitle.title}</div>
            </div>
          </div>

          {/* Title Cards Grid (3 Options strictly from approved manifest) */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem', marginBottom: '1.25rem' }}>
            {stage2Data.targetTitles.map((option) => {
              const isSelected = option.id === selectedTitleId;
              return (
                <div
                  key={option.id}
                  onClick={() => handleSelectTitle(option.id)}
                  style={{
                    border: isSelected ? '2px solid #2563eb' : '1px solid #cbd5e1',
                    borderRadius: '8px',
                    padding: '1.1rem',
                    backgroundColor: isSelected ? '#ffffff' : '#f8fafc',
                    boxShadow: isSelected ? '0 2px 8px rgba(37, 99, 235, 0.12)' : 'none',
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    position: 'relative',
                    transition: 'all 200ms cubic-bezier(0.16, 1, 0.3, 1)',
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                      <span style={{ fontSize: '0.72rem', color: '#64748b', fontWeight: 500 }}>
                        {option.tag}
                      </span>
                      {isSelected && (
                        <span style={{ fontSize: '0.7rem', backgroundColor: '#eff6ff', color: '#2563eb', padding: '0.15rem 0.45rem', borderRadius: '4px', fontWeight: 600 }}>
                          Selected
                        </span>
                      )}
                    </div>
                    <h3 style={{ fontSize: '1.2rem', fontWeight: 700, margin: '0 0 0.4rem 0', color: '#0f172a' }}>
                      {option.title}
                    </h3>
                    <p style={{ fontSize: '0.82rem', color: '#475569', margin: '0 0 0.85rem 0', lineHeight: 1.4 }}>
                      {option.subtitle}
                    </p>
                    <div style={{ backgroundColor: '#f1f5f9', borderRadius: '6px', padding: '0.6rem 0.75rem', fontSize: '0.75rem', color: '#334155', marginBottom: '0.75rem' }}>
                      <strong style={{ fontSize: '0.68rem', textTransform: 'uppercase', color: '#64748b', display: 'block', marginBottom: '0.2rem' }}>
                        From Stage 1
                      </strong>
                      {option.fromStage1}
                    </div>
                  </div>
                  <div style={{ fontSize: '0.74rem', color: '#2563eb', fontWeight: 500 }}>
                    View source rationale ↗
                  </div>
                </div>
              );
            })}
          </div>

          {/* Anchor Confirmation Notice */}
          <div
            style={{
              padding: '0.75rem 1rem',
              backgroundColor: '#eff6ff',
              border: '1px solid #bfdbfe',
              borderRadius: '6px',
              fontSize: '0.85rem',
              color: '#1e40af',
              marginBottom: '1rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
            }}
          >
            <span>✓</span>
            <div>
              <strong>{currentTitle.title} anchors your headline and About.</strong>{' '}
              <span style={{ color: '#3b82f6' }}>
                Project Manager remains in your Stage 1 baseline; it is not the primary title for this lens.
              </span>
            </div>
          </div>

          {/* Informational Accordion: How these choices follow your target jobs */}
          <details className="disclosure-details" style={{ marginBottom: '1.5rem' }}>
            <summary>How these choices follow your target jobs ▾</summary>
            <div className="disclosure-details-content">
              Titles derive strictly from user-provided job descriptions. Target Job 1 and Target Job 2 provide the exact verbatim anchors, while the synthesized hybrid bridges dual-focus roles without fabricating seniority (e.g. Lead, Senior, Director) or synthetic search volumes.
            </div>
          </details>

          {/* Footer Navigation */}
          <footer style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '1rem', borderTop: '1px solid #e2e8f0' }}>
            <button type="button" className="btn btn-secondary" onClick={onBackToStage1}>
              ◀ Back to positioning
            </button>
            <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Refresh or close ends this session</span>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setCurrentStep('step2_keywords')}
            >
              Use this title ▶
            </button>
          </footer>
        </section>
      )}

      {/* ========================================================================= */}
      {/* STEP 2.2: CHECK YOUR KEYWORD FIT                                          */}
      {/* ========================================================================= */}
      {currentStep === 'step2_keywords' && (
        <section aria-label="Step 2.2 Check Keyword Fit">
          <header style={{ marginBottom: '1.25rem' }}>
            <h1 style={{ fontSize: '1.65rem', fontWeight: 700, margin: '0 0 0.4rem 0', color: '#0f172a' }}>
              Check Keyword Fit
            </h1>
            <p style={{ fontSize: '0.92rem', color: '#475569', margin: '0 0 0.75rem 0' }}>
              Review keywords and exclude any terms you do not want to target.
            </p>
            <span
              style={{
                display: 'inline-block',
                fontSize: '0.72rem',
                backgroundColor: '#f1f5f9',
                color: '#475569',
                padding: '0.2rem 0.6rem',
                borderRadius: '12px',
              }}
            >
              ⓘ Illustrative sample data · No live analysis or document extraction performed
            </span>
          </header>

          {/* 3-Column Triangulation Display (Direct proof, Transferable, Needs confirmation) */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
            {/* Column 1: Document-backed */}
            <div style={{ border: '1px solid #e2e8f0', borderRadius: '8px', padding: '1rem', backgroundColor: '#ffffff' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                <strong style={{ fontSize: '0.88rem', color: '#0f172a' }}>Document-backed · {directProofItems.length}</strong>
              </div>
              <p style={{ fontSize: '0.75rem', color: '#64748b', margin: '0 0 0.75rem 0' }}>
                Already described in your sample sources.
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
                {directProofItems.map((item) => (
                  <div key={item.id} style={{ borderBottom: '1px solid #f1f5f9', paddingBottom: '0.5rem' }}>
                    <div style={{ fontWeight: 600, fontSize: '0.82rem', color: '#0f172a' }}>{item.keyword}</div>
                    <div style={{ fontSize: '0.74rem', color: '#64748b' }}>{item.sourceEvidence}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Column 2: Transferable */}
            <div style={{ border: '1px solid #e2e8f0', borderRadius: '8px', padding: '1rem', backgroundColor: '#ffffff' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                <strong style={{ fontSize: '0.88rem', color: '#0f172a' }}>Transferable · {transferableItems.length}</strong>
              </div>
              <span style={{ fontSize: '0.72rem', backgroundColor: '#eff6ff', color: '#2563eb', padding: '0.15rem 0.5rem', borderRadius: '4px', fontWeight: 600, display: 'inline-block', marginBottom: '0.75rem' }}>
                2 phrasings aligned for recruiter visibility
              </span>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
                {transferableItems.map((item) => (
                  <div key={item.id} style={{ borderBottom: '1px solid #f1f5f9', paddingBottom: '0.5rem' }}>
                    <div style={{ fontWeight: 600, fontSize: '0.82rem', color: '#0f172a' }}>{item.keyword}</div>
                    <div style={{ fontSize: '0.74rem', color: '#64748b' }}>{item.alignedFrom}</div>
                  </div>
                ))}
              </div>
              <div style={{ backgroundColor: '#f8fafc', borderRadius: '6px', padding: '0.6rem', fontSize: '0.72rem', color: '#64748b', marginTop: '0.75rem', lineHeight: 1.4 }}>
                Same work, clearer vocabulary. No advanced analysis or leadership claim added.
              </div>
            </div>

            {/* Column 3: Needs Confirmation */}
            <div style={{ border: '1px solid #e2e8f0', borderRadius: '8px', padding: '1rem', backgroundColor: '#ffffff' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                <strong style={{ fontSize: '0.88rem', color: '#0f172a' }}>Needs confirmation · {needsConfirmationItems.length}</strong>
              </div>
              <p style={{ fontSize: '0.75rem', color: '#64748b', margin: '0 0 0.75rem 0' }}>
                Not supported yet · Excluded by default
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {needsConfirmationItems.map((item) => (
                  <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.35rem 0', borderBottom: '1px solid #f1f5f9' }}>
                    <span style={{ fontSize: '0.82rem', color: item.isIncluded ? '#166534' : '#475569', fontWeight: item.isIncluded ? 600 : 400 }}>
                      {item.keyword}
                    </span>
                    <span style={{ fontSize: '0.68rem', color: item.isIncluded ? '#166534' : '#94a3b8' }}>
                      {item.isIncluded ? 'User-confirmed ✓' : 'Excluded'}
                    </span>
                  </div>
                ))}
              </div>
              <p style={{ fontSize: '0.72rem', color: '#94a3b8', marginTop: '0.75rem', fontStyle: 'italic' }}>
                Scheduling is not planning ownership. Record checks are not data analysis.
              </p>
            </div>
          </div>

          {/* Interactive Card: Needs Confirmation Fork */}
          {needsConfirmationItems.length > 0 && (
            <div
              style={{
                border: '1px solid #cbd5e1',
                borderRadius: '8px',
                padding: '1.25rem',
                backgroundColor: '#ffffff',
                marginBottom: '1.5rem',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                <span style={{ fontSize: '0.72rem', backgroundColor: '#eff6ff', color: '#2563eb', padding: '0.2rem 0.5rem', borderRadius: '4px', fontWeight: 600 }}>
                  Needs your answer
                </span>
                <span style={{ fontSize: '0.74rem', color: '#64748b' }}>
                  {needsConfirmationItems[0].targetRoleHint || 'View JD passage ↗'}
                </span>
              </div>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700, margin: '0 0 0.35rem 0', color: '#0f172a' }}>
                {needsConfirmationItems[0].promptQuestion || `Target role mentions ${needsConfirmationItems[0].keyword}. Have you worked with this?`}
              </h3>
              <p style={{ fontSize: '0.82rem', color: '#475569', margin: '0 0 0.85rem 0', lineHeight: 1.4 }}>
                {needsConfirmationItems[0].promptExplanation || needsConfirmationItems[0].sourceEvidence}
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.6rem', marginBottom: '0.75rem' }}>
                <button
                  type="button"
                  className={`btn ${audienceSegAnswer === 'prepared_northline' ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => handleAudienceSegDecision('prepared_northline')}
                  style={{ fontSize: '0.8rem' }}
                >
                  Yes—Confirm with {scenarioId === 'alex' ? 'Apex Analytics' : 'Northline Services'} (Prepared confirmation)
                </button>
                <button
                  type="button"
                  className={`btn ${audienceSegAnswer === 'unassociated' ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => handleAudienceSegDecision('unassociated')}
                  style={{ fontSize: '0.8rem' }}
                >
                  Confirm skill only (No employer association)
                </button>
                <button
                  type="button"
                  className={`btn ${audienceSegAnswer === 'no' ? 'btn-danger' : 'btn-secondary'}`}
                  onClick={() => handleAudienceSegDecision('no')}
                  style={{ fontSize: '0.8rem' }}
                >
                  No, leave it out
                </button>
              </div>
              <div style={{ fontSize: '0.75rem', color: '#475569', marginBottom: '0.35rem' }}>
                {audienceSegAnswer === 'prepared_northline' && (
                  <span style={{ color: '#166534', fontWeight: 500 }}>
                    ✓ Confirmed via prepared sample confirmation: {scenarioId === 'alex' ? 'Senior Data Analyst at Apex Analytics' : 'Customer Operations Coordinator at Northline Services'}.
                  </span>
                )}
                {audienceSegAnswer === 'unassociated' && (
                  <span style={{ color: '#854d0e', fontWeight: 500 }}>
                    ✓ Confirmed as user skill without employer association. Not allocated to employer roles.
                  </span>
                )}
                {audienceSegAnswer === 'no' && (
                  <span style={{ color: '#dc2626', fontWeight: 500 }}>
                    ✓ Excluded because it is unsupported.
                  </span>
                )}
                {audienceSegAnswer === 'unanswered' && (
                  <span>
                    User-confirming a missing keyword requires an appropriate evidence association or an explicitly labeled prepared confirmation. Never invent one.
                  </span>
                )}
              </div>
            </div>
          )}


          {needsConfirmationItems.length === 0 && (
            <div style={{ fontSize: '0.72rem', color: '#94a3b8', marginBottom: '1.5rem' }}>
              Pending in this sample. No new tool or regulation appears in the baseline; all keywords have direct source evidence.
            </div>
          )}


          {/* Footer Navigation */}
          <footer style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '1rem', borderTop: '1px solid #e2e8f0' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setCurrentStep('step2_title')}>
              ◀ Back to titles
            </button>
            <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
              {keywordItems.filter((k) => !k.isIncluded).length} unanswered/rejected terms stay excluded
            </span>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setCurrentStep('step2_evidence')}
            >
              Continue to evidence mapping ▶
            </button>
          </footer>
        </section>
      )}

      {/* ========================================================================= */}
      {/* STEP 2.3: CONNECT SKILLS TO EVIDENCE                                      */}
      {/* ========================================================================= */}
      {currentStep === 'step2_evidence' && (
        <section aria-label="Step 2.3 Connect Skills to Evidence">
          <header style={{ marginBottom: '1.25rem' }}>
            <h1 style={{ fontSize: '1.65rem', fontWeight: 700, margin: '0 0 0.4rem 0', color: '#0f172a' }}>
              Connect Skills to Career History
            </h1>
            <p style={{ fontSize: '0.92rem', color: '#475569', margin: '0 0 0.75rem 0' }}>
              Confirm which roles and credentials substantiate your core keywords.
            </p>
            <span
              style={{
                display: 'inline-block',
                fontSize: '0.72rem',
                backgroundColor: '#f1f5f9',
                color: '#475569',
                padding: '0.2rem 0.6rem',
                borderRadius: '12px',
              }}
            >
              ⓘ Illustrative sample data · No live analysis or document extraction performed
            </span>
          </header>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem', fontSize: '0.8rem' }}>
            <span style={{ color: '#2563eb', fontWeight: 600 }}>
              {activeSupportedItems.length} supported · {keywordItems.filter((k) => !k.isIncluded).length} pending excluded
            </span>
            <span style={{ color: '#64748b' }}>Correct source / edit association ↗</span>
          </div>

          {/* Evidence Mapping Table */}
          <div style={{ border: '1px solid #e2e8f0', borderRadius: '8px', overflow: 'hidden', backgroundColor: '#ffffff', marginBottom: '1.25rem' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.82rem' }}>
              <thead>
                <tr style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0', color: '#475569', fontWeight: 600, fontSize: '0.75rem' }}>
                  <th style={{ padding: '0.65rem 1rem' }}>Core market keyword</th>
                  <th style={{ padding: '0.65rem 1rem' }}>Source association</th>
                  <th style={{ padding: '0.65rem 1rem' }}>Source</th>
                </tr>
              </thead>
              <tbody>
                {activeSupportedItems.map((item) => (
                  <tr key={item.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '0.75rem 1rem', verticalAlign: 'top' }}>
                      <strong style={{ color: '#0f172a', display: 'block' }}>{item.keyword}</strong>
                      <span
                        style={{
                          fontSize: '0.68rem',
                          color: item.provenance === 'Source-backed' ? '#2563eb' : (item.provenance === 'User-confirmed' ? '#16a34a' : '#475569'),
                        }}
                      >
                        {item.provenance === 'Source-backed' && 'Document-backed'}
                        {item.provenance === 'Source-backed (Aligned)' && 'Aligned wording'}
                        {item.provenance === 'User-confirmed' && 'User-confirmed'}
                      </span>
                    </td>
                    <td style={{ padding: '0.75rem 1rem', verticalAlign: 'top', color: '#334155' }}>
                      <div>{item.employerAssociation ? `Used in: ${item.employerAssociation}` : 'User-confirmed skill'}</div>
                      <div style={{ fontSize: '0.74rem', color: '#64748b' }}>{item.roleAssociation}</div>
                    </td>
                    <td style={{ padding: '0.75rem 1rem', verticalAlign: 'top', color: '#475569' }}>
                      <div>{item.sourceEvidence}</div>
                      <div style={{ fontSize: '0.72rem', color: '#94a3b8' }}>
                        {item.provenance === 'User-confirmed' ? 'Self-reported confirmation' : 'Sample CV · Stage 1 evidence'}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* User-confirmed Clarification Outcome Display (Conditional on Step 1.5 choice, ADR-34) */}
          {hasConfirmedClarificationMetric && (
            <div
              style={{
                backgroundColor: '#eff6ff',
                border: '1px solid #bfdbfe',
                borderRadius: '6px',
                padding: '0.85rem 1rem',
                marginBottom: '1rem',
                fontSize: '0.82rem',
              }}
            >
              <div style={{ fontWeight: 600, color: '#1e40af', marginBottom: '0.2rem' }}>
                User-confirmed · Stage 1 sample answer · Reporting at Northline Services
              </div>
              <div style={{ color: '#1e3a8a', fontWeight: 500, marginBottom: '0.3rem' }}>
                {clarificationUserAnswer || 'Weekly report preparation: 2 hours → 45 minutes after standardizing the Excel template.'}
              </div>
              <div style={{ fontSize: '0.72rem', color: '#64748b' }}>
                Self-reported outcome, not documentary source evidence. Source extraction remains unreviewed.
              </div>
            </div>
          )}

          {hasQualitativeClarificationOutcome && (
            <div
              style={{
                backgroundColor: '#f8fafc',
                border: '1px solid #e2e8f0',
                borderRadius: '6px',
                padding: '0.85rem 1rem',
                marginBottom: '1rem',
                fontSize: '0.82rem',
              }}
            >
              <div style={{ fontWeight: 600, color: '#334155', marginBottom: '0.2rem' }}>
                User-confirmed · Stage 1 sample answer · Reporting at Northline Services
              </div>
              <div style={{ color: '#1e293b', fontWeight: 500, marginBottom: '0.3rem' }}>
                {clarificationUserAnswer || 'Standardized the Excel reporting workflow to eliminate duplicate customer entries across regional teams.'}
              </div>
              <div style={{ fontSize: '0.72rem', color: '#64748b' }}>
                Self-reported qualitative outcome, not documentary source evidence. Source extraction remains unreviewed.
              </div>
            </div>
          )}

          <p style={{ fontSize: '0.75rem', color: '#64748b', margin: '0 0 1rem 0' }}>
            “Used in” links to evidence in this app. It is not a LinkedIn-verified skill badge. Only your priority market keywords here. We’ll collect supporting skills later—up to 100, with no filler.
          </p>

          {/* Accordion: Why only these skills? */}
          <div style={{ border: '1px solid #e2e8f0', borderRadius: '6px', marginBottom: '1.5rem', backgroundColor: '#ffffff' }}>
            <button
              type="button"
              onClick={() => setSkillsAccordionOpen(!skillsAccordionOpen)}
              style={{
                width: '100%',
                padding: '0.75rem 1rem',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                fontSize: '0.82rem',
                color: '#334155',
                fontWeight: 500,
              }}
            >
              <span>Why only these skills?</span>
              <span>{skillsAccordionOpen ? '▲' : '▼'}</span>
            </button>
            {skillsAccordionOpen && (
              <div style={{ padding: '0 1rem 0.85rem 1rem', fontSize: '0.78rem', color: '#64748b', lineHeight: 1.5, borderTop: '1px solid #f1f5f9' }}>
                Stage 2 focuses exclusively on high-priority terms that trigger recruiter keyword searches. In Stage 3, all supporting tools, methodologies, and secondary background skills are ingested into LinkedIn’s 100-skill ceiling without filler.
              </div>
            )}
          </div>

          {/* Footer Navigation */}
          <footer style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '1rem', borderTop: '1px solid #e2e8f0' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setCurrentStep('step2_keywords')}>
              ◀ Back to keyword fit
            </button>
            <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Refresh or close ends this session</span>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setCurrentStep('step2_approve')}
            >
              Review my blueprint ▶
            </button>
          </footer>
        </section>
      )}

      {/* ========================================================================= */}
      {/* STEP 2.4: APPROVE YOUR PROFILE BLUEPRINT                                  */}
      {/* ========================================================================= */}
      {currentStep === 'step2_approve' && (
        <section aria-label="Step 2.4 Approve Profile Blueprint">
          <header style={{ marginBottom: '1.25rem' }}>
            <h1 style={{ fontSize: '1.65rem', fontWeight: 700, margin: '0 0 0.4rem 0', color: '#0f172a' }}>
              Approve Profile Blueprint
            </h1>
            <p style={{ fontSize: '0.92rem', color: '#475569', margin: '0 0 0.75rem 0' }}>
              Approve your keyword allocation and pinned skills to unlock profile draft generation.
            </p>
            <span
              style={{
                display: 'inline-block',
                fontSize: '0.72rem',
                backgroundColor: '#f1f5f9',
                color: '#475569',
                padding: '0.2rem 0.6rem',
                borderRadius: '12px',
              }}
            >
              ⓘ Illustrative sample data · No live analysis or document extraction performed
            </span>
          </header>

          {/* Blueprint Header Bar */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              backgroundColor: '#f8fafc',
              border: '1px solid #e2e8f0',
              borderRadius: '6px',
              padding: '0.75rem 1rem',
              marginBottom: '1.25rem',
              fontSize: '0.82rem',
            }}
          >
            <div>
              <span style={{ fontSize: '0.7rem', textTransform: 'uppercase', color: '#64748b', fontWeight: 600 }}>
                Stage 1 Positioning
              </span>
              <div style={{ fontWeight: 600, color: '#0f172a' }}>
                {currentArchetype.badge} · {currentArchetype.title}
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <span style={{ fontSize: '0.7rem', textTransform: 'uppercase', color: '#64748b', fontWeight: 600 }}>
                Locked Title · Step 2.1 🔒
              </span>
              <div style={{ fontWeight: 600, color: '#2563eb' }}>{currentTitle.title}</div>
            </div>
          </div>

          {/* 2-Column Blueprint Layout */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.25rem', marginBottom: '1.5rem' }}>
            {/* Left Column: Keyword & Source Audit */}
            <div style={{ border: '1px solid #e2e8f0', borderRadius: '8px', padding: '1rem', backgroundColor: '#ffffff' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                <strong style={{ fontSize: '0.9rem', color: '#0f172a' }}>Keyword &amp; source audit</strong>
                <span style={{ fontSize: '0.75rem', color: '#2563eb', fontWeight: 600 }}>
                  {activeSupportedItems.length} included
                </span>
              </div>

              <details className="disclosure-details" style={{ marginBottom: '0.85rem' }}>
                <summary>Strength Priority Methodology ▾</summary>
                <div className="disclosure-details-content">
                  <div>• <strong>Primary strengths</strong> — receive more emphasis in your profile.</div>
                  <div>• <strong>Supporting strengths</strong> — reinforce your positioning where relevant.</div>
                  <div style={{ fontSize: '0.72rem', color: '#64748b', marginTop: '0.35rem' }}>
                    Priority governs narrative weighting in profile generation; source evidence remains grounded in your career history.
                  </div>
                </div>
              </details>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                {keywordItems.map((item) => (
                  <div
                    key={item.id}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '0.45rem 0.6rem',
                      borderRadius: '6px',
                      backgroundColor: item.isIncluded ? '#f8fafc' : '#f1f5f9',
                      opacity: item.isIncluded ? 1 : 0.6,
                      fontSize: '0.82rem',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flex: 1 }}>
                      <input
                        type="checkbox"
                        checked={item.isIncluded}
                        onChange={() => handleToggleKeyword(item.id)}
                        aria-label={`Include keyword ${item.keyword}`}
                      />
                      <div>
                        <div style={{ fontWeight: 600, color: item.isIncluded ? '#0f172a' : '#64748b' }}>
                          {item.keyword} {item.isPinned && '📌'}
                        </div>
                        <div style={{ fontSize: '0.7rem', color: '#94a3b8' }}>
                          {item.isIncluded ? item.sourceEvidence : 'Excluded because it is unsupported'}
                        </div>
                      </div>
                    </div>

                    {item.isIncluded && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                        <select
                          value={item.priority}
                          onChange={(e) => handleTogglePriority(item.id, e.target.value as 'lead' | 'support')}
                          style={{
                            fontSize: '0.72rem',
                            padding: '0.2rem 0.4rem',
                            borderRadius: '4px',
                            border: '1px solid #cbd5e1',
                            backgroundColor: '#ffffff',
                          }}
                        >
                          <option value="lead">Lead</option>
                          <option value="support">Support</option>
                        </select>
                        <button
                          type="button"
                          onClick={() => handleTogglePin(item.id)}
                          title={item.isPinned ? 'Unpin skill' : 'Pin skill (up to 5)'}
                          style={{
                            background: item.isPinned ? '#eff6ff' : '#ffffff',
                            border: `1px solid ${item.isPinned ? '#bfdbfe' : '#cbd5e1'}`,
                            borderRadius: '4px',
                            cursor: 'pointer',
                            fontSize: '0.75rem',
                            padding: '0.2rem 0.4rem',
                          }}
                        >
                          📌
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
              <div style={{ fontSize: '0.72rem', color: '#64748b', marginTop: '0.75rem' }}>
                Uncheck a term to remove it from role allocations and pinned skills.
              </div>
            </div>


            {/* Right Column: Where Keywords Go (Northline Services Role Allocation) */}
            <div style={{ border: '1px solid #e2e8f0', borderRadius: '8px', padding: '1rem', backgroundColor: '#ffffff', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <strong style={{ fontSize: '0.9rem', color: '#0f172a', display: 'block', marginBottom: '0.75rem' }}>
                  Where keywords go
                </strong>

                {/* Dynamic Role Allocation Cards */}
                {uniqueEmployers.map((emp) => {
                  const empKeywords = activeSupportedItems.filter((k) => k.employerAssociation === emp);
                  const empRole = empKeywords[0]?.roleAssociation || '';
                  const empLead = empKeywords.filter((k) => k.priority === 'lead');
                  const empSupport = empKeywords.filter((k) => k.priority === 'support');
                  return (
                    <div
                      key={emp}
                      style={{
                        border: '1px solid #cbd5e1',
                        borderRadius: '6px',
                        padding: '0.85rem',
                        marginBottom: '1rem',
                        backgroundColor: '#f8fafc',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                        <strong style={{ fontSize: '0.88rem', color: '#0f172a' }}>{emp}</strong>
                        <span style={{ fontSize: '0.7rem', backgroundColor: '#eff6ff', color: '#2563eb', padding: '0.15rem 0.4rem', borderRadius: '4px', fontWeight: 600 }}>
                          {empKeywords.length} evidence-backed terms
                        </span>
                      </div>
                      {empRole && (
                        <div style={{ fontSize: '0.78rem', color: '#475569', marginBottom: '0.65rem' }}>
                          {empRole}
                        </div>
                      )}

                      <div style={{ marginBottom: '0.6rem' }}>
                        <span style={{ fontSize: '0.68rem', textTransform: 'uppercase', color: '#64748b', fontWeight: 600, display: 'block', marginBottom: '0.2rem' }}>
                          Lead Keywords
                        </span>
                        <div style={{ fontSize: '0.8rem', color: '#0f172a', fontWeight: 500 }}>
                          {empLead.length > 0 ? empLead.map((k) => k.keyword).join(' · ') : '[None selected]'}
                        </div>
                      </div>

                      <div style={{ marginBottom: '0.6rem' }}>
                        <span style={{ fontSize: '0.68rem', textTransform: 'uppercase', color: '#64748b', fontWeight: 600, display: 'block', marginBottom: '0.2rem' }}>
                          Support Keywords
                        </span>
                        <div style={{ fontSize: '0.8rem', color: '#334155' }}>
                          {empSupport.length > 0 ? empSupport.map((k) => k.keyword).join(' · ') : '[None selected]'}
                        </div>
                      </div>
                    </div>
                  );
                })}

                {/* Unassociated Skills Block if any */}
                {unassociatedKeywords.length > 0 && (
                  <div style={{ border: '1px dashed #cbd5e1', borderRadius: '6px', padding: '0.75rem', marginBottom: '1rem', backgroundColor: '#fefce8' }}>
                    <strong style={{ fontSize: '0.8rem', color: '#854d0e', display: 'block', marginBottom: '0.25rem' }}>
                      User-confirmed · No employer association
                    </strong>
                    <div style={{ fontSize: '0.78rem', color: '#713f12', marginBottom: '0.35rem' }}>
                      {unassociatedKeywords.map((k) => k.keyword).join(' · ')}
                    </div>
                    <div style={{ fontSize: '0.7rem', color: '#a16207' }}>
                      Candidate confirmation did not supply employer association. Not allocated to employer roles.
                    </div>
                  </div>
                )}

                {/* Explicit Single-Role Notice (User Correction 1) */}
                <div style={{ backgroundColor: '#f1f5f9', borderRadius: '6px', padding: '0.65rem 0.85rem', fontSize: '0.78rem', color: '#475569', marginBottom: '0.75rem' }}>
                  <strong>Single-Role Notice:</strong> {stage2Data.singleRoleNotice}
                </div>
              </div>

              <div style={{ fontSize: '0.72rem', color: '#94a3b8' }}>
                {keywordItems.filter((k) => !k.isIncluded).length} pending terms excluded from all allocations.
              </div>
            </div>
          </div>

          {/* Up to 5 Pinned Skills Box (ADR-34 & User Correction 6) */}
          <div
            style={{
              border: '1px solid #cbd5e1',
              borderRadius: '8px',
              padding: '1rem',
              backgroundColor: '#ffffff',
              marginBottom: '1.25rem',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
              <strong style={{ fontSize: '0.88rem', color: '#0f172a' }}>
                {pinnedSkills.length} pinned skill anchor{pinnedSkills.length !== 1 ? 's' : ''} (up to 5)
              </strong>
              <span style={{ fontSize: '0.72rem', color: '#64748b' }}>
                Featured on LinkedIn top skills profile section
              </span>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
              {pinnedSkills.length > 0 ? (
                pinnedSkills.map((k) => (
                  <span
                    key={k.id}
                    style={{
                      fontSize: '0.75rem',
                      padding: '0.25rem 0.65rem',
                      backgroundColor: '#eff6ff',
                      color: '#2563eb',
                      borderRadius: '16px',
                      border: '1px solid #bfdbfe',
                      fontWeight: 500,
                    }}
                  >
                    📌 {k.keyword}
                  </span>
                ))
              ) : (
                <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                  No skills pinned. Toggle 📌 on any supported keyword above to pin up to 5.
                </span>
              )}
            </div>
          </div>

          {/* Approval Callout */}
          <div
            style={{
              padding: '0.85rem 1rem',
              backgroundColor: isBlueprintApproved ? '#f0fdf4' : '#f8fafc',
              border: `1px solid ${isBlueprintApproved ? '#86efac' : '#cbd5e1'}`,
              borderRadius: '6px',
              fontSize: '0.82rem',
              color: isBlueprintApproved ? '#166534' : '#334155',
              marginBottom: '1.25rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem',
            }}
          >
            <span style={{ fontSize: '1.2rem' }}>{isBlueprintApproved ? '✅' : '🔒'}</span>
            <div>
              <strong>
                {isBlueprintApproved
                  ? 'Blueprint strategy is locked and approved.'
                  : 'Approve once. Write from this strategy.'}
              </strong>
              <div style={{ fontSize: '0.74rem', color: isBlueprintApproved ? '#15803d' : '#64748b' }}>
                {isBlueprintApproved
                  ? 'Strategy persisted in session memory. Editing upstream steps will invalidate this approval.'
                  : 'Approval locks the strategy for this session. Reopening it requires renewed approval and review of affected output.'}
              </div>
            </div>
          </div>

          {/* Footer Navigation */}
          <footer style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '1rem', borderTop: '1px solid #e2e8f0' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setCurrentStep('step2_evidence')}>
              ◀ Back to evidence
            </button>
            <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Refresh or close ends this session</span>
            {isBlueprintApproved ? (
              <div style={{ display: 'flex', gap: '0.6rem' }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={handleApproveBlueprint}
                >
                  Blueprint Approved ✓
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() =>
                    onProceedToStage3?.({
                      selectedTitleId,
                      targetTitle: currentTitle.title,
                      keywordItems,
                      pinnedSkills,
                      isBlueprintApproved,
                    })
                  }
                >
                  Build your profile (Stage 3) ▶
                </button>
              </div>
            ) : (
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleApproveBlueprint}
              >
                Approve &amp; build my profile ▶
              </button>
            )}
          </footer>
        </section>
      )}
    </div>
  );
};

export default Stage2Flow;

import { useState } from 'react';
import UniversalAccordion, { AccordionRoleItem } from './UniversalAccordion';
import InteractiveLinterBadge from './InteractiveLinterBadge';
import CharacterCounter from './CharacterCounter';
import XYZScorerBadge from './XYZScorerBadge';
import LandingGateModal from './LandingGateModal';
import ClipboardDrawers from './ClipboardDrawers';
import LinkedInProfilePreview from './LinkedInProfilePreview';
import {
  SALUTE_BDM_SCENARIO,
  GOOGLE_LCS_SCENARIO,
  GoldenScenario,
} from '../fixtures/sampleGoldenRun';

type PipelineStage = 'stage1_intake' | 'stage1_market_intel' | 'stage1_facts' | 'stage1_archetype' | 'stage2_blueprint' | 'stage3_experience' | 'stage3_skills' | 'stage3_about' | 'stage3_headlines' | 'stage4_export';

export default function ComponentShowcase(): JSX.Element {
  // Access & Modal State
  const [isModalOpen, setIsModalOpen] = useState<boolean>(true);
  const [accessMode, setAccessMode] = useState<'demo' | 'byok'>('demo');
  const [activeScenario, setActiveScenario] = useState<GoldenScenario>(SALUTE_BDM_SCENARIO);

  // Active Stage State Machine
  const [currentStage, setCurrentStage] = useState<PipelineStage>('stage1_intake');
  const [designVariant, setDesignVariant] = useState<'copilot' | 'minimal' | 'studio'>('copilot');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [processingMsg, setProcessingMsg] = useState<string>('');

  // Stage 1 State
  const [targetJd, setTargetJd] = useState<string>(SALUTE_BDM_SCENARIO.targetJdRaw);
  const [backgroundType, setBackgroundType] = useState<'cv' | 'linkedin' | 'both'>('both');
  const [rawCv, setRawCv] = useState<string>(SALUTE_BDM_SCENARIO.candidateCvRaw);
  const [showFactDrawer, setShowFactDrawer] = useState<boolean>(false);
  const [selectedArchetypeId, setSelectedArchetypeId] = useState<string>(SALUTE_BDM_SCENARIO.selectedArchetypeId);

  // Stage 2 State
  const [selectedTitleId, setSelectedTitleId] = useState<string>(SALUTE_BDM_SCENARIO.selectedTitleId);
  const [binaryDecisions, setBinaryDecisions] = useState<Record<string, boolean>>({});

  // Stage 3 State
  const [experienceRoles, setExperienceRoles] = useState(SALUTE_BDM_SCENARIO.experienceRoles);
  const [approvedRoles, setApprovedRoles] = useState<Record<string, boolean>>({
    'role-salute-1': true,
  });
  const [aboutNarrativeAngle, setAboutNarrativeAngle] = useState<string>('The Balanced Hybrid Translator');
  const [aboutLengthBracket, setAboutLengthBracket] = useState<string>('Balanced Executive (~1,600 chars)');
  const [aboutText, setAboutText] = useState<string>(SALUTE_BDM_SCENARIO.aboutDrafts[0].text);
  const [selectedHeadline, setSelectedHeadline] = useState<string>(SALUTE_BDM_SCENARIO.headlines[0].text);


  // Preset Loaders
  const handleLoadScenario = (type: 'salute' | 'google') => {
    const s = type === 'salute' ? SALUTE_BDM_SCENARIO : GOOGLE_LCS_SCENARIO;
    setActiveScenario(s);
    setTargetJd(s.targetJdRaw);
    setRawCv(s.candidateCvRaw);
    setSelectedArchetypeId(s.selectedArchetypeId);
    setSelectedTitleId(s.selectedTitleId);
    setExperienceRoles(s.experienceRoles);
    setAboutText(s.aboutDrafts[0].text);
    setSelectedHeadline(s.headlines[0].text);
    setApprovedRoles({ [s.experienceRoles[0].id]: true });
    setCurrentStage('stage1_intake');
  };

  const handleResetDemo = () => {
    setAccessMode('demo');
    handleLoadScenario('salute');
    setIsModalOpen(true);
  };

  // Stage Transitions
  const handleGenerateMarketIntel = () => {
    setIsProcessing(true);
    setProcessingMsg('Analyzing Target JDs & Extracting Pre-CV Market Intelligence...');
    setTimeout(() => {
      setIsProcessing(false);
      setCurrentStage('stage1_market_intel');
    }, 500);
  };

  const handleIngestBackground = () => {
    setIsProcessing(true);
    setProcessingMsg('Verbatim Extraction & Google XYZ Sufficiency Scoring...');
    setTimeout(() => {
      setIsProcessing(false);
      setCurrentStage('stage1_facts');
    }, 500);
  };

  const handleProceedToArchetype = () => {
    setCurrentStage('stage1_archetype');
  };

  const handleLockArchetypeAndProceedToSEO = () => {
    setIsProcessing(true);
    setProcessingMsg('Compiling SEO Blueprint & Grounding Target Title Lineage...');
    setTimeout(() => {
      setIsProcessing(false);
      setCurrentStage('stage2_blueprint');
    }, 500);
  };

  const handleApproveSEOAndStartCopywriting = () => {
    setIsProcessing(true);
    setProcessingMsg('Initializing Bottom-Up Work Experience Rewrites (Google XYZ)...');
    setTimeout(() => {
      setIsProcessing(false);
      setCurrentStage('stage3_experience');
    }, 500);
  };

  // Accordion Item Builders
  const accordionItems: AccordionRoleItem[] = experienceRoles.map((role) => ({
    id: role.id,
    roleTitle: role.roleTitle,
    companyName: role.companyName,
    tenure: role.tenure,
    isApproved: approvedRoles[role.id] || false,
    content: (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
        {role.isZeroBlueprint && (
          <div style={{ backgroundColor: 'hsla(217, 91%, 60%, 0.08)', padding: '0.5rem 0.75rem', borderRadius: '6px', border: '1px solid var(--border-subtle)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ fontSize: '0.9rem' }}>🛡️</span>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
              <strong style={{ color: 'var(--text-primary)' }}>Honest Omission Protected:</strong> Zero blueprint keywords assigned to this role. Historical accuracy is preserved without forced keyword injection.
            </div>
          </div>
        )}

        <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600 }}>Role Skills (Max 5):</span>
          {role.roleSkills.map((sk, idx) => (
            <span key={idx} className="pill pill-neutral" style={{ fontSize: '0.7rem' }}>
              {sk}
            </span>
          ))}
        </div>

        {role.bullets.map((b, bIdx) => (
          <div key={b.id || bIdx} style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
            <label style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
              Bullet {bIdx + 1} ({role.isZeroBlueprint ? 'Historical Voice' : 'Google XYZ Format'}):
            </label>
            <textarea
              className="textarea-field"
              rows={2}
              value={b.text}
              onChange={(e) => {
                const updated = [...experienceRoles];
                const r = updated.find((item) => item.id === role.id);
                if (r && r.bullets[bIdx]) {
                  r.bullets[bIdx].text = e.target.value;
                  setExperienceRoles(updated);
                }
              }}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
              <XYZScorerBadge bullet={b.text} />
              <InteractiveLinterBadge
                text={b.text}
                onApplyFix={(orig, repl) => {
                  const updated = [...experienceRoles];
                  const r = updated.find((item) => item.id === role.id);
                  if (r && r.bullets[bIdx]) {
                    r.bullets[bIdx].text = r.bullets[bIdx].text.replace(new RegExp(`\\b${orig}\\b`, 'i'), repl);
                    setExperienceRoles(updated);
                  }
                }}
              />
            </div>
          </div>
        ))}
      </div>
    ),
  }));

  // Clipboard Items
  const clipboardItems = [
    { id: 'clip-headline', label: 'Search-Calibrated Headline', content: selectedHeadline, charCount: selectedHeadline.length },
    { id: 'clip-about', label: 'Executive About Section', content: aboutText, charCount: aboutText.length },
    ...experienceRoles.map((r, idx) => ({
      id: `clip-role-${idx}`,
      label: `${r.companyName} (${r.roleTitle})`,
      content: r.bullets.map((b) => `• ${b.text}`).join('\n'),
    })),
    {
      id: 'clip-skills',
      label: 'Top 5 Pinned Skills & Evidence Bank',
      content: activeScenario.skillsBank.top5Pinned.map((s, i) => `${i + 1}. ${s}`).join('\n'),
    },
    {
      id: 'clip-master',
      label: 'Master Markdown Export',
      content: `# ${activeScenario.candidateName} — Optimized LinkedIn Profile\n\n## Headline\n${selectedHeadline}\n\n## About\n${aboutText}\n\n## Experience\n${experienceRoles
        .map((r) => `### ${r.roleTitle} — ${r.companyName} (${r.tenure})\n${r.bullets.map((b) => `* ${b.text}`).join('\n')}`)
        .join('\n\n')}\n\n## Top 5 Pinned Skills\n${activeScenario.skillsBank.top5Pinned.join(', ')}`,
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', maxWidth: '1080px', margin: '0 auto' }}>
      {/* Top Header Bar */}
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.02em', margin: 0 }}>
            LinkedIn Profile Optimizer
          </h1>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => setIsModalOpen(true)}
            style={{ fontSize: '0.8rem', padding: '0.35rem 0.75rem' }}
          >
            ⚙️ Mode: {accessMode === 'demo' ? 'Sample Demo' : 'BYOK'}
          </button>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={handleResetDemo}
            style={{ fontSize: '0.8rem', padding: '0.35rem 0.75rem' }}
          >
            🔄 Reset
          </button>
        </div>
      </header>

      {/* Live Design Variant Switcher */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '0.75rem',
        backgroundColor: 'var(--bg-tertiary)',
        padding: '0.45rem 0.85rem',
        borderRadius: '10px',
        border: '1px solid var(--border-subtle)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <span style={{ fontSize: '0.9rem' }}>🎨</span>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
            Live Design Variations:
          </span>
        </div>
        <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
          <button
            type="button"
            className={`btn ${designVariant === 'copilot' ? 'btn-primary' : 'btn-ghost'}`}
            style={{ fontSize: '0.75rem', padding: '0.3rem 0.65rem' }}
            onClick={() => setDesignVariant('copilot')}
          >
            Option A: Conversational Copilot
          </button>
          <button
            type="button"
            className={`btn ${designVariant === 'minimal' ? 'btn-primary' : 'btn-ghost'}`}
            style={{ fontSize: '0.75rem', padding: '0.3rem 0.65rem' }}
            onClick={() => setDesignVariant('minimal')}
          >
            Option B: Minimalist Clean
          </button>
          <button
            type="button"
            className={`btn ${designVariant === 'studio' ? 'btn-primary' : 'btn-ghost'}`}
            style={{ fontSize: '0.75rem', padding: '0.3rem 0.65rem' }}
            onClick={() => setDesignVariant('studio')}
          >
            Option C: Guided Studio
          </button>
        </div>
      </div>

      {/* 4-Phase Process Stepper (Clean, No Brackets) */}
      <nav aria-label="Progressive Pipeline Stages" className="process-stepper">
        <button
          type="button"
          className={`stepper-item ${currentStage.startsWith('stage1') ? 'is-active' : ''}`}
          onClick={() => setCurrentStage('stage1_intake')}
        >
          1. Intake &amp; Intel
        </button>
        <button
          type="button"
          className={`stepper-item ${currentStage === 'stage2_blueprint' ? 'is-active' : ''}`}
          onClick={() => setCurrentStage('stage2_blueprint')}
        >
          2. SEO Blueprint
        </button>
        <button
          type="button"
          className={`stepper-item ${currentStage.startsWith('stage3') ? 'is-active' : ''}`}
          onClick={() => setCurrentStage('stage3_experience')}
        >
          3. Bottom-Up Rewrites
        </button>
        <button
          type="button"
          className={`stepper-item ${currentStage === 'stage4_export' ? 'is-active' : ''}`}
          onClick={() => setCurrentStage('stage4_export')}
        >
          4. Preview &amp; Export
        </button>
      </nav>

      {/* Processing Banner */}
      {isProcessing && (
        <div style={{ padding: '1rem', backgroundColor: 'hsla(217, 91%, 60%, 0.1)', borderRadius: '8px', border: '1px solid var(--accent-primary)', display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--accent-primary)' }}>
          <span style={{ animation: 'spin 1s linear infinite', fontSize: '1.25rem' }}>⚙️</span>
          <span style={{ fontSize: '0.88rem', fontWeight: 500 }}>{processingMsg}</span>
        </div>
      )}

      {/* =========================================================================
          STAGE 1: INTAKE & COMPETENCY DIAGNOSTIC
          ========================================================================= */}

      {/* Step 1.1: Multi-Variant Intake Screen */}
      {currentStage === 'stage1_intake' && (
        <>
          {/* Option A: Conversational Copilot */}
          {designVariant === 'copilot' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div className="chat-assistant-bubble">
                <div className="chat-avatar">
                  <span>🤖</span>
                </div>
                <div className="chat-content">
                  Welcome! Let&apos;s get started on your profile. To target the right recruiters, share the jobs you want. Paste the position title, job description, and/or link below. You can paste multiple jobs and varying roles—I will synthesize the shared competencies connecting them.
                </div>
              </div>

              <div className="chat-input-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    Need sample data? Load a real-world scenario:
                  </span>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      style={{ fontSize: '0.75rem', padding: '0.3rem 0.65rem' }}
                      onClick={() => handleLoadScenario('salute')}
                    >
                      ⚡ Energy Strategy BDM
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      style={{ fontSize: '0.75rem', padding: '0.3rem 0.65rem' }}
                      onClick={() => handleLoadScenario('google')}
                    >
                      🔍 Google Growth Consultant
                    </button>
                  </div>
                </div>

                <textarea
                  className="textarea-field"
                  rows={7}
                  placeholder="Paste position title, job description, or link here (multiple roles welcome)..."
                  value={targetJd}
                  onChange={(e) => setTargetJd(e.target.value)}
                />

                <div style={{ display: 'flex', justifyContent: 'flex-end', borderTop: '1px solid var(--border-subtle)', paddingTop: '0.85rem' }}>
                  <button
                    type="button"
                    className="btn btn-primary"
                    style={{ padding: '0.6rem 1.25rem', fontSize: '0.92rem', fontWeight: 600 }}
                    onClick={handleGenerateMarketIntel}
                  >
                    Analyze Roles &amp; Continue ✨
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Option B: Minimalist Clean */}
          {designVariant === 'minimal' && (
            <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', padding: '2rem' }}>
              <div>
                <h2 style={{ fontSize: '1.35rem', fontWeight: 700, color: 'var(--text-primary)', margin: 0, letterSpacing: '-0.01em' }}>
                  What positions are you targeting?
                </h2>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.35rem' }}>
                  Paste job titles, descriptions, or links below. You can paste multiple different roles.
                </p>
              </div>

              <textarea
                className="textarea-field"
                rows={7}
                placeholder="e.g. Business Development Manager, Strategy Lead, or paste job links/specs..."
                value={targetJd}
                onChange={(e) => setTargetJd(e.target.value)}
              />

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button
                    type="button"
                    className="btn btn-ghost"
                    style={{ fontSize: '0.75rem' }}
                    onClick={() => handleLoadScenario('salute')}
                  >
                    ⚡ Try Energy BDM
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost"
                    style={{ fontSize: '0.75rem' }}
                    onClick={() => handleLoadScenario('google')}
                  >
                    🔍 Try Google LCS
                  </button>
                </div>

                <button
                  type="button"
                  className="btn btn-primary"
                  style={{ padding: '0.6rem 1.35rem', fontSize: '0.92rem', fontWeight: 600 }}
                  onClick={handleGenerateMarketIntel}
                >
                  Analyze Roles ➔
                </button>
              </div>
            </div>
          )}

          {/* Option C: Guided Studio */}
          {designVariant === 'studio' && (
            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(260px, 1fr) 1.5fr', gap: '1.25rem' }}>
              {/* Left Column: Guidance & Insights */}
              <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem', backgroundColor: 'var(--bg-tertiary)' }}>
                <h3 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>
                  💡 Recruiter Compass
                </h3>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: 1.45 }}>
                  <div>
                    <strong style={{ color: 'var(--text-primary)' }}>• Diverse Roles Welcome:</strong>
                    <p style={{ margin: '0.2rem 0 0 0' }}>
                      Targeting different titles (e.g. Data Analyst + Product Manager)? The AI uncovers the shared transferrable skills connecting them.
                    </p>
                  </div>

                  <div>
                    <strong style={{ color: 'var(--text-primary)' }}>• What to Paste:</strong>
                    <p style={{ margin: '0.2rem 0 0 0' }}>
                      Job titles, raw bullet requirements, or website links. The more context you provide, the sharper your market intelligence will be.
                    </p>
                  </div>
                </div>

                <div style={{ marginTop: 'auto', borderTop: '1px solid var(--border-subtle)', paddingTop: '0.75rem' }}>
                  <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.35rem' }}>
                    Quick-load sample scenario:
                  </span>
                  <div style={{ display: 'flex', gap: '0.4rem' }}>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      style={{ fontSize: '0.72rem', padding: '0.3rem 0.5rem', flex: 1 }}
                      onClick={() => handleLoadScenario('salute')}
                    >
                      ⚡ Salute BDM
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      style={{ fontSize: '0.72rem', padding: '0.3rem 0.5rem', flex: 1 }}
                      onClick={() => handleLoadScenario('google')}
                    >
                      🔍 Google LCS
                    </button>
                  </div>
                </div>
              </div>

              {/* Right Column: Input Box */}
              <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div>
                  <h3 style={{ fontSize: '1.05rem', fontWeight: 600, color: 'var(--text-primary)', margin: 0 }}>
                    Target Roles &amp; Requirements
                  </h3>
                  <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                    Paste your target job descriptions or position titles below:
                  </p>
                </div>

                <textarea
                  className="textarea-field"
                  rows={8}
                  placeholder="Paste job titles, requirements, or links here..."
                  value={targetJd}
                  onChange={(e) => setTargetJd(e.target.value)}
                />

                <div style={{ display: 'flex', justifyContent: 'flex-end', borderTop: '1px solid var(--border-subtle)', paddingTop: '0.75rem' }}>
                  <button
                    type="button"
                    className="btn btn-primary"
                    style={{ padding: '0.6rem 1.25rem', fontSize: '0.92rem', fontWeight: 600 }}
                    onClick={handleGenerateMarketIntel}
                  >
                    Analyze Roles &amp; Continue ✨
                  </button>
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {/* Step 1.1 Deliverable Screen: Immediate Market Intelligence (Pre-CV) */}
      {currentStage === 'stage1_market_intel' && (
        <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div>
            <span className="pill pill-success">Step 1.1 Pre-CV Deliverable</span>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--text-primary)', marginTop: '0.35rem' }}>
              Immediate Market Intelligence Diagnosis
            </h2>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
              Generated directly from your target roles <em>before</em> asking for your personal career background.
            </p>
          </div>

          {/* 1.1.2 The Ideal Candidate Archetype */}
          <div style={{ padding: '1rem', backgroundColor: 'var(--bg-tertiary)', borderRadius: '10px', border: '1px solid var(--border-subtle)' }}>
            <span style={{ fontSize: '0.72rem', color: 'var(--accent-primary)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              1.1.2 The Ideal Candidate Archetype (Hiring Manager North Star)
            </span>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-primary)', marginTop: '0.35rem', lineHeight: 1.5, fontStyle: 'italic' }}>
              &quot;{activeScenario.marketIntel.idealArchetype}&quot;
            </p>
          </div>

          {/* 1.1.1 Common Competency Matrix */}
          <div>
            <h3 style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>
              1.1.1 Common Competency Matrix
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.75rem' }}>
              <div style={{ padding: '0.75rem', backgroundColor: 'var(--bg-primary)', borderRadius: '8px', border: '1px solid var(--border-subtle)' }}>
                <strong style={{ fontSize: '0.78rem', color: 'var(--text-primary)' }}>Quantitative &amp; Hard Skills</strong>
                <ul style={{ margin: '0.4rem 0 0 1rem', padding: 0, fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                  {activeScenario.marketIntel.commonCompetencies.hardSkills.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              </div>
              <div style={{ padding: '0.75rem', backgroundColor: 'var(--bg-primary)', borderRadius: '8px', border: '1px solid var(--border-subtle)' }}>
                <strong style={{ fontSize: '0.78rem', color: 'var(--text-primary)' }}>Domain Methodologies</strong>
                <ul style={{ margin: '0.4rem 0 0 1rem', padding: 0, fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                  {activeScenario.marketIntel.commonCompetencies.domainMethodologies.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              </div>
              <div style={{ padding: '0.75rem', backgroundColor: 'var(--bg-primary)', borderRadius: '8px', border: '1px solid var(--border-subtle)' }}>
                <strong style={{ fontSize: '0.78rem', color: 'var(--text-primary)' }}>Executive &amp; Leadership Impact</strong>
                <ul style={{ margin: '0.4rem 0 0 1rem', padding: 0, fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                  {activeScenario.marketIntel.commonCompetencies.executiveImpact.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* 1.1.3 Boolean Search Keywords */}
          <div>
            <h3 style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>
              1.1.3 Recruiter Boolean Demand Baseline (10 Keywords)
            </h3>
            <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
              {activeScenario.marketIntel.marketDemandKeywords.map((kw, i) => (
                <span key={i} className="pill pill-info" style={{ fontSize: '0.75rem' }}>
                  {kw}
                </span>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid var(--border-subtle)', paddingTop: '0.75rem' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setCurrentStage('stage1_intake')}>
              ◀ Back to JDs
            </button>
            <button type="button" className="btn btn-primary" onClick={handleIngestBackground}>
              Proceed to Candidate Background Intake ➔
            </button>
          </div>
        </section>
      )}

      {/* Step 1.2, 1.3, 1.4: Background Intake, Factual Fork, and XYZ Sufficiency */}
      {currentStage === 'stage1_facts' && (
        <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div>
            <span className="pill pill-info">Step 1.2 &amp; 1.3 Ingestion</span>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--text-primary)', marginTop: '0.35rem' }}>
              Multi-Source Background Intake &amp; Factual Verification
            </h2>
          </div>

          {/* Ingestion Tabs */}
          <div>
            <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.35rem' }}>
              Choose Background Ingestion Source:
            </label>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button
                type="button"
                className={`btn ${backgroundType === 'cv' ? 'btn-primary' : 'btn-secondary'}`}
                style={{ fontSize: '0.8rem' }}
                onClick={() => setBackgroundType('cv')}
              >
                📄 CV / Resume Only
              </button>
              <button
                type="button"
                className={`btn ${backgroundType === 'linkedin' ? 'btn-primary' : 'btn-secondary'}`}
                style={{ fontSize: '0.8rem' }}
                onClick={() => setBackgroundType('linkedin')}
              >
                🌐 LinkedIn Export Only
              </button>
              <button
                type="button"
                className={`btn ${backgroundType === 'both' ? 'btn-primary' : 'btn-secondary'}`}
                style={{ fontSize: '0.8rem' }}
                onClick={() => setBackgroundType('both')}
              >
                ⚡ Both CV + LinkedIn (Recommended)
              </button>
            </div>
          </div>

          <textarea
            className="textarea-field"
            rows={7}
            value={rawCv}
            onChange={(e) => setRawCv(e.target.value)}
            placeholder="Paste your unedited CV or experience text here..."
          />

          {/* Step 1.4 Google XYZ Sufficiency Status */}
          <div style={{ padding: '0.85rem 1rem', backgroundColor: 'hsla(142, 71%, 45%, 0.1)', border: '1px solid hsla(142, 71%, 45%, 0.3)', borderRadius: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span style={{ fontSize: '1.1rem' }}>✅</span>
              <div>
                <strong style={{ fontSize: '0.85rem', color: 'var(--text-primary)' }}>
                  Step 1.4 Diagnostic: {activeScenario.xyzScoreExplanation}
                </strong>
              </div>
            </div>
          </div>

          {/* Step 1.3 Interactive Factual Verification Fork */}
          <div style={{ padding: '1rem', backgroundColor: 'var(--bg-tertiary)', borderRadius: '8px', border: '1px solid var(--border-subtle)' }}>
            <h4 style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-primary)', margin: 0 }}>
              Step 1.3 Factual Verification Gate
            </h4>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
              Choose whether to audit extracted career facts before proceeding:
            </p>
            <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.75rem' }}>
              <button
                type="button"
                className="btn btn-secondary"
                style={{ fontSize: '0.82rem' }}
                onClick={() => setShowFactDrawer((prev) => !prev)}
              >
                {showFactDrawer ? '▲ Hide Extracted Facts' : '🔍 Inspect Parsed Facts Drawer'}
              </button>
              <button
                type="button"
                className="btn btn-primary"
                style={{ fontSize: '0.82rem' }}
                onClick={handleProceedToArchetype}
              >
                ⚡ Trust &amp; Proceed to Archetype Selection ➔
              </button>
            </div>

            {/* Expandable Facts Drawer */}
            {showFactDrawer && (
              <div style={{ marginTop: '1rem', borderTop: '1px solid var(--border-subtle)', paddingTop: '0.75rem' }}>
                <table style={{ width: '100%', fontSize: '0.78rem', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ color: 'var(--text-muted)', borderBottom: '1px solid var(--border-subtle)', textAlign: 'left' }}>
                      <th style={{ padding: '0.35rem' }}>Category</th>
                      <th style={{ padding: '0.35rem' }}>Extracted Fact / Metric</th>
                      <th style={{ padding: '0.35rem' }}>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {activeScenario.parsedFacts.map((f, idx) => (
                      <tr key={idx} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                        <td style={{ padding: '0.4rem', color: 'var(--accent-primary)', fontWeight: 500 }}>{f.category}</td>
                        <td style={{ padding: '0.4rem', color: 'var(--text-primary)' }}>{f.item}</td>
                        <td style={{ padding: '0.4rem' }}>
                          <span className="pill pill-success" style={{ fontSize: '0.68rem' }}>
                            {f.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setCurrentStage('stage1_market_intel')}>
              ◀ Back to Market Intel
            </button>
          </div>
        </section>
      )}

      {/* Step 1.6: Strategic Archetype Selection Gate */}
      {currentStage === 'stage1_archetype' && (
        <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div>
            <span className="pill pill-info">Step 1.6 Strategic Positioning</span>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--text-primary)', marginTop: '0.35rem' }}>
              Select Strategic Positioning Archetype
            </h2>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
              Locks the high-impact narrative lens that will govern your SEO Blueprint, About section, and Headline.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1rem' }}>
            {activeScenario.archetypes.map((arch) => (
              <div
                key={arch.id}
                className="door-card"
                style={{
                  borderColor: selectedArchetypeId === arch.id ? 'var(--accent-primary)' : 'var(--border-subtle)',
                  backgroundColor: selectedArchetypeId === arch.id ? 'hsla(217, 91%, 60%, 0.05)' : 'var(--bg-primary)',
                }}
                onClick={() => setSelectedArchetypeId(arch.id)}
              >
                <div>
                  <span className="pill pill-info" style={{ fontSize: '0.68rem', marginBottom: '0.35rem' }}>
                    {arch.badge}
                  </span>
                  <h3 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-primary)', marginTop: '0.25rem' }}>
                    {arch.title}
                  </h3>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.4rem', lineHeight: 1.45 }}>
                    {arch.description}
                  </p>
                </div>
                <div style={{ marginTop: '0.75rem', fontSize: '0.72rem', color: 'var(--accent-primary)', fontWeight: 500 }}>
                  💡 {arch.recommendedFor}
                </div>
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid var(--border-subtle)', paddingTop: '0.75rem' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setCurrentStage('stage1_facts')}>
              ◀ Back to Facts
            </button>
            <button type="button" className="btn btn-primary" onClick={handleLockArchetypeAndProceedToSEO}>
              Lock Archetype &amp; Compile SEO Blueprint ➔
            </button>
          </div>
        </section>
      )}

      {/* =========================================================================
          STAGE 2: RECRUITER SEO BLUEPRINT & KEYWORD ARCHITECTURE
          ========================================================================= */}

      {currentStage === 'stage2_blueprint' && (
        <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div>
            <span className="pill pill-success">Stage 2 SEO Blueprint</span>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--text-primary)', marginTop: '0.35rem' }}>
              Recruiter SEO Blueprint &amp; Title Lineage
            </h2>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
              Zero synthetic vanity metrics. 100% grounded in your target JDs and verified career history.
            </p>
          </div>

          {/* Step 2.1: JD-Grounded Title Lineage */}
          <div>
            <h3 style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>
              Step 2.1: Select Primary Target Role Anchor Title
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {activeScenario.titleOptions.map((opt) => (
                <label
                  key={opt.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.75rem',
                    padding: '0.65rem 0.85rem',
                    backgroundColor: selectedTitleId === opt.id ? 'hsla(217, 91%, 60%, 0.08)' : 'var(--bg-primary)',
                    border: `1px solid ${selectedTitleId === opt.id ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                    borderRadius: '8px',
                    cursor: 'pointer',
                  }}
                >
                  <input
                    type="radio"
                    name="title-lineage"
                    checked={selectedTitleId === opt.id}
                    onChange={() => setSelectedTitleId(opt.id)}
                  />
                  <div>
                    <strong style={{ fontSize: '0.85rem', color: 'var(--text-primary)' }}>{opt.title}</strong>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Lineage: {opt.lineage}</div>
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* Step 2.2: 1-Click Binary Keyword Verification Cards */}
          <div>
            <h3 style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>
              Step 2.2: Candidate Supply Audit &amp; 1-Click Verification
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '0.75rem' }}>
              {activeScenario.keywords.map((kw) => (
                <div
                  key={kw.id}
                  style={{
                    padding: '0.75rem',
                    backgroundColor: 'var(--bg-primary)',
                    borderRadius: '8px',
                    border: '1px solid var(--border-subtle)',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <strong style={{ fontSize: '0.85rem', color: 'var(--text-primary)' }}>{kw.keyword}</strong>
                      <span
                        className={
                          kw.type === 'satisfied'
                            ? 'pill pill-success'
                            : kw.type === 'transferable'
                            ? 'pill pill-info'
                            : 'pill pill-danger'
                        }
                        style={{ fontSize: '0.68rem' }}
                      >
                        {kw.type}
                      </span>
                    </div>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.35rem' }}>
                      {kw.evidenceOrNote}
                    </p>
                  </div>

                  {kw.type === 'stretch' && (
                    <div style={{ marginTop: '0.5rem', display: 'flex', gap: '0.5rem' }}>
                      <button
                        type="button"
                        className={`btn ${binaryDecisions[kw.id] === true ? 'btn-primary' : 'btn-secondary'}`}
                        style={{ fontSize: '0.72rem', padding: '0.25rem 0.5rem', flex: 1 }}
                        onClick={() => setBinaryDecisions((prev) => ({ ...prev, [kw.id]: true }))}
                      >
                        ✓ Yes, add it
                      </button>
                      <button
                        type="button"
                        className={`btn ${binaryDecisions[kw.id] === false ? 'btn-danger' : 'btn-ghost'}`}
                        style={{ fontSize: '0.72rem', padding: '0.25rem 0.5rem', flex: 1 }}
                        onClick={() => setBinaryDecisions((prev) => ({ ...prev, [kw.id]: false }))}
                      >
                        ✕ Leave out
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid var(--border-subtle)', paddingTop: '0.75rem' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setCurrentStage('stage1_archetype')}>
              ◀ Back to Archetype
            </button>
            <button type="button" className="btn btn-primary" onClick={handleApproveSEOAndStartCopywriting}>
              Approve SEO Blueprint &amp; Begin Bottom-Up Copywriting ➔
            </button>
          </div>
        </section>
      )}

      {/* =========================================================================
          STAGE 3: BOTTOM-UP PRODUCTION REWRITES
          ========================================================================= */}

      {currentStage.startsWith('stage3') && (
        <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <span className="pill pill-info">Stage 3 Bottom-Up Synthesis</span>
                <h2 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--text-primary)', marginTop: '0.35rem' }}>
                  Production Copywriting Suite
                </h2>
              </div>

              {/* Sub-Stage Switcher */}
              <div style={{ display: 'flex', gap: '0.35rem' }}>
                <button
                  type="button"
                  className={`btn ${currentStage === 'stage3_experience' ? 'btn-primary' : 'btn-ghost'}`}
                  style={{ fontSize: '0.75rem', padding: '0.35rem 0.6rem' }}
                  onClick={() => setCurrentStage('stage3_experience')}
                >
                  1. Experience
                </button>
                <button
                  type="button"
                  className={`btn ${currentStage === 'stage3_skills' ? 'btn-primary' : 'btn-ghost'}`}
                  style={{ fontSize: '0.75rem', padding: '0.35rem 0.6rem' }}
                  onClick={() => setCurrentStage('stage3_skills')}
                >
                  2. Skills
                </button>
                <button
                  type="button"
                  className={`btn ${currentStage === 'stage3_about' ? 'btn-primary' : 'btn-ghost'}`}
                  style={{ fontSize: '0.75rem', padding: '0.35rem 0.6rem' }}
                  onClick={() => setCurrentStage('stage3_about')}
                >
                  3. About Gate
                </button>
                <button
                  type="button"
                  className={`btn ${currentStage === 'stage3_headlines' ? 'btn-primary' : 'btn-ghost'}`}
                  style={{ fontSize: '0.75rem', padding: '0.35rem 0.6rem' }}
                  onClick={() => setCurrentStage('stage3_headlines')}
                >
                  4. Headlines
                </button>
              </div>
            </div>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
              Executing bottom-up sequence: Work Experience &rarr; Education &amp; Skills &rarr; Executive About &rarr; Headlines.
            </p>
          </div>

          {/* Sub-Step 3.1: Work Experience Universal Accordion */}
          {currentStage === 'stage3_experience' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <UniversalAccordion
                items={accordionItems}
                onApproveRole={(roleId) => setApprovedRoles((prev) => ({ ...prev, [roleId]: true }))}
              />
              <div style={{ display: 'flex', justifyContent: 'flex-end', borderTop: '1px solid var(--border-subtle)', paddingTop: '0.75rem' }}>
                <button type="button" className="btn btn-primary" onClick={() => setCurrentStage('stage3_skills')}>
                  Approve Experience &amp; View Skills Bank ➔
                </button>
              </div>
            </div>
          )}

          {/* Sub-Step 3.4: Dynamic Organic Skills Bank */}
          {currentStage === 'stage3_skills' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ padding: '0.85rem', backgroundColor: 'var(--bg-tertiary)', borderRadius: '8px' }}>
                <strong style={{ fontSize: '0.85rem', color: 'var(--text-primary)' }}>
                  Top 5 Pinned Intro Widget Skills (Matching Blueprint):
                </strong>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '0.5rem' }}>
                  {activeScenario.skillsBank.top5Pinned.map((s, idx) => (
                    <span key={idx} className="pill pill-info" style={{ fontSize: '0.78rem' }}>
                      📌 {s}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <strong style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                  Tools &amp; Technologies (Harvested from Experience):
                </strong>
                <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginTop: '0.4rem' }}>
                  {activeScenario.skillsBank.toolsAndTech.map((t, idx) => (
                    <span key={idx} className="pill pill-neutral" style={{ fontSize: '0.75rem' }}>
                      {t}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <strong style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                  Domain &amp; Industry Knowledge:
                </strong>
                <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginTop: '0.4rem' }}>
                  {activeScenario.skillsBank.industryKnowledge.map((ik, idx) => (
                    <span key={idx} className="pill pill-neutral" style={{ fontSize: '0.75rem' }}>
                      {ik}
                    </span>
                  ))}
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid var(--border-subtle)', paddingTop: '0.75rem' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setCurrentStage('stage3_experience')}>
                  ◀ Back to Experience
                </button>
                <button type="button" className="btn btn-primary" onClick={() => setCurrentStage('stage3_about')}>
                  Proceed to Executive About Section Strategy Gate ➔
                </button>
              </div>
            </div>
          )}

          {/* Sub-Step 3.5: Executive About Section Strategy Gate & Synthesis */}
          {currentStage === 'stage3_about' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {/* Step 3.5.1 Strategy Gate Controls */}
              <div style={{ padding: '1rem', backgroundColor: 'var(--bg-tertiary)', borderRadius: '8px', border: '1px solid var(--border-subtle)' }}>
                <h4 style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-primary)', margin: 0 }}>
                  Step 3.5.1: About Section Personalization Gate
                </h4>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginTop: '0.75rem' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>
                      Narrative Angle:
                    </label>
                    <select
                      className="input-field"
                      style={{ fontSize: '0.82rem' }}
                      value={aboutNarrativeAngle}
                      onChange={(e) => setAboutNarrativeAngle(e.target.value)}
                    >
                      <option value="The Balanced Hybrid Translator">The Balanced Hybrid Translator</option>
                      <option value="The Industry Thesis / Market Contrarian">The Industry Thesis / Contrarian</option>
                      <option value="The First-Principles Builder / Quantitative Operator">The First-Principles Builder</option>
                      <option value="The Non-Linear Multidisciplinary Synthesizer">The Multidisciplinary Synthesizer</option>
                    </select>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>
                      Target Length Bracket:
                    </label>
                    <select
                      className="input-field"
                      style={{ fontSize: '0.82rem' }}
                      value={aboutLengthBracket}
                      onChange={(e) => setAboutLengthBracket(e.target.value)}
                    >
                      <option value="Concise (~1,200 chars)">Concise &amp; Bullet-Heavy (~1,200 chars)</option>
                      <option value="Balanced Executive (~1,600 chars)">Balanced Executive (~1,600 chars)</option>
                      <option value="Deep Storyteller (~2,000 chars)">Deep Storyteller (~2,000 chars)</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Synthesized About Textarea */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                  <label style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                    Synthesized Executive About (300-Char Mobile Fold Protected):
                  </label>
                  <CharacterCounter text={aboutText} type="about_hook" />
                </div>
                <textarea
                  className="textarea-field"
                  rows={8}
                  value={aboutText}
                  onChange={(e) => setAboutText(e.target.value)}
                />
                <div style={{ marginTop: '0.5rem' }}>
                  <InteractiveLinterBadge
                    text={aboutText}
                    onApplyFix={(orig, repl) => {
                      setAboutText((prev) => prev.replace(new RegExp(`\\b${orig}\\b`, 'i'), repl));
                    }}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid var(--border-subtle)', paddingTop: '0.75rem' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setCurrentStage('stage3_skills')}>
                  ◀ Back to Skills
                </button>
                <button type="button" className="btn btn-primary" onClick={() => setCurrentStage('stage3_headlines')}>
                  Proceed to Search Headlines ➔
                </button>
              </div>
            </div>
          )}

          {/* Sub-Step 3.6: Search Headlines */}
          {currentStage === 'stage3_headlines' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div>
                <h3 style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>
                  Step 3.6: Search-Calibrated Headlines (Under 220 Chars)
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {activeScenario.headlines.map((hl) => (
                    <label
                      key={hl.id}
                      style={{
                        padding: '0.85rem',
                        backgroundColor: selectedHeadline === hl.text ? 'hsla(217, 91%, 60%, 0.08)' : 'var(--bg-primary)',
                        border: `1px solid ${selectedHeadline === hl.text ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                        borderRadius: '8px',
                        cursor: 'pointer',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '0.35rem',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <input
                            type="radio"
                            name="headline-select"
                            checked={selectedHeadline === hl.text}
                            onChange={() => setSelectedHeadline(hl.text)}
                          />
                          <span style={{ fontSize: '0.75rem', color: 'var(--accent-primary)', fontWeight: 600 }}>
                            {hl.focus}
                          </span>
                        </div>
                        <CharacterCounter text={hl.text} type="headline" />
                      </div>
                      <p style={{ fontSize: '0.85rem', color: 'var(--text-primary)', margin: '0.25rem 0 0 1.5rem', fontWeight: 500 }}>
                        {hl.text}
                      </p>
                    </label>
                  ))}
                </div>
              </div>


              <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid var(--border-subtle)', paddingTop: '0.75rem' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setCurrentStage('stage3_about')}>
                  ◀ Back to About
                </button>
                <button type="button" className="btn btn-primary" onClick={() => setCurrentStage('stage4_export')}>
                  Proceed to Final Preview &amp; Export ➔
                </button>
              </div>
            </div>
          )}
        </section>
      )}

      {/* =========================================================================
          STAGE 4: PREVIEW & 1-CLICK CLIPBOARD EXPORT SUITE
          ========================================================================= */}

      {currentStage === 'stage4_export' && (
        <section style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* Quality Audit Bar */}
          <div style={{ padding: '0.85rem 1.25rem', backgroundColor: 'hsla(142, 71%, 45%, 0.1)', border: '1px solid hsla(142, 71%, 45%, 0.3)', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span>🛡️</span>
              <strong style={{ fontSize: '0.85rem', color: 'var(--text-primary)' }}>
                Stage 4 Quality Audit Passed: 0 Banned AI Tells • 0 Character Cutoffs • 100% Defensible
              </strong>
            </div>
            <span className="pill pill-success">Wikipedia Standard Certified</span>
          </div>

          {/* High-Fidelity LinkedIn Profile Preview */}
          <div>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>
              Step 4.2: High-Fidelity LinkedIn Profile Preview
            </h2>
            <LinkedInProfilePreview
              fullName={activeScenario.candidateName}
              headline={selectedHeadline}
              location="Amsterdam, Netherlands"
              aboutText={aboutText}
              top5Skills={activeScenario.skillsBank.top5Pinned}
              roles={experienceRoles.map((r) => ({
                id: r.id,
                roleTitle: r.roleTitle,
                companyName: r.companyName,
                tenure: r.tenure,
                bullets: r.bullets.map((b) => b.text),
                isHonestOmission: r.isZeroBlueprint,
              }))}
              education={activeScenario.credentials}
            />
          </div>

          {/* 1-Click Formatted Copy Drawers */}
          <div>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>
              1-Click Formatted Copy Drawers
            </h2>
            <ClipboardDrawers items={clipboardItems} />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setCurrentStage('stage3_headlines')}>
              ◀ Back to Stage 3 Rewrites
            </button>
          </div>
        </section>
      )}

      {/* 2-Door Landing Gate Modal */}
      <LandingGateModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onStartDemo={() => {
          setAccessMode('demo');
          handleLoadScenario('salute');
        }}
        onOpenSecurityPage={() => setIsModalOpen(false)}
      />
    </div>
  );
}

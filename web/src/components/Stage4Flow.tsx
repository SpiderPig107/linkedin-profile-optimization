import React, { useState } from 'react';
import type {
  Stage4Payload,
  Stage3StepKey,
} from '../types/profileProduction';

export interface Stage4FlowProps {
  payload: Stage4Payload;
  isDevFixture?: boolean;
  onBackToStage3: (targetStep?: Stage3StepKey) => void;
  onBackToBlueprint: () => void;
  onRestartDemo: () => void;
  onExitDemo: () => void;
}

export const Stage4Flow: React.FC<Stage4FlowProps> = ({
  payload,
  isDevFixture = false,
  onBackToStage3,
  onBackToBlueprint,
  onRestartDemo,
  onExitDemo,
}) => {
  const {
    scenarioId: _scenarioId,
    anchorTitle,
    headline,
    aboutDraft,
    experienceRoles,
    educationEntries,
    certificationEntries,
    projects,
    skillCategories,
    pinnedSkills,
    approvals,
  } = payload;

  // Ephemeral copied field indicator ('copiedKey')
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Fallback modal state when navigator.clipboard.writeText is blocked/unavailable
  const [fallbackModalOpen, setFallbackModalOpen] = useState<boolean>(false);
  const [fallbackText, setFallbackText] = useState<string>('');
  const [fallbackFieldTitle, setFallbackFieldTitle] = useState<string>('');

  // Total included skills count
  const allIncludedSkills = skillCategories.flatMap((cat) =>
    cat.skills.filter((s) => s.isIncluded)
  );
  const totalIncludedSkillsCount = allIncludedSkills.length;

  // Handle clipboard copy with error handling and fallback
  const handleCopyField = async (key: string, text: string, fieldTitle: string) => {
    try {
      if (!navigator.clipboard || typeof navigator.clipboard.writeText !== 'function') {
        throw new Error('Clipboard API unavailable in this browser context');
      }
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey((curr) => (curr === key ? null : curr)), 2000);
    } catch {
      // Accessible manual selection fallback
      setFallbackFieldTitle(fieldTitle);
      setFallbackText(text);
      setFallbackModalOpen(true);
    }
  };

  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto', paddingBottom: '3rem' }}>
      {/* Persistent Stepper Bar */}
      <nav
        aria-label="Stage 4 Profile Review Stepper"
        style={{
          marginBottom: '1.5rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          borderBottom: '1px solid #e2e8f0',
          paddingBottom: '0.75rem',
          flexWrap: 'wrap',
          gap: '0.75rem',
        }}
      >
        <div style={{ display: 'flex', gap: '1.5rem', fontSize: '0.85rem', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={onBackToBlueprint}
            style={{
              background: 'none',
              border: 'none',
              color: '#64748b',
              cursor: 'pointer',
              padding: 0,
              fontSize: '0.85rem',
            }}
          >
            ✓ Plan your positioning (Stage 2)
          </button>
          <button
            type="button"
            onClick={() => onBackToStage3('step3_headline')}
            style={{
              background: 'none',
              border: 'none',
              color: '#64748b',
              cursor: 'pointer',
              padding: 0,
              fontSize: '0.85rem',
            }}
          >
            ✓ Build your profile (Stage 3)
          </button>
          <span
            style={{
              fontWeight: 600,
              color: '#2563eb',
              borderBottom: '2px solid #2563eb',
              paddingBottom: '0.75rem',
              marginBottom: '-0.75rem',
            }}
          >
            Review &amp; copy (Stage 4)
          </span>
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

      {/* Development Fixture Warning Banner */}
      {isDevFixture && (
        <div
          data-testid="dev-fixture-banner"
          style={{
            padding: '0.65rem 1rem',
            backgroundColor: '#fffbeb',
            border: '1px solid #fcd34d',
            borderRadius: '6px',
            color: '#92400e',
            fontSize: '0.82rem',
            fontWeight: 600,
            marginBottom: '1rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
          }}
        >
          <span>🔧</span>
          <span>Development Test Fixture: Preapproved state loaded for development testing only. Unavailable in production.</span>
        </div>
      )}

      {/* Header */}
      <header style={{ marginBottom: '1.25rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem', flexWrap: 'wrap', gap: '0.5rem' }}>
          <h1 style={{ fontSize: '1.65rem', fontWeight: 700, margin: 0, color: '#0f172a' }}>
            Final profile review &amp; copy
          </h1>
          <span
            style={{
              fontSize: '0.75rem',
              backgroundColor: Object.values(approvals).every(Boolean) ? '#f0fdf4' : '#fffbeb',
              color: Object.values(approvals).every(Boolean) ? '#166534' : '#92400e',
              padding: '0.25rem 0.65rem',
              borderRadius: '12px',
              fontWeight: 600,
            }}
          >
            {Object.values(approvals).every(Boolean) ? 'Profile Assembly Complete ✓' : 'Reviews Pending Approval ⚠️'}
          </span>
        </div>
        <p style={{ fontSize: '0.92rem', color: '#475569', margin: '0 0 0.5rem 0' }}>
          Review your assembled profile, audit platform constraints, and copy fields for manual entry into LinkedIn.
        </p>
      </header>

      {/* Compact Audit & Health Summary Card */}
      <div
        style={{
          border: '1px solid #e2e8f0',
          borderRadius: '8px',
          backgroundColor: '#f8fafc',
          padding: '1rem 1.25rem',
          marginBottom: '1.5rem',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '1rem',
        }}
      >
        <div>
          <span style={{ fontSize: '0.7rem', textTransform: 'uppercase', color: '#64748b', fontWeight: 600, display: 'block' }}>
            Target Title &amp; Lineage
          </span>
          <strong style={{ fontSize: '0.9rem', color: '#0f172a' }}>{anchorTitle}</strong>
          <span style={{ fontSize: '0.72rem', color: '#166534', display: 'block' }}>✓ Anchored in Stage 2</span>
        </div>
        <div>
          <span style={{ fontSize: '0.7rem', textTransform: 'uppercase', color: '#64748b', fontWeight: 600, display: 'block' }}>
            Headline Length
          </span>
          <strong style={{ fontSize: '0.9rem', color: headline.charCount <= 220 ? '#0f172a' : '#dc2626' }}>
            {headline.charCount} / 220 chars
          </strong>
          <span style={{ fontSize: '0.72rem', color: headline.charCount <= 220 ? '#166534' : '#dc2626', display: 'block' }}>
            {headline.charCount <= 220 ? '✓ Within platform limit' : '⚠️ Over platform limit'}
          </span>
        </div>
        <div>
          <span style={{ fontSize: '0.7rem', textTransform: 'uppercase', color: '#64748b', fontWeight: 600, display: 'block' }}>
            About Summary
          </span>
          <strong style={{ fontSize: '0.9rem', color: aboutDraft.charCount <= 2600 ? '#0f172a' : '#dc2626' }}>
            {aboutDraft.charCount} / 2,600 chars
          </strong>
          <span style={{ fontSize: '0.72rem', color: '#64748b', display: 'block' }}>
            Bracket: {aboutDraft.lengthBracket} (approx fold ~300 chars)
          </span>
        </div>
        <div>
          <span style={{ fontSize: '0.7rem', textTransform: 'uppercase', color: '#64748b', fontWeight: 600, display: 'block' }}>
            Skills &amp; Pins
          </span>
          <strong style={{ fontSize: '0.9rem', color: '#0f172a' }}>
            {totalIncludedSkillsCount} skills · {pinnedSkills.length} pinned
          </strong>
          <span style={{ fontSize: '0.72rem', color: '#166534', display: 'block' }}>✓ Within 100 max limit</span>
        </div>
      </div>

      {/* Manual Application & Session Disclaimer Card */}
      <details className="disclosure-details" style={{ marginBottom: '1.5rem' }}>
        <summary>Manual entry &amp; volatile session notice ▾</summary>
        <div className="disclosure-details-content">
          <strong>Manual Entry Required:</strong> Profile updates require manual entry into LinkedIn. We do not connect to your LinkedIn account or publish automatically. This session resides entirely in volatile browser memory and resets immediately upon closing or reloading.
        </div>
      </details>

      {/* ========================================================================= */}
      {/* SECTION 1: HEADLINE                                                       */}
      {/* ========================================================================= */}
      <section
        aria-label="Headline Section"
        style={{
          border: '1px solid #cbd5e1',
          borderRadius: '8px',
          backgroundColor: '#ffffff',
          padding: '1.25rem',
          marginBottom: '1.5rem',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem', flexWrap: 'wrap', gap: '0.5rem' }}>
          <div>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 700, margin: '0 0 0.2rem 0', color: '#0f172a' }}>
              1. Headline
            </h2>
            <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
              LinkedIn headline field · Max 220 characters
            </span>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => onBackToStage3('step3_headline')}
              style={{ fontSize: '0.75rem', padding: '0.25rem 0.6rem' }}
            >
              Edit headline ✎
            </button>
            <button
              type="button"
              className="btn btn-primary"
              disabled={!approvals.headlineApproved}
              onClick={() => handleCopyField('headline', headline.headlineText, 'Headline')}
              style={{ fontSize: '0.75rem', padding: '0.25rem 0.6rem' }}
            >
              {copiedKey === 'headline' ? 'Copied ✓' : 'Copy headline'}
            </button>
          </div>
        </div>

        {!approvals.headlineApproved && (
          <div style={{ padding: '0.5rem 0.75rem', backgroundColor: '#fffbeb', border: '1px solid #fde68a', borderRadius: '4px', fontSize: '0.75rem', color: '#92400e', marginBottom: '0.75rem' }}>
            ⚠️ Headline is unapproved. Return to Step 3.7 to approve before copying.
          </div>
        )}

        <div
          style={{
            backgroundColor: '#f8fafc',
            border: '1px solid #e2e8f0',
            borderRadius: '6px',
            padding: '0.85rem 1rem',
            fontSize: '0.92rem',
            color: '#0f172a',
            fontWeight: 500,
            lineHeight: 1.45,
          }}
        >
          {headline.headlineText}
        </div>
        <div style={{ marginTop: '0.4rem', fontSize: '0.72rem', color: '#64748b', textAlign: 'right' }}>
          {headline.charCount} / 220 characters
        </div>
      </section>

      {/* ========================================================================= */}
      {/* SECTION 2: ABOUT SUMMARY                                                  */}
      {/* ========================================================================= */}
      <section
        aria-label="About Summary Section"
        style={{
          border: '1px solid #cbd5e1',
          borderRadius: '8px',
          backgroundColor: '#ffffff',
          padding: '1.25rem',
          marginBottom: '1.5rem',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem', flexWrap: 'wrap', gap: '0.5rem' }}>
          <div>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 700, margin: '0 0 0.2rem 0', color: '#0f172a' }}>
              2. About Summary
            </h2>
            <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
              Full approved narrative · LinkedIn About section (Max 2,600 characters)
            </span>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => onBackToStage3('step3_about_review')}
              style={{ fontSize: '0.75rem', padding: '0.25rem 0.6rem' }}
            >
              Edit About ✎
            </button>
            <button
              type="button"
              className="btn btn-primary"
              disabled={!approvals.aboutApproved}
              onClick={() => handleCopyField('about', aboutDraft.draftText, 'About Summary')}
              style={{ fontSize: '0.75rem', padding: '0.25rem 0.6rem' }}
            >
              {copiedKey === 'about' ? 'Copied ✓' : 'Copy About summary'}
            </button>
          </div>
        </div>

        {!approvals.aboutApproved && (
          <div style={{ padding: '0.5rem 0.75rem', backgroundColor: '#fffbeb', border: '1px solid #fde68a', borderRadius: '4px', fontSize: '0.75rem', color: '#92400e', marginBottom: '0.75rem' }}>
            ⚠️ About draft is unapproved or outdated. Return to Step 3.6.2 to approve before copying.
          </div>
        )}

        {/* Approximate Fold Guidance Notice */}
        <div style={{ fontSize: '0.75rem', color: '#64748b', marginBottom: '0.5rem' }}>
          📍 <em>Opening ~300 characters visible before desktop 'see more' fold (appearance varies by device and viewport).</em>
        </div>

        <div
          style={{
            backgroundColor: '#f8fafc',
            border: '1px solid #e2e8f0',
            borderRadius: '6px',
            padding: '1rem',
            fontSize: '0.88rem',
            color: '#1e293b',
            lineHeight: 1.6,
            whiteSpace: 'pre-wrap',
          }}
        >
          {aboutDraft.draftText}
        </div>
        <div style={{ marginTop: '0.4rem', fontSize: '0.72rem', color: '#64748b', textAlign: 'right' }}>
          {aboutDraft.charCount} / 2,600 characters · Angle: {aboutDraft.angle.replace('_', ' ')}
        </div>
      </section>

      {/* ========================================================================= */}
      {/* SECTION 3: EXPERIENCE ROLES                                               */}
      {/* ========================================================================= */}
      <section
        aria-label="Experience Roles Section"
        style={{
          border: '1px solid #cbd5e1',
          borderRadius: '8px',
          backgroundColor: '#ffffff',
          padding: '1.25rem',
          marginBottom: '1.5rem',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem', flexWrap: 'wrap', gap: '0.5rem' }}>
          <div>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 700, margin: '0 0 0.2rem 0', color: '#0f172a' }}>
              3. Experience
            </h2>
            <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
              Role-specific bullets with keyword allocation and atomic skills
            </span>
          </div>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => onBackToStage3('step3_experience')}
            style={{ fontSize: '0.75rem', padding: '0.25rem 0.6rem' }}
          >
            Edit experience ✎
          </button>
        </div>

        {!approvals.experienceApproved && (
          <div style={{ padding: '0.5rem 0.75rem', backgroundColor: '#fffbeb', border: '1px solid #fde68a', borderRadius: '4px', fontSize: '0.75rem', color: '#92400e', marginBottom: '0.75rem' }}>
            ⚠️ Experience is unapproved. Return to Step 3.1 to approve each role before copying.
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {experienceRoles.map((role) => {
            const bulletsText = role.bullets.map((b) => `• ${b.draftText}`).join('\n\n');
            const skillsText = role.atomicSkillTags.slice(0, 5).join(', ');

            return (
              <div
                key={role.roleId}
                style={{
                  border: '1px solid #e2e8f0',
                  borderRadius: '6px',
                  padding: '1rem',
                  backgroundColor: '#f8fafc',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem', flexWrap: 'wrap', gap: '0.4rem' }}>
                  <div>
                    <h3 style={{ fontSize: '0.98rem', fontWeight: 700, margin: '0 0 0.15rem 0', color: '#0f172a' }}>
                      {role.title} · {role.company}
                    </h3>
                    <span style={{ fontSize: '0.78rem', color: '#64748b' }}>{role.tenure}</span>
                  </div>
                  <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      disabled={!approvals.experienceApproved || !role.isApproved}
                      onClick={() => handleCopyField(`exp_title_${role.roleId}`, role.title, 'Job Title')}
                      style={{ fontSize: '0.72rem', padding: '0.2rem 0.5rem' }}
                    >
                      {copiedKey === `exp_title_${role.roleId}` ? 'Copied ✓' : 'Copy title'}
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      disabled={!approvals.experienceApproved || !role.isApproved}
                      onClick={() => handleCopyField(`exp_company_${role.roleId}`, role.company, 'Company Name')}
                      style={{ fontSize: '0.72rem', padding: '0.2rem 0.5rem' }}
                    >
                      {copiedKey === `exp_company_${role.roleId}` ? 'Copied ✓' : 'Copy company'}
                    </button>
                    <button
                      type="button"
                      className="btn btn-primary"
                      disabled={!approvals.experienceApproved || !role.isApproved}
                      onClick={() => handleCopyField(`exp_bullets_${role.roleId}`, bulletsText, 'Experience Bullets')}
                      style={{ fontSize: '0.72rem', padding: '0.2rem 0.5rem' }}
                    >
                      {copiedKey === `exp_bullets_${role.roleId}` ? 'Copied ✓' : 'Copy bullets'}
                    </button>
                  </div>
                </div>

                <div
                  style={{
                    backgroundColor: '#ffffff',
                    border: '1px solid #e2e8f0',
                    borderRadius: '4px',
                    padding: '0.75rem',
                    fontSize: '0.85rem',
                    color: '#334155',
                    lineHeight: 1.5,
                    whiteSpace: 'pre-wrap',
                    marginBottom: '0.5rem',
                  }}
                >
                  {bulletsText}
                </div>

                {role.atomicSkillTags.length > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.4rem' }}>
                    <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
                      <strong>Associated skills:</strong> {skillsText}
                    </span>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      disabled={!approvals.experienceApproved || !role.isApproved}
                      onClick={() => handleCopyField(`exp_skills_${role.roleId}`, skillsText, 'Role Skills')}
                      style={{ fontSize: '0.7rem', padding: '0.15rem 0.45rem' }}
                    >
                      {copiedKey === `exp_skills_${role.roleId}` ? 'Copied ✓' : 'Copy skills'}
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* ========================================================================= */}
      {/* SECTION 4: EDUCATION                                                      */}
      {/* ========================================================================= */}
      <section
        aria-label="Education Section"
        style={{
          border: '1px solid #cbd5e1',
          borderRadius: '8px',
          backgroundColor: '#ffffff',
          padding: '1.25rem',
          marginBottom: '1.5rem',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem', flexWrap: 'wrap', gap: '0.5rem' }}>
          <div>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 700, margin: '0 0 0.2rem 0', color: '#0f172a' }}>
              4. Education
            </h2>
            <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
              University degrees and formal academic programs
            </span>
          </div>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => onBackToStage3('step3_education')}
            style={{ fontSize: '0.75rem', padding: '0.25rem 0.6rem' }}
          >
            Edit education ✎
          </button>
        </div>

        {!approvals.educationApproved && educationEntries.length > 0 && (
          <div style={{ padding: '0.5rem 0.75rem', backgroundColor: '#fffbeb', border: '1px solid #fde68a', borderRadius: '4px', fontSize: '0.75rem', color: '#92400e', marginBottom: '0.75rem' }}>
            ⚠️ Education is unapproved. Return to Step 3.2 to approve before copying.
          </div>
        )}

        {educationEntries.length === 0 ? (
          <div style={{ padding: '1rem', backgroundColor: '#f8fafc', borderRadius: '6px', textAlign: 'center', color: '#64748b', fontSize: '0.85rem' }}>
            🎓 Omitted from profile (truthful empty state: no education records in sample).
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {educationEntries.map((edu) => {
              const fullEduRef = `${edu.name}\n${edu.institution}\n${edu.fieldOfStudy ? `Field: ${edu.fieldOfStudy}\n` : ''}${edu.dateRange}`;
              const skillsText = edu.atomicSkillTags.slice(0, 5).join(', ');

              return (
                <div
                  key={edu.id}
                  style={{
                    border: '1px solid #e2e8f0',
                    borderRadius: '6px',
                    padding: '1rem',
                    backgroundColor: '#f8fafc',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem', flexWrap: 'wrap', gap: '0.4rem' }}>
                    <div>
                      <h3 style={{ fontSize: '0.98rem', fontWeight: 700, margin: '0 0 0.15rem 0', color: '#0f172a' }}>
                        {edu.name}
                      </h3>
                      <span style={{ fontSize: '0.78rem', color: '#64748b' }}>
                        {edu.institution} · {edu.dateRange}
                      </span>
                    </div>
                    <button
                      type="button"
                      className="btn btn-primary"
                      disabled={!approvals.educationApproved || !edu.isApproved}
                      onClick={() => handleCopyField(`edu_ref_${edu.id}`, fullEduRef, 'Education Reference')}
                      style={{ fontSize: '0.72rem', padding: '0.2rem 0.5rem' }}
                    >
                      {copiedKey === `edu_ref_${edu.id}` ? 'Copied ✓' : 'Copy full education reference'}
                    </button>
                  </div>

                  {/* Individual Destination Field Copy Buttons matching LinkedIn Education modal */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.5rem', marginBottom: '0.5rem', fontSize: '0.8rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.35rem 0.5rem', backgroundColor: '#ffffff', borderRadius: '4px', border: '1px solid #e2e8f0' }}>
                      <span><strong>School:</strong> {edu.institution}</span>
                      <button
                        type="button"
                        className="btn btn-secondary"
                        disabled={!approvals.educationApproved || !edu.isApproved}
                        onClick={() => handleCopyField(`edu_school_${edu.id}`, edu.institution, 'School')}
                        style={{ fontSize: '0.7rem', padding: '0.15rem 0.4rem' }}
                      >
                        {copiedKey === `edu_school_${edu.id}` ? '✓' : 'Copy'}
                      </button>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.35rem 0.5rem', backgroundColor: '#ffffff', borderRadius: '4px', border: '1px solid #e2e8f0' }}>
                      <span><strong>Degree:</strong> {edu.name}</span>
                      <button
                        type="button"
                        className="btn btn-secondary"
                        disabled={!approvals.educationApproved || !edu.isApproved}
                        onClick={() => handleCopyField(`edu_degree_${edu.id}`, edu.name, 'Degree')}
                        style={{ fontSize: '0.7rem', padding: '0.15rem 0.4rem' }}
                      >
                        {copiedKey === `edu_degree_${edu.id}` ? '✓' : 'Copy'}
                      </button>
                    </div>
                    {edu.fieldOfStudy && (
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.35rem 0.5rem', backgroundColor: '#ffffff', borderRadius: '4px', border: '1px solid #e2e8f0' }}>
                        <span><strong>Field:</strong> {edu.fieldOfStudy}</span>
                        <button
                          type="button"
                          className="btn btn-secondary"
                          disabled={!approvals.educationApproved || !edu.isApproved}
                          onClick={() => handleCopyField(`edu_field_${edu.id}`, edu.fieldOfStudy!, 'Field of Study')}
                          style={{ fontSize: '0.7rem', padding: '0.15rem 0.4rem' }}
                        >
                          {copiedKey === `edu_field_${edu.id}` ? '✓' : 'Copy'}
                        </button>
                      </div>
                    )}
                  </div>

                  {edu.atomicSkillTags.length > 0 && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.4rem' }}>
                      <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
                        <strong>Associated skills:</strong> {skillsText}
                      </span>
                      <button
                        type="button"
                        className="btn btn-secondary"
                        disabled={!approvals.educationApproved || !edu.isApproved}
                        onClick={() => handleCopyField(`edu_skills_${edu.id}`, skillsText, 'Education Skills')}
                        style={{ fontSize: '0.7rem', padding: '0.15rem 0.45rem' }}
                      >
                        {copiedKey === `edu_skills_${edu.id}` ? 'Copied ✓' : 'Copy skills'}
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* ========================================================================= */}
      {/* SECTION 5: CERTIFICATIONS & LICENSES                                      */}
      {/* ========================================================================= */}
      <section
        aria-label="Certifications & Licenses Section"
        style={{
          border: '1px solid #cbd5e1',
          borderRadius: '8px',
          backgroundColor: '#ffffff',
          padding: '1.25rem',
          marginBottom: '1.5rem',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem', flexWrap: 'wrap', gap: '0.5rem' }}>
          <div>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 700, margin: '0 0 0.2rem 0', color: '#0f172a' }}>
              5. Certifications &amp; Licenses
            </h2>
            <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
              Accredited credentials and continuing education (individual fields matching LinkedIn)
            </span>
          </div>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => onBackToStage3('step3_certifications')}
            style={{ fontSize: '0.75rem', padding: '0.25rem 0.6rem' }}
          >
            Edit certifications ✎
          </button>
        </div>

        {!approvals.certificationsApproved && certificationEntries.length > 0 && (
          <div style={{ padding: '0.5rem 0.75rem', backgroundColor: '#fffbeb', border: '1px solid #fde68a', borderRadius: '4px', fontSize: '0.75rem', color: '#92400e', marginBottom: '0.75rem' }}>
            ⚠️ Certifications are unapproved. Return to Step 3.3 to approve before copying.
          </div>
        )}

        {certificationEntries.length === 0 ? (
          <div style={{ padding: '1rem', backgroundColor: '#f8fafc', borderRadius: '6px', textAlign: 'center', color: '#64748b', fontSize: '0.85rem' }}>
            📜 Omitted from profile (truthful empty state: no certifications in sample).
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {certificationEntries.map((cred) => {
              const skillsText = cred.atomicSkillTags.slice(0, 5).join(', ');
              const fullCredRef = `${cred.name}\nIssuing Org: ${cred.institution}\nDate: ${cred.dateRange}${cred.credentialId ? `\nCredential ID: ${cred.credentialId}` : ''}${cred.verificationUrl ? `\nURL: ${cred.verificationUrl}` : ''}`;

              return (
                <div
                  key={cred.id}
                  style={{
                    border: '1px solid #e2e8f0',
                    borderRadius: '6px',
                    padding: '1rem',
                    backgroundColor: '#f8fafc',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem', flexWrap: 'wrap', gap: '0.4rem' }}>
                    <div>
                      <h3 style={{ fontSize: '0.98rem', fontWeight: 700, margin: '0 0 0.15rem 0', color: '#0f172a' }}>
                        {cred.name}
                      </h3>
                      <span style={{ fontSize: '0.78rem', color: '#64748b' }}>
                        {cred.institution} · {cred.dateRange}
                      </span>
                    </div>
                    <button
                      type="button"
                      className="btn btn-primary"
                      disabled={!approvals.certificationsApproved || !cred.isApproved}
                      onClick={() => handleCopyField(`cred_ref_${cred.id}`, fullCredRef, 'Credential Reference')}
                      style={{ fontSize: '0.72rem', padding: '0.2rem 0.5rem' }}
                    >
                      {copiedKey === `cred_ref_${cred.id}` ? 'Copied ✓' : 'Copy full credential reference'}
                    </button>
                  </div>

                  {/* Individual Destination Field Copy Buttons matching LinkedIn Certification modal */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.5rem', marginBottom: '0.5rem', fontSize: '0.8rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.35rem 0.5rem', backgroundColor: '#ffffff', borderRadius: '4px', border: '1px solid #e2e8f0' }}>
                      <span><strong>Name:</strong> {cred.name}</span>
                      <button
                        type="button"
                        className="btn btn-secondary"
                        disabled={!approvals.certificationsApproved || !cred.isApproved}
                        onClick={() => handleCopyField(`cred_name_${cred.id}`, cred.name, 'Credential Name')}
                        style={{ fontSize: '0.7rem', padding: '0.15rem 0.4rem' }}
                      >
                        {copiedKey === `cred_name_${cred.id}` ? '✓' : 'Copy'}
                      </button>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.35rem 0.5rem', backgroundColor: '#ffffff', borderRadius: '4px', border: '1px solid #e2e8f0' }}>
                      <span><strong>Issuing Org:</strong> {cred.institution}</span>
                      <button
                        type="button"
                        className="btn btn-secondary"
                        disabled={!approvals.certificationsApproved || !cred.isApproved}
                        onClick={() => handleCopyField(`cred_org_${cred.id}`, cred.institution, 'Issuing Organization')}
                        style={{ fontSize: '0.7rem', padding: '0.15rem 0.4rem' }}
                      >
                        {copiedKey === `cred_org_${cred.id}` ? '✓' : 'Copy'}
                      </button>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.35rem 0.5rem', backgroundColor: '#ffffff', borderRadius: '4px', border: '1px solid #e2e8f0' }}>
                      <span><strong>Date:</strong> {cred.dateRange}</span>
                      <button
                        type="button"
                        className="btn btn-secondary"
                        disabled={!approvals.certificationsApproved || !cred.isApproved}
                        onClick={() => handleCopyField(`cred_date_${cred.id}`, cred.dateRange, 'Issue Date')}
                        style={{ fontSize: '0.7rem', padding: '0.15rem 0.4rem' }}
                      >
                        {copiedKey === `cred_date_${cred.id}` ? '✓' : 'Copy'}
                      </button>
                    </div>
                    {cred.credentialId && (
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.35rem 0.5rem', backgroundColor: '#ffffff', borderRadius: '4px', border: '1px solid #e2e8f0' }}>
                        <span><strong>Credential ID:</strong> {cred.credentialId}</span>
                        <button
                          type="button"
                          className="btn btn-secondary"
                          disabled={!approvals.certificationsApproved || !cred.isApproved}
                          onClick={() => handleCopyField(`cred_id_${cred.id}`, cred.credentialId!, 'Credential ID')}
                          style={{ fontSize: '0.7rem', padding: '0.15rem 0.4rem' }}
                        >
                          {copiedKey === `cred_id_${cred.id}` ? '✓' : 'Copy'}
                        </button>
                      </div>
                    )}
                    {cred.verificationUrl && (
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.35rem 0.5rem', backgroundColor: '#ffffff', borderRadius: '4px', border: '1px solid #e2e8f0' }}>
                        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '160px' }}>
                          <strong>URL:</strong> {cred.verificationUrl}
                        </span>
                        <button
                          type="button"
                          className="btn btn-secondary"
                          disabled={!approvals.certificationsApproved || !cred.isApproved}
                          onClick={() => handleCopyField(`cred_url_${cred.id}`, cred.verificationUrl!, 'Credential URL')}
                          style={{ fontSize: '0.7rem', padding: '0.15rem 0.4rem' }}
                        >
                          {copiedKey === `cred_url_${cred.id}` ? '✓' : 'Copy'}
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Sample Disclosures (Amendment 3) */}
                  <div style={{ fontSize: '0.72rem', color: '#64748b', marginBottom: '0.5rem' }}>
                    ℹ <em>Fictional demonstration credential. Program URL is informational; individual verification is not implied.</em>
                  </div>

                  {/* Associated Skills (Up to 5 without forced quota) */}
                  {cred.atomicSkillTags.length > 0 && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.4rem' }}>
                      <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
                        <strong>Associated skills (no quota):</strong> {skillsText}
                      </span>
                      <button
                        type="button"
                        className="btn btn-secondary"
                        disabled={!approvals.certificationsApproved || !cred.isApproved}
                        onClick={() => handleCopyField(`cred_skills_${cred.id}`, skillsText, 'Credential Skills')}
                        style={{ fontSize: '0.7rem', padding: '0.15rem 0.45rem' }}
                      >
                        {copiedKey === `cred_skills_${cred.id}` ? 'Copied ✓' : 'Copy skills'}
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* ========================================================================= */}
      {/* SECTION 6: STANDALONE PROJECTS                                            */}
      {/* ========================================================================= */}
      <section
        aria-label="Standalone Projects Section"
        style={{
          border: '1px solid #cbd5e1',
          borderRadius: '8px',
          backgroundColor: '#ffffff',
          padding: '1.25rem',
          marginBottom: '1.5rem',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem', flexWrap: 'wrap', gap: '0.5rem' }}>
          <div>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 700, margin: '0 0 0.2rem 0', color: '#0f172a' }}>
              6. Projects
            </h2>
            <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
              Standalone portfolio projects with demonstration links
            </span>
          </div>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => onBackToStage3('step3_projects')}
            style={{ fontSize: '0.75rem', padding: '0.25rem 0.6rem' }}
          >
            Edit projects ✎
          </button>
        </div>

        {!approvals.projectsApproved && projects.length > 0 && (
          <div style={{ padding: '0.5rem 0.75rem', backgroundColor: '#fffbeb', border: '1px solid #fde68a', borderRadius: '4px', fontSize: '0.75rem', color: '#92400e', marginBottom: '0.75rem' }}>
            ⚠️ Projects are unapproved. Return to Step 3.4 to approve before copying.
          </div>
        )}

        {projects.length === 0 ? (
          <div style={{ padding: '1rem', backgroundColor: '#f8fafc', borderRadius: '6px', textAlign: 'center', color: '#64748b', fontSize: '0.85rem' }}>
            📁 Omitted from profile (truthful empty state: no projects in sample).
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {projects.map((proj) => {
              const skillsText = proj.atomicSkillTags.slice(0, 5).join(', ');
              const fullProjRef = `${proj.title}\nDates: ${proj.dateRange}\nDescription: ${proj.description}${proj.projectUrl ? `\nURL: ${proj.projectUrl}` : ''}`;

              return (
                <div
                  key={proj.id}
                  style={{
                    border: '1px solid #e2e8f0',
                    borderRadius: '6px',
                    padding: '1rem',
                    backgroundColor: '#f8fafc',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem', flexWrap: 'wrap', gap: '0.4rem' }}>
                    <div>
                      <h3 style={{ fontSize: '0.98rem', fontWeight: 700, margin: '0 0 0.15rem 0', color: '#0f172a' }}>
                        {proj.title}
                      </h3>
                      <span style={{ fontSize: '0.78rem', color: '#64748b' }}>{proj.dateRange}</span>
                    </div>
                    <button
                      type="button"
                      className="btn btn-primary"
                      disabled={!approvals.projectsApproved || !proj.isApproved}
                      onClick={() => handleCopyField(`proj_ref_${proj.id}`, fullProjRef, 'Project Reference')}
                      style={{ fontSize: '0.72rem', padding: '0.2rem 0.5rem' }}
                    >
                      {copiedKey === `proj_ref_${proj.id}` ? 'Copied ✓' : 'Copy full project reference'}
                    </button>
                  </div>

                  {/* Individual Destination Field Copy Buttons matching LinkedIn Projects modal */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.5rem', marginBottom: '0.5rem', fontSize: '0.8rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.35rem 0.5rem', backgroundColor: '#ffffff', borderRadius: '4px', border: '1px solid #e2e8f0' }}>
                      <span><strong>Title:</strong> {proj.title}</span>
                      <button
                        type="button"
                        className="btn btn-secondary"
                        disabled={!approvals.projectsApproved || !proj.isApproved}
                        onClick={() => handleCopyField(`proj_title_${proj.id}`, proj.title, 'Project Title')}
                        style={{ fontSize: '0.7rem', padding: '0.15rem 0.4rem' }}
                      >
                        {copiedKey === `proj_title_${proj.id}` ? '✓' : 'Copy'}
                      </button>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.35rem 0.5rem', backgroundColor: '#ffffff', borderRadius: '4px', border: '1px solid #e2e8f0' }}>
                      <span><strong>Dates:</strong> {proj.dateRange}</span>
                      <button
                        type="button"
                        className="btn btn-secondary"
                        disabled={!approvals.projectsApproved || !proj.isApproved}
                        onClick={() => handleCopyField(`proj_date_${proj.id}`, proj.dateRange, 'Project Dates')}
                        style={{ fontSize: '0.7rem', padding: '0.15rem 0.4rem' }}
                      >
                        {copiedKey === `proj_date_${proj.id}` ? '✓' : 'Copy'}
                      </button>
                    </div>
                    {proj.projectUrl && (
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.35rem 0.5rem', backgroundColor: '#ffffff', borderRadius: '4px', border: '1px solid #e2e8f0' }}>
                        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '160px' }}>
                          <strong>URL:</strong> {proj.projectUrl}
                        </span>
                        <button
                          type="button"
                          className="btn btn-secondary"
                          disabled={!approvals.projectsApproved || !proj.isApproved}
                          onClick={() => handleCopyField(`proj_url_${proj.id}`, proj.projectUrl!, 'Project URL')}
                          style={{ fontSize: '0.7rem', padding: '0.15rem 0.4rem' }}
                        >
                          {copiedKey === `proj_url_${proj.id}` ? '✓' : 'Copy'}
                        </button>
                      </div>
                    )}
                  </div>

                  <div
                    style={{
                      backgroundColor: '#ffffff',
                      border: '1px solid #e2e8f0',
                      borderRadius: '4px',
                      padding: '0.75rem',
                      fontSize: '0.85rem',
                      color: '#334155',
                      lineHeight: 1.5,
                      marginBottom: '0.5rem',
                    }}
                  >
                    {proj.description}
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '0.5rem' }}>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      disabled={!approvals.projectsApproved || !proj.isApproved}
                      onClick={() => handleCopyField(`proj_desc_${proj.id}`, proj.description, 'Project Description')}
                      style={{ fontSize: '0.7rem', padding: '0.15rem 0.45rem' }}
                    >
                      {copiedKey === `proj_desc_${proj.id}` ? 'Copied ✓' : 'Copy description text'}
                    </button>
                  </div>

                  <div style={{ fontSize: '0.72rem', color: '#64748b', marginBottom: '0.5rem' }}>
                    ℹ <em>Sample demonstration repository link; not an established public asset.</em>
                  </div>

                  {proj.atomicSkillTags.length > 0 && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.4rem' }}>
                      <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
                        <strong>Associated skills:</strong> {skillsText}
                      </span>
                      <button
                        type="button"
                        className="btn btn-secondary"
                        disabled={!approvals.projectsApproved || !proj.isApproved}
                        onClick={() => handleCopyField(`proj_skills_${proj.id}`, skillsText, 'Project Skills')}
                        style={{ fontSize: '0.7rem', padding: '0.15rem 0.45rem' }}
                      >
                        {copiedKey === `proj_skills_${proj.id}` ? 'Copied ✓' : 'Copy skills'}
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* ========================================================================= */}
      {/* SECTION 7: SKILLS BANK                                                    */}
      {/* ========================================================================= */}
      <section
        aria-label="Skills Bank Section"
        style={{
          border: '1px solid #cbd5e1',
          borderRadius: '8px',
          backgroundColor: '#ffffff',
          padding: '1.25rem',
          marginBottom: '1.5rem',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem', flexWrap: 'wrap', gap: '0.5rem' }}>
          <div>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 700, margin: '0 0 0.2rem 0', color: '#0f172a' }}>
              7. Skills Bank
            </h2>
            <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
              {totalIncludedSkillsCount} supported skills · {pinnedSkills.length} pinned strengths
            </span>
          </div>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => onBackToStage3('step3_skills')}
            style={{ fontSize: '0.75rem', padding: '0.25rem 0.6rem' }}
          >
            Edit skills ✎
          </button>
        </div>

        {/* Crucial Notice (Amendment 4): Manual Addition on LinkedIn */}
        <div
          style={{
            padding: '0.65rem 0.85rem',
            backgroundColor: '#fffbeb',
            border: '1px solid #fef3c7',
            borderRadius: '6px',
            fontSize: '0.78rem',
            color: '#92400e',
            marginBottom: '1rem',
            lineHeight: 1.45,
          }}
        >
          ℹ <strong>Manual LinkedIn Pinning Required:</strong> Skills require manual addition and pinning in LinkedIn’s Skills section. Copying this list does not automatically add or pin them on your live profile.
        </div>

        {!approvals.skillsBankApproved && (
          <div style={{ padding: '0.5rem 0.75rem', backgroundColor: '#fffbeb', border: '1px solid #fde68a', borderRadius: '4px', fontSize: '0.75rem', color: '#92400e', marginBottom: '1rem' }}>
            ⚠️ Skills bank is unapproved or outdated. Return to Step 3.5 to approve before copying.
          </div>
        )}

        {/* Pinned Strengths Box */}
        <div style={{ backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '6px', padding: '0.75rem 1rem', marginBottom: '1rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem', flexWrap: 'wrap', gap: '0.4rem' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#1e40af' }}>
              TOP PINNED STRENGTHS (STEP 2.4 BLUEPRINT):
            </span>
            <button
              type="button"
              className="btn btn-secondary"
              disabled={!approvals.skillsBankApproved}
              onClick={() => handleCopyField('skills_pinned', pinnedSkills.map((p) => p.keyword).join(', '), 'Pinned Strengths')}
              style={{ fontSize: '0.7rem', padding: '0.15rem 0.45rem' }}
            >
              {copiedKey === 'skills_pinned' ? 'Copied ✓' : 'Copy pinned strengths'}
            </button>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
            {pinnedSkills.map((pin) => (
              <span
                key={pin.id}
                style={{
                  backgroundColor: '#dbeafe',
                  color: '#1e40af',
                  fontSize: '0.8rem',
                  padding: '0.2rem 0.55rem',
                  borderRadius: '4px',
                  fontWeight: 600,
                }}
              >
                ★ {pin.keyword}
              </span>
            ))}
          </div>
        </div>

        {/* All Supported Skills List */}
        <div style={{ marginBottom: '1rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem', flexWrap: 'wrap', gap: '0.4rem' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#475569' }}>
              ALL SUPPORTED SKILLS ({totalIncludedSkillsCount}):
            </span>
            <div style={{ display: 'flex', gap: '0.4rem' }}>
              <button
                type="button"
                className="btn btn-secondary"
                disabled={!approvals.skillsBankApproved}
                onClick={() =>
                  handleCopyField('skills_comma', allIncludedSkills.map((s) => s.name).join(', '), 'Skills (Comma-separated)')
                }
                style={{ fontSize: '0.7rem', padding: '0.15rem 0.45rem' }}
              >
                {copiedKey === 'skills_comma' ? 'Copied ✓' : 'Copy comma-separated'}
              </button>
              <button
                type="button"
                className="btn btn-primary"
                disabled={!approvals.skillsBankApproved}
                onClick={() =>
                  handleCopyField('skills_lines', allIncludedSkills.map((s) => s.name).join('\n'), 'Skills (Newline-separated)')
                }
                style={{ fontSize: '0.7rem', padding: '0.15rem 0.45rem' }}
              >
                {copiedKey === 'skills_lines' ? 'Copied ✓' : 'Copy line-by-line'}
              </button>
            </div>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
            {allIncludedSkills.map((skill) => (
              <span
                key={skill.id}
                style={{
                  fontSize: '0.78rem',
                  backgroundColor: skill.isPinned ? '#eff6ff' : '#f1f5f9',
                  color: skill.isPinned ? '#1e40af' : '#334155',
                  padding: '0.2rem 0.5rem',
                  borderRadius: '4px',
                  fontWeight: skill.isPinned ? 600 : 400,
                }}
              >
                {skill.isPinned ? `★ ${skill.name}` : skill.name}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Footer Navigation */}
      <footer
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          paddingTop: '1rem',
          borderTop: '1px solid #e2e8f0',
          flexWrap: 'wrap',
          gap: '0.75rem',
        }}
      >
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => onBackToStage3('step3_headline')}
        >
          ◀ Back to Stage 3 review
        </button>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={onBackToBlueprint}
        >
          View Stage 2 blueprint ↗
        </button>
      </footer>

      {/* Accessible Clipboard Failure Fallback Modal (Amendment 7) */}
      {fallbackModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="fallback-modal-title"
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.65)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '1rem',
          }}
        >
          <div
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '8px',
              maxWidth: '550px',
              width: '100%',
              padding: '1.5rem',
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
            }}
          >
            <h2 id="fallback-modal-title" style={{ fontSize: '1.15rem', fontWeight: 700, margin: '0 0 0.5rem 0', color: '#0f172a' }}>
              Manual Copy Required: {fallbackFieldTitle}
            </h2>
            <p style={{ fontSize: '0.82rem', color: '#475569', marginBottom: '0.75rem', lineHeight: 1.45 }}>
              Automatic clipboard access is restricted or unavailable in your browser environment. The text is selected below — press <strong>Cmd+C</strong> (Mac) or <strong>Ctrl+C</strong> (Windows) to copy.
            </p>
            <textarea
              readOnly
              value={fallbackText}
              autoFocus
              onFocus={(e) => e.target.select()}
              rows={8}
              style={{
                width: '100%',
                padding: '0.65rem',
                borderRadius: '6px',
                border: '1px solid #94a3b8',
                fontSize: '0.85rem',
                fontFamily: 'inherit',
                lineHeight: 1.45,
                marginBottom: '1rem',
              }}
            />
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setFallbackModalOpen(false)}
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

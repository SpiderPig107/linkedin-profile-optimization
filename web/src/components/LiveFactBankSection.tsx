import React, { useState, useRef, useEffect, useMemo } from 'react';
import type { DiscoveredModel } from '../services/geminiClient';
import { extractCareerFactBank, resolveDefaultModel } from '../services/geminiClient';
import type { LiveFactBankResult } from '../types/liveFactBank';
import type { ExtractedLink } from '../utils/documentParsers';
import type { LinkedInParseResult } from '../utils/linkedInArchiveParser';

export interface LiveFactBankSectionProps {
  byokApiKey: string;
  discoveredModels: DiscoveredModel[];
  cvText: string;
  cvSourceLabel: string;
  cvLinks: ExtractedLink[];
  linkedInParsed: LinkedInParseResult | null;
  linkedInPastedText: string;
  linkedInSourceLabel: string;
  linkedInLinks: ExtractedLink[];
  onBackToIntake: () => void;
  onExploreSample: () => void;
  onContinue?: (factBank: LiveFactBankResult) => void;
}

export const LiveFactBankSection: React.FC<LiveFactBankSectionProps> = ({
  byokApiKey,
  discoveredModels,
  cvText,
  cvSourceLabel,
  cvLinks,
  linkedInParsed,
  linkedInPastedText,
  linkedInSourceLabel,
  linkedInLinks,
  onBackToIntake,
  onExploreSample,
  onContinue,
}) => {
  const resolvedModelInfo = resolveDefaultModel(discoveredModels);
  const [selectedModel, setSelectedModel] = useState<string>(resolvedModelInfo.modelName);

  useEffect(() => {
    setSelectedModel(resolvedModelInfo.modelName);
  }, [discoveredModels]);
  const [isOrganizing, setIsOrganizing] = useState<boolean>(false);
  const [extractionError, setExtractionError] = useState<string | null>(null);
  const [factBankResult, setFactBankResult] = useState<LiveFactBankResult | null>(null);
  const [isOutdated, setIsOutdated] = useState<boolean>(false);
  const [showAuditDetails, setShowAuditDetails] = useState<boolean>(false);
  const [workingRecordAccepted, setWorkingRecordAccepted] = useState<boolean>(false);

  const activeEpochRef = useRef<number>(0);
  const activeControllerRef = useRef<AbortController | null>(null);

  // Compute source footprint signature to detect modifications
  const currentSourceSignature = useMemo(() => {
    return `${cvText.length}_${linkedInPastedText.length}_${
      linkedInParsed ? linkedInParsed.positions.length : 0
    }`;
  }, [cvText, linkedInPastedText, linkedInParsed]);

  const lastExtractedSignatureRef = useRef<string | null>(null);

  useEffect(() => {
    if (
      lastExtractedSignatureRef.current !== null &&
      lastExtractedSignatureRef.current !== currentSourceSignature
    ) {
      setIsOutdated(true);
    }
  }, [currentSourceSignature]);

  // Clean up in-flight requests on unmount
  useEffect(() => {
    return () => {
      activeEpochRef.current += 1;
      if (activeControllerRef.current) {
        activeControllerRef.current.abort();
        activeControllerRef.current = null;
      }
    };
  }, []);

  const hasCv = Boolean(cvText && cvText.trim().length > 0);
  const hasLi = Boolean(
    (linkedInParsed && linkedInParsed.success) ||
      (linkedInPastedText && linkedInPastedText.trim().length > 0)
  );

  const allLinks = useMemo(() => {
    return [...cvLinks, ...linkedInLinks];
  }, [cvLinks, linkedInLinks]);

  const cancelExtraction = () => {
    activeEpochRef.current += 1;
    if (activeControllerRef.current) {
      activeControllerRef.current.abort();
      activeControllerRef.current = null;
    }
    setIsOrganizing(false);
    setExtractionError('Fact bank organization was cancelled.');
  };

  const handleStartExtraction = async () => {
    if (!byokApiKey) {
      setExtractionError('Please provide your Gemini API key in setup.');
      return;
    }
    const modelToUse = selectedModel?.trim() || resolvedModelInfo.modelName;
    if (!hasCv && !hasLi) {
      setExtractionError('Please provide at least one career source (CV or LinkedIn).');
      return;
    }

    const epoch = activeEpochRef.current + 1;
    activeEpochRef.current = epoch;
    const controller = new AbortController();
    activeControllerRef.current = controller;

    setIsOrganizing(true);
    setExtractionError(null);

    try {
      const res = await extractCareerFactBank({
        apiKey: byokApiKey,
        model: modelToUse,
        cvText,
        cvSourceLabel,
        linkedInParsed,
        linkedInPastedText,
        linkedInSourceLabel,
        existingLinks: allLinks,
        signal: controller.signal,
        isStale: () => activeEpochRef.current !== epoch,
      });

      if (activeEpochRef.current !== epoch) return;
      setFactBankResult(res);
      lastExtractedSignatureRef.current = currentSourceSignature;
      setIsOutdated(false);
      setWorkingRecordAccepted(false);
      setIsOrganizing(false);
      setExtractionError(null);
    } catch (err: unknown) {
      if (activeEpochRef.current !== epoch) return;
      setIsOrganizing(false);
      const msg = err instanceof Error ? err.message : 'Unknown extraction error';
      setExtractionError(msg);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', marginBottom: '1.5rem' }}>
      {/* =========================================================================
          CONTROL & CONSENT CARD
          ========================================================================= */}
      <div
        style={{
          border: '1px solid #c7d2fe',
          borderRadius: '10px',
          backgroundColor: '#f8faff',
          padding: '1.25rem',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.75rem' }}>
          <div>
            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#4f46e5', letterSpacing: '0.05em' }}>
              STAGE 1.3: REAL BACKGROUND FACT BANK ORGANIZER (BYOK)
            </span>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#0f172a', margin: '0.25rem 0' }}>
              Organize Career Fact Bank
            </h2>
            <p style={{ fontSize: '0.85rem', color: '#475569', margin: 0 }}>
              Direct browser TLS connection to Google Gemini. Zero intermediary server storage.
            </p>
          </div>

          <span
            style={{
              fontSize: '0.72rem',
              padding: '0.25rem 0.6rem',
              borderRadius: '9999px',
              backgroundColor: '#e0e7ff',
              color: '#3730a3',
              fontWeight: 600,
            }}
          >
            Milestone 3 Increment
          </span>
        </div>

        {/* Source Footprint Checklist */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '0.75rem',
            marginTop: '1rem',
            marginBottom: '1rem',
          }}
        >
          <div style={{ padding: '0.75rem', backgroundColor: '#ffffff', borderRadius: '6px', border: '1px solid #e2e8f0' }}>
            <span style={{ fontSize: '0.72rem', fontWeight: 600, color: '#64748b', display: 'block' }}>CV / Resume Source:</span>
            <strong style={{ fontSize: '0.85rem', color: hasCv ? '#15803d' : '#94a3b8' }}>
              {hasCv ? `✓ Included (${cvText.length} characters)` : '✗ Not provided'}
            </strong>
            <span style={{ fontSize: '0.7rem', color: '#64748b', display: 'block', marginTop: '0.2rem' }}>
              {cvSourceLabel}
            </span>
          </div>

          <div style={{ padding: '0.75rem', backgroundColor: '#ffffff', borderRadius: '6px', border: '1px solid #e2e8f0' }}>
            <span style={{ fontSize: '0.72rem', fontWeight: 600, color: '#64748b', display: 'block' }}>LinkedIn Career Data:</span>
            <strong style={{ fontSize: '0.85rem', color: hasLi ? '#15803d' : '#94a3b8' }}>
              {hasLi
                ? `✓ Included (${
                    linkedInParsed && linkedInParsed.success
                      ? `${linkedInParsed.positions.length} roles, ${linkedInParsed.skills.length} skills`
                      : `${linkedInPastedText.length} chars text`
                  })`
                : '✗ Not provided'}
            </strong>
            <span style={{ fontSize: '0.7rem', color: '#64748b', display: 'block', marginTop: '0.2rem' }}>
              {linkedInSourceLabel}
            </span>
          </div>

          <div style={{ padding: '0.75rem', backgroundColor: '#ffffff', borderRadius: '6px', border: '1px solid #e2e8f0' }}>
            <span style={{ fontSize: '0.72rem', fontWeight: 600, color: '#64748b', display: 'block' }}>Link Inventory:</span>
            <strong style={{ fontSize: '0.85rem', color: allLinks.length > 0 ? '#15803d' : '#64748b' }}>
              {allLinks.length > 0 ? `✓ ${allLinks.length} URLs cataloged` : '0 links found'}
            </strong>
            <span style={{ fontSize: '0.7rem', color: '#64748b', display: 'block', marginTop: '0.2rem' }}>
              Syntax validated · Zero network fetching
            </span>
          </div>
        </div>

        {/* Model Configuration Card (ADR-44) */}
        <div style={{ marginBottom: '1rem', backgroundColor: '#ffffff', padding: '0.85rem', borderRadius: '6px', border: '1px solid #c7d2fe' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
            <div>
              <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#4f46e5', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                AI Model (Auto-Selected)
              </span>
              <div style={{ fontSize: '0.9rem', fontWeight: 600, color: '#0f172a', marginTop: '0.15rem' }}>
                {resolvedModelInfo.displayName}
              </div>
            </div>
            <span
              style={{
                fontSize: '0.72rem',
                padding: '0.2rem 0.5rem',
                borderRadius: '9999px',
                backgroundColor: '#e0e7ff',
                color: '#3730a3',
                fontWeight: 600,
              }}
            >
              Cost-Effective Default
            </span>
          </div>

          <p style={{ fontSize: '0.72rem', color: '#64748b', margin: '0.4rem 0 0 0' }}>
            <strong>Pricing guidance:</strong> {resolvedModelInfo.pricingNote}. Usage charges or quota limits apply according to your Google account plan.
          </p>
        </div>

        {/* Consent & Data Boundary Copy */}
        <div
          style={{
            backgroundColor: '#ffffff',
            padding: '0.85rem',
            borderRadius: '6px',
            border: '1px solid #e2e8f0',
            marginBottom: '1rem',
          }}
        >
          <strong style={{ fontSize: '0.82rem', color: '#1e293b', display: 'block', marginBottom: '0.25rem' }}>
            Consent &amp; Privacy Boundary:
          </strong>
          <p style={{ fontSize: '0.8rem', color: '#334155', margin: '0 0 0.25rem 0', lineHeight: 1.45 }}>
            <em>“Send your selected CV and LinkedIn career information to Google to organize your background? Google usage limits or charges may apply.”</em>
          </p>
          <details className="disclosure-details" style={{ margin: '0.4rem 0 0 0' }}>
            <summary style={{ fontSize: '0.75rem' }}>Source details &amp; excluded files ▾</summary>
            <div className="disclosure-details-content" style={{ fontSize: '0.72rem' }}>
              Free-text CV content may contain personal details. Private account files (<code>Account.csv</code>), messages (<code>Messages.csv</code>), contacts (<code>Connections.csv</code>), invitations, and credential license numbers are strictly excluded from AI input by design.
            </div>
          </details>
        </div>

        {/* Extraction Error Alert */}
        {extractionError && (
          <div
            style={{
              padding: '0.75rem 1rem',
              backgroundColor: '#fef2f2',
              border: '1px solid #fecaca',
              borderRadius: '6px',
              color: '#991b1b',
              fontSize: '0.82rem',
              marginBottom: '1rem',
            }}
          >
            <strong>Extraction Error:</strong> {extractionError}
            <div style={{ fontSize: '0.72rem', marginTop: '0.25rem', color: '#b91c1c' }}>
              Inputs preserved. Retrying sends another API request and may incur Google usage charges.
            </div>
          </div>
        )}

        {/* Dispatch Button & Controls */}
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
          {!isOrganizing ? (
            <button
              type="button"
              className="btn btn-primary"
              disabled={!hasCv && !hasLi}
              onClick={handleStartExtraction}
              style={{
                fontSize: '0.85rem',
                padding: '0.55rem 1.25rem',
                cursor: !hasCv && !hasLi ? 'not-allowed' : 'pointer',
                opacity: !hasCv && !hasLi ? 0.6 : 1,
                transition: 'transform 150ms cubic-bezier(0.16, 1, 0.3, 1)',
              }}
            >
              {factBankResult ? 'Re-organize background fact bank ➔' : 'Organize background fact bank ➔'}
            </button>
          ) : (
            <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
              <span style={{ fontSize: '0.85rem', color: '#4f46e5', fontWeight: 600 }}>
                ⏳ Organizing career fact bank... (Direct TLS to Google)
              </span>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={cancelExtraction}
                style={{ fontSize: '0.8rem', color: '#dc2626' }}
              >
                Cancel extraction
              </button>
            </div>
          )}

          <button
            type="button"
            className="btn btn-secondary"
            onClick={onBackToIntake}
            style={{ fontSize: '0.85rem' }}
          >
            ◀ Edit source documents
          </button>
        </div>
      </div>

      {/* Outdated Warning Notice */}
      {isOutdated && factBankResult && (
        <div
          style={{
            padding: '0.75rem 1rem',
            backgroundColor: '#fffbeb',
            border: '1px solid #fde68a',
            borderRadius: '8px',
            color: '#92400e',
            fontSize: '0.82rem',
          }}
        >
          <strong>⚠️ Source inputs were modified:</strong> Your background fact bank is outdated compared to the active intake files. Re-run organization to refresh your records.
        </div>
      )}

      {/* =========================================================================
          FACT BANK PREVIEW CARD (WHEN EXTRACTED)
          ========================================================================= */}
      {factBankResult && (
        <div
          style={{
            border: '1px solid #e2e8f0',
            borderRadius: '10px',
            backgroundColor: '#ffffff',
            padding: '1.5rem',
          }}
        >
          {/* Header */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              borderBottom: '1px solid #f1f5f9',
              paddingBottom: '1rem',
              marginBottom: '1.25rem',
              flexWrap: 'wrap',
              gap: '0.75rem',
            }}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#0f172a', margin: 0 }}>
                  Structured Career Fact Bank
                </h3>
                <span
                  style={{
                    fontSize: '0.7rem',
                    padding: '0.2rem 0.5rem',
                    borderRadius: '4px',
                    backgroundColor: workingRecordAccepted ? '#dbeafe' : '#f1f5f9',
                    color: workingRecordAccepted ? '#1e40af' : '#475569',
                    fontWeight: 600,
                  }}
                >
                  {workingRecordAccepted ? '✓ Working record accepted' : 'Extracted Working Record'}
                </span>
              </div>
              <span style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.2rem', display: 'block' }}>
                Model: <code>{factBankResult.sourceSummary.modelUsed}</code> · Extracted at {new Date(factBankResult.extractedAt).toLocaleTimeString()}
              </span>
            </div>

            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => setShowAuditDetails(!showAuditDetails)}
                style={{ fontSize: '0.75rem', color: '#4f46e5' }}
              >
                {showAuditDetails ? 'Hide audit details' : 'Inspect source references'}
              </button>
            </div>
          </div>

          {/* Conflict Alerts Banner */}
          {factBankResult.conflicts.length > 0 && (
            <div
              style={{
                backgroundColor: '#fff7ed',
                border: '1px solid #fed7aa',
                borderRadius: '8px',
                padding: '1rem',
                marginBottom: '1.25rem',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                <span style={{ fontSize: '1rem' }}>⚠️</span>
                <strong style={{ fontSize: '0.88rem', color: '#9a3412' }}>
                  Differing Career Records Flagged ({factBankResult.conflicts.length})
                </strong>
              </div>
              <p style={{ fontSize: '0.75rem', color: '#7c2d12', margin: '0 0 0.75rem 0' }}>
                Differences between CV and LinkedIn are preserved without guessing or silent merging.
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {factBankResult.conflicts.map((conf) => (
                  <div
                    key={conf.id}
                    style={{
                      backgroundColor: '#ffffff',
                      border: '1px solid #ffedd5',
                      borderRadius: '6px',
                      padding: '0.65rem 0.85rem',
                      fontSize: '0.78rem',
                    }}
                  >
                    <div style={{ fontWeight: 600, color: '#9a3412', marginBottom: '0.2rem' }}>
                      {conf.title}
                    </div>
                    <div style={{ color: '#4b5563', marginBottom: '0.35rem' }}>{conf.issue}</div>
                    <div style={{ display: 'flex', gap: '1rem', fontSize: '0.72rem', color: '#1f2937' }}>
                      <span>
                        <strong>CV:</strong> {conf.cvValue || 'None / Not stated'}
                      </span>
                      <span>
                        <strong>LinkedIn:</strong> {conf.linkedInValue || 'None / Not stated'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Profile / Summary Section */}
          {factBankResult.profile && (
            <div style={{ marginBottom: '1.25rem', padding: '0.85rem', backgroundColor: '#f8fafc', borderRadius: '6px', border: '1px solid #e2e8f0' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#334155' }}>PROFILE / ABOUT</span>
                {factBankResult.profile.sourceReferences.length > 0 && (
                  <span style={{ fontSize: '0.68rem', color: '#64748b', fontFamily: 'monospace' }}>
                    [{factBankResult.profile.sourceReferences.join(', ')}]
                  </span>
                )}
              </div>
              {factBankResult.profile.headline && (
                <div style={{ fontSize: '0.85rem', fontWeight: 600, color: '#0f172a', marginBottom: '0.25rem' }}>
                  {factBankResult.profile.headline}
                </div>
              )}
              {factBankResult.profile.aboutText && (
                <p style={{ fontSize: '0.8rem', color: '#475569', margin: 0, lineHeight: 1.45, whiteSpace: 'pre-wrap' }}>
                  {factBankResult.profile.aboutText}
                </p>
              )}
            </div>
          )}

          {/* Positions Section */}
          <div style={{ marginBottom: '1.25rem' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#334155', display: 'block', marginBottom: '0.5rem' }}>
              POSITIONS ({factBankResult.positions.length})
            </span>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {factBankResult.positions.map((pos) => (
                <div
                  key={pos.id}
                  style={{
                    border: '1px solid #e2e8f0',
                    borderRadius: '6px',
                    padding: '0.85rem',
                    backgroundColor: '#ffffff',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.5rem' }}>
                    <div>
                      <strong style={{ fontSize: '0.9rem', color: '#0f172a' }}>{pos.title}</strong>
                      <span style={{ fontSize: '0.82rem', color: '#475569', marginLeft: '0.5rem' }}>
                        at {pos.employer}
                      </span>
                    </div>
                    <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
                      <span style={{ fontSize: '0.7rem', padding: '0.15rem 0.4rem', borderRadius: '4px', backgroundColor: '#f1f5f9', color: '#475569' }}>
                        Source: {pos.source}
                      </span>
                      {showAuditDetails && pos.sourceReferences.length > 0 && (
                        <span style={{ fontSize: '0.65rem', color: '#64748b', fontFamily: 'monospace' }}>
                          [{pos.sourceReferences.join(', ')}]
                        </span>
                      )}
                    </div>
                  </div>

                  <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.2rem' }}>
                    {pos.startDate || 'Unknown'} – {pos.endDate || 'Present'}
                    {pos.location && ` · ${pos.location}`}
                  </div>

                  {pos.bullets.length > 0 && (
                    <ul style={{ margin: '0.5rem 0 0 1.25rem', padding: 0, fontSize: '0.78rem', color: '#334155' }}>
                      {pos.bullets.map((b) => (
                        <li key={b.id} style={{ marginBottom: '0.25rem' }}>
                          <span>{b.text}</span>
                          {showAuditDetails && b.sourceReferences.length > 0 && (
                            <span style={{ fontSize: '0.65rem', color: '#94a3b8', marginLeft: '0.4rem', fontFamily: 'monospace' }}>
                              [{b.sourceReferences.join(', ')}]
                            </span>
                          )}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Education & Certifications (2 columns) */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem', marginBottom: '1.25rem' }}>
            {/* Education */}
            <div style={{ border: '1px solid #e2e8f0', borderRadius: '6px', padding: '0.85rem' }}>
              <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#334155', display: 'block', marginBottom: '0.5rem' }}>
                EDUCATION ({factBankResult.education.length})
              </span>
              {factBankResult.education.length === 0 ? (
                <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>None recorded in input</span>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  {factBankResult.education.map((edu) => (
                    <div key={edu.id} style={{ fontSize: '0.78rem' }}>
                      <strong style={{ color: '#0f172a' }}>{edu.school}</strong>
                      <div style={{ color: '#475569' }}>
                        {edu.degree || 'Degree'} {edu.fieldOfStudy ? `in ${edu.fieldOfStudy}` : ''}
                      </div>
                      <div style={{ fontSize: '0.7rem', color: '#64748b' }}>
                        {edu.startDate || ''} {edu.endDate ? `– ${edu.endDate}` : ''}
                        {edu.notes && ` · Notes: ${edu.notes}`}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Certifications (Zero License Numbers) */}
            <div style={{ border: '1px solid #e2e8f0', borderRadius: '6px', padding: '0.85rem' }}>
              <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#334155', display: 'block', marginBottom: '0.5rem' }}>
                CERTIFICATIONS ({factBankResult.certifications.length})
              </span>
              {factBankResult.certifications.length === 0 ? (
                <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>None recorded in input</span>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  {factBankResult.certifications.map((cert) => (
                    <div key={cert.id} style={{ fontSize: '0.78rem' }}>
                      <strong style={{ color: '#0f172a' }}>{cert.name}</strong>
                      <div style={{ color: '#475569' }}>{cert.authority}</div>
                      <div style={{ fontSize: '0.7rem', color: '#64748b' }}>
                        {cert.issueDate ? `Issued ${cert.issueDate}` : ''}
                        {cert.expiryDate ? ` · Expires ${cert.expiryDate}` : ''}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Volunteering & Projects */}
          {(factBankResult.volunteering.length > 0 || factBankResult.projects.length > 0) && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem', marginBottom: '1.25rem' }}>
              {factBankResult.volunteering.length > 0 && (
                <div style={{ border: '1px solid #e2e8f0', borderRadius: '6px', padding: '0.85rem' }}>
                  <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#334155', display: 'block', marginBottom: '0.5rem' }}>
                    VOLUNTEER EXPERIENCE ({factBankResult.volunteering.length})
                  </span>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    {factBankResult.volunteering.map((v) => (
                      <div key={v.id} style={{ fontSize: '0.78rem' }}>
                        <strong style={{ color: '#0f172a' }}>{v.role || 'Volunteer'}</strong>
                        <span style={{ color: '#475569' }}> at {v.organization}</span>
                        <div style={{ fontSize: '0.7rem', color: '#64748b' }}>
                          {v.cause && `Cause: ${v.cause} · `}
                          {v.startDate || ''} {v.endDate ? `– ${v.endDate}` : ''}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {factBankResult.projects.length > 0 && (
                <div style={{ border: '1px solid #e2e8f0', borderRadius: '6px', padding: '0.85rem' }}>
                  <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#334155', display: 'block', marginBottom: '0.5rem' }}>
                    PROJECTS ({factBankResult.projects.length})
                  </span>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    {factBankResult.projects.map((p) => (
                      <div key={p.id} style={{ fontSize: '0.78rem' }}>
                        <strong style={{ color: '#0f172a' }}>{p.title}</strong>
                        {p.description && <div style={{ color: '#475569' }}>{p.description}</div>}
                        <div style={{ fontSize: '0.7rem', color: '#64748b' }}>
                          {p.startDate || ''} {p.endDate ? `– ${p.endDate}` : ''}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Skills with Provenance */}
          <div style={{ marginBottom: '1.25rem' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#334155', display: 'block', marginBottom: '0.5rem' }}>
              STRUCTURED SKILLS &amp; PROVENANCE ({factBankResult.skills.length})
            </span>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
              {factBankResult.skills.map((s) => (
                <div
                  key={s.id}
                  style={{
                    fontSize: '0.72rem',
                    padding: '0.25rem 0.5rem',
                    borderRadius: '4px',
                    backgroundColor: '#f8fafc',
                    border: '1px solid #cbd5e1',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.35rem',
                  }}
                >
                  <strong style={{ color: '#0f172a' }}>{s.name}</strong>
                  <span style={{ color: '#64748b', fontSize: '0.65rem' }}>({s.source})</span>
                  {showAuditDetails && s.sourceReferences.length > 0 && (
                    <span style={{ color: '#94a3b8', fontSize: '0.6rem', fontFamily: 'monospace' }}>
                      [{s.sourceReferences.join(',')}]
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Link Inventory */}
          {factBankResult.links.length > 0 && (
            <div style={{ marginBottom: '1.25rem', padding: '0.75rem', backgroundColor: '#f8fafc', borderRadius: '6px', border: '1px solid #e2e8f0' }}>
              <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#334155', display: 'block', marginBottom: '0.35rem' }}>
                🔗 CAREER LINKS INVENTORY ({factBankResult.links.length})
              </span>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', maxHeight: '100px', overflowY: 'auto' }}>
                {factBankResult.links.map((link) => (
                  <div key={link.id} style={{ fontSize: '0.7rem', color: '#475569', display: 'flex', justifyContent: 'space-between' }}>
                    <span>
                      {link.label}: <code style={{ color: '#64748b' }}>{link.url}</code>
                    </span>
                    <span>
                      {link.isClickable ? (
                        <a href={link.url} target="_blank" rel="noopener noreferrer" style={{ color: '#2563eb' }}>
                          Open ↗
                        </a>
                      ) : (
                        <span style={{ color: '#94a3b8' }}>Blocked</span>
                      )}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Optional Review Fork & Milestone 3 Stopping Boundary */}
          <div
            style={{
              backgroundColor: '#f1f5f9',
              borderRadius: '8px',
              padding: '1rem',
              marginTop: '1rem',
              border: '1px solid #cbd5e1',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
              <div>
                <strong style={{ fontSize: '0.85rem', color: '#0f172a', display: 'block' }}>
                  Working Record Acceptance:
                </strong>
                <span style={{ fontSize: '0.75rem', color: '#475569' }}>
                  Accepting proceeds with the working record as extracted. Original source-backed provenance is preserved—only explicit manual additions or corrections become user-confirmed. Unresolved references and conflicts remain flagged.
                </span>
              </div>

              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowAuditDetails(!showAuditDetails)}
                  style={{ fontSize: '0.78rem' }}
                >
                  {showAuditDetails ? 'Hide inspection' : 'Inspect details'}
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => {
                    setWorkingRecordAccepted(true);
                    if (factBankResult) {
                      onContinue?.(factBankResult);
                    }
                  }}
                  style={{ fontSize: '0.78rem' }}
                >
                  Continue to live diagnosis ➔
                </button>
              </div>
            </div>

            <div
              style={{
                marginTop: '1rem',
                paddingTop: '0.75rem',
                borderTop: '1px solid #cbd5e1',
                fontSize: '0.75rem',
                color: '#475569',
              }}
            >
              <strong>✓ Ready for Live Diagnosis:</strong> Continuing advances to Step 1.4 where Google Gemini will benchmark your extracted career facts against the target role requirements.
            </div>
          </div>
        </div>
      )}

      {/* Explore Sample Alternative */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.25rem' }}>
        <button
          type="button"
          className="btn btn-ghost"
          style={{ fontSize: '0.78rem', color: '#4f46e5' }}
          onClick={onExploreSample}
        >
          Switch to offline sample profile instead ➔
        </button>
      </div>
    </div>
  );
};

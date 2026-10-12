import React, { useState, useRef, useEffect } from 'react';
import './LandingGateModal.css';
import { discoverGeminiModels, resolveDefaultModel, DiscoveredModel, GeminiApiError } from '../services/geminiClient';

export interface LandingGateModalProps {
  isOpen: boolean;
  onClose: () => void;
  onStartDemo: (scenarioId?: 'maya' | 'alex') => void;
  onOpenSecurityPage: () => void;
  initialModalView?: 'cards' | 'setup';
  onProceedToPersonalAnalysis?: (apiKey: string, discoveredModels: DiscoveredModel[]) => void;
}

export const LandingGateModal: React.FC<LandingGateModalProps> = ({
  isOpen,
  onClose,
  onStartDemo,
  onOpenSecurityPage,
  initialModalView = 'cards',
  onProceedToPersonalAnalysis,
}) => {
  // Navigation view inside the modal: 'cards' (welcome) | 'setup' (progressive disclosure)
  const [modalView, setModalView] = useState<'cards' | 'setup'>(initialModalView);
  const [showApiKeyExplainer, setShowApiKeyExplainer] = useState<boolean>(false);
  const [showPassword, setShowPassword] = useState<boolean>(false);

  // Milestone 1: Private local prototype connection-check state (transient in React memory only)
  const [apiKey, setApiKey] = useState<string>('');
  const [isTesting, setIsTesting] = useState<boolean>(false);
  const [checkStatus, setCheckStatus] = useState<'idle' | 'testing' | 'success' | 'error' | 'cancelled'>('idle');
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [discoveredModels, setDiscoveredModels] = useState<DiscoveredModel[]>([]);

  // Request epoch & AbortController refs to prevent late responses from updating state
  const currentEpochRef = useRef<number>(0);
  const activeControllerRef = useRef<AbortController | null>(null);

  // Invalidate any in-flight request when the modal unmounts or closes
  useEffect(() => {
    return () => {
      currentEpochRef.current += 1;
      if (activeControllerRef.current) {
        activeControllerRef.current.abort();
        activeControllerRef.current = null;
      }
    };
  }, []);

  const cancelActiveRequest = () => {
    currentEpochRef.current += 1;
    if (activeControllerRef.current) {
      activeControllerRef.current.abort();
      activeControllerRef.current = null;
    }
  };

  const handleKeyChange = (newVal: string) => {
    // Invalidate any active connection check immediately upon editing the key
    cancelActiveRequest();
    setApiKey(newVal);
    if (checkStatus !== 'idle') {
      setCheckStatus('idle');
      setStatusMessage('');
      setDiscoveredModels([]);
    }
  };

  const handleClearKey = () => {
    cancelActiveRequest();
    setApiKey('');
    setIsTesting(false);
    setCheckStatus('idle');
    setStatusMessage('');
    setDiscoveredModels([]);
  };

  const handleCancelCheck = () => {
    cancelActiveRequest();
    setIsTesting(false);
    setCheckStatus('cancelled');
    setStatusMessage('Connection check was cancelled.');
    setDiscoveredModels([]);
  };

  const handleBackToCards = () => {
    cancelActiveRequest();
    if (isTesting) {
      setIsTesting(false);
      setCheckStatus('idle');
    }
    setModalView('cards');
  };

  const handleModalClose = () => {
    cancelActiveRequest();
    if (isTesting) {
      setIsTesting(false);
      setCheckStatus('idle');
    }
    onClose();
  };

  const handleTestConnection = async () => {
    const trimmed = apiKey.trim();
    if (!trimmed) {
      setCheckStatus('error');
      setStatusMessage('Please enter a Google Gemini API key.');
      return;
    }

    // Invalidate previous requests and create new epoch
    cancelActiveRequest();
    const thisEpoch = ++currentEpochRef.current;
    const controller = new AbortController();
    activeControllerRef.current = controller;

    setIsTesting(true);
    setCheckStatus('testing');
    setStatusMessage('');
    setDiscoveredModels([]);

    try {
      const result = await discoverGeminiModels({
        apiKey: trimmed,
        signal: controller.signal,
        isStale: () => thisEpoch !== currentEpochRef.current,
      });

      // Discard if this request was superseded or cancelled
      if (thisEpoch !== currentEpochRef.current || controller.signal.aborted) {
        return;
      }

      setIsTesting(false);
      setCheckStatus('success');
      setDiscoveredModels(result.models);

      const count = result.models.length;
      const paginationNotice = result.isIncomplete ? ' (List may be incomplete due to pagination safety limit).' : '';
      setStatusMessage(
        `Connection check succeeded. Google returned ${count} text models.${paginationNotice} This does not confirm that analysis will work or what it will cost.`
      );
    } catch (err: unknown) {
      // Discard late error if epoch changed
      if (thisEpoch !== currentEpochRef.current) {
        return;
      }

      setIsTesting(false);
      const apiErr = err as GeminiApiError;

      if (apiErr.category === 'CANCELLED' || controller.signal.aborted) {
        setCheckStatus('cancelled');
        setStatusMessage('Connection check was cancelled.');
      } else {
        setCheckStatus('error');
        setStatusMessage(apiErr.message || 'An unexpected error occurred during connection check.');
      }
    } finally {
      if (thisEpoch === currentEpochRef.current) {
        activeControllerRef.current = null;
      }
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="modal-backdrop"
      onClick={handleModalClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="welcome-modal-title"
    >
      <div className="modal-dialog" onClick={(e) => e.stopPropagation()}>
        {modalView === 'cards' ? (
          <>
            {/* Header: Simplified for non-technical users */}
            <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <h2 id="welcome-modal-title" style={{ fontSize: '1.35rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                  Welcome to Profile Optimizer
                </h2>
                <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                  Turn your career experience into a focused, recruiter-ready profile.
                </p>
              </div>

              <button
                type="button"
                className="btn btn-ghost"
                style={{ padding: '0.25rem 0.5rem', fontSize: '1.2rem', lineHeight: 1 }}
                onClick={handleModalClose}
                aria-label="Close modal"
              >
                ✕
              </button>
            </header>

            {/* Two-Card Grid */}
            <div className="doors-grid-two">
              {/* CARD 1: Try a sample */}
              <div
                className="door-card is-selected"
                tabIndex={0}
                role="region"
                aria-label="Try a sample card"
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
                    <div style={{ fontSize: '1.5rem', lineHeight: 1 }}>✨</div>
                    <div>
                      <h3 style={{ fontSize: '1.05rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                        Try a sample
                      </h3>
                      <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.35rem', lineHeight: 1.45 }}>
                        Explore the full profile optimization workflow using demonstration data.
                      </p>
                    </div>
                  </div>

                  <div style={{ marginTop: '0.85rem' }}>
                    <span style={{ fontSize: '0.75rem', color: '#16a34a', fontWeight: 500, display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                      ✓ No setup or API key needed.
                    </span>
                  </div>
                </div>

                <div style={{ marginTop: '1.5rem', borderTop: '1px solid var(--border-subtle)', paddingTop: '0.85rem' }}>
                  <button
                    type="button"
                    className="btn btn-primary"
                    style={{ width: '100%', fontSize: '0.875rem', padding: '0.55rem', fontWeight: 600 }}
                    onClick={() => {
                      onStartDemo('alex');
                      onClose();
                    }}
                  >
                    Start sample demo ➔
                  </button>
                </div>
              </div>

              {/* CARD 2: Optimize my profile */}
              <div
                className="door-card"
                tabIndex={0}
                role="region"
                aria-label="Optimize my profile card"
              >
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
                      <div style={{ fontSize: '1.5rem', lineHeight: 1 }}>🎯</div>
                      <div>
                        <h3 style={{ fontSize: '1.05rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                          Optimize my profile
                        </h3>
                        <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.35rem', lineHeight: 1.45 }}>
                          Use your own background and target jobs.
                        </p>
                      </div>
                    </div>
                    <span
                      style={{
                        fontSize: '0.7rem',
                        fontWeight: 600,
                        padding: '0.2rem 0.5rem',
                        borderRadius: '9999px',
                        backgroundColor: '#fef3c7',
                        color: '#92400e',
                        border: '1px solid #fde68a',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      Coming soon
                    </span>
                  </div>

                  {/* Prominent API key requirement callout */}
                  <div
                    style={{
                      marginTop: '0.85rem',
                      padding: '0.5rem 0.75rem',
                      backgroundColor: '#f8fafc',
                      border: '1px solid #e2e8f0',
                      borderRadius: '6px',
                    }}
                  >
                    <span style={{ fontSize: '0.78rem', color: '#334155', fontWeight: 600, display: 'block' }}>
                      🔑 Requires your own Google Gemini API key.
                    </span>
                    <span style={{ fontSize: '0.72rem', color: '#64748b', display: 'block', marginTop: '0.15rem' }}>
                      Don’t have one? We’ll show you how to get it.
                    </span>
                  </div>

                  {/* Secondary Link: What's an API key? */}
                  <div style={{ marginTop: '0.65rem' }}>
                    <button
                      type="button"
                      className="btn btn-ghost"
                      style={{
                        padding: '0',
                        fontSize: '0.75rem',
                        color: '#4f46e5',
                        textDecoration: 'underline',
                        cursor: 'pointer',
                      }}
                      onClick={() => setShowApiKeyExplainer((prev) => !prev)}
                    >
                      {showApiKeyExplainer ? 'Hide explanation' : 'What’s an API key?'}
                    </button>

                    {showApiKeyExplainer && (
                      <div
                        style={{
                          marginTop: '0.4rem',
                          padding: '0.5rem 0.65rem',
                          backgroundColor: '#eef2ff',
                          border: '1px solid #c7d2fe',
                          borderRadius: '6px',
                          fontSize: '0.75rem',
                          color: '#312e81',
                          lineHeight: 1.4,
                        }}
                      >
                        An API key lets this app use Google Gemini through your Google account.
                      </div>
                    )}
                  </div>
                </div>

                <div style={{ marginTop: '1.5rem', borderTop: '1px solid var(--border-subtle)', paddingTop: '0.85rem' }}>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    style={{ width: '100%', fontSize: '0.875rem', padding: '0.55rem', fontWeight: 600 }}
                    onClick={() => setModalView('setup')}
                  >
                    View setup ➔
                  </button>
                </div>
              </div>
            </div>

            {/* Footer with unobtrusive Security & Privacy link */}
            <footer
              style={{
                marginTop: '1.5rem',
                borderTop: '1px solid var(--border-subtle)',
                paddingTop: '0.85rem',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <button
                type="button"
                className="btn btn-ghost"
                style={{ fontSize: '0.8rem', color: '#4f46e5', padding: '0.2rem 0' }}
                onClick={() => {
                  onClose();
                  onOpenSecurityPage();
                }}
              >
                Security &amp; privacy details ➔
              </button>
            </footer>
          </>
        ) : (
          /* =========================================================================
             FOCUSED SETUP VIEW (Milestone 1: Connection Check Increment)
             ========================================================================= */
          <div role="region" aria-label="Google Gemini API setup view">
            <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <button
                type="button"
                className="btn btn-ghost"
                style={{ fontSize: '0.85rem', color: '#4f46e5', padding: '0.25rem 0.5rem', fontWeight: 600 }}
                onClick={handleBackToCards}
              >
                ◀ Back to welcome
              </button>

              <button
                type="button"
                className="btn btn-ghost"
                style={{ padding: '0.25rem 0.5rem', fontSize: '1.2rem', lineHeight: 1 }}
                onClick={handleModalClose}
                aria-label="Close modal"
              >
                ✕
              </button>
            </header>

            <div style={{ marginBottom: '1.25rem' }}>
              <h2 style={{ fontSize: '1.35rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                Set up Google Gemini
              </h2>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                Connect your Google account to optimize your profile with your own credentials.
              </p>
            </div>

            {/* Unavailability Disclosure */}
            <div
              style={{
                padding: '0.75rem 1rem',
                backgroundColor: '#fffbeb',
                border: '1px solid #fef3c7',
                borderRadius: '8px',
                marginBottom: '1rem',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                <span style={{ color: '#b45309', fontWeight: 700 }}>ⓘ</span>
                <strong style={{ fontSize: '0.85rem', color: '#92400e' }}>
                  Personal optimization is not available yet
                </strong>
              </div>
              <p style={{ fontSize: '0.8rem', color: '#78350f', lineHeight: 1.45, margin: 0 }}>
                This check only verifies connection to Google&apos;s API and discovers available models. Personal profile generation remains unavailable in this preview.
              </p>
            </div>

            {/* Pre-Test Disclosure (Agreed Plain Language) */}
            <div
              style={{
                padding: '0.65rem 0.85rem',
                backgroundColor: '#f0fdf4',
                border: '1px solid #bbf7d0',
                borderRadius: '6px',
                marginBottom: '1.25rem',
                fontSize: '0.8rem',
                color: '#166534',
                lineHeight: 1.4,
              }}
            >
              <strong>Privacy check:</strong> This check sends your key to Google. It does not send your CV, LinkedIn information, or job descriptions.
            </div>

            {/* API Key Input Field */}
            <div style={{ marginBottom: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '0.35rem' }}>
                <label
                  htmlFor="gemini-api-key-input"
                  style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-primary)' }}
                >
                  Google Gemini API key
                </label>
                {apiKey && (
                  <button
                    type="button"
                    className="btn btn-ghost"
                    style={{ fontSize: '0.75rem', color: '#dc2626', padding: 0 }}
                    onClick={handleClearKey}
                  >
                    Clear key
                  </button>
                )}
              </div>

              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <input
                  id="gemini-api-key-input"
                  type={showPassword ? 'text' : 'password'}
                  value={apiKey}
                  onChange={(e) => handleKeyChange(e.target.value)}
                  placeholder="Paste your Gemini API key here..."
                  aria-label="Google Gemini API key input"
                  autoComplete="off"
                  spellCheck={false}
                  style={{
                    flex: 1,
                    padding: '0.625rem 0.75rem',
                    borderRadius: '6px',
                    border: '1px solid #cbd5e1',
                    backgroundColor: '#ffffff',
                    color: 'var(--text-primary)',
                    fontSize: '0.85rem',
                  }}
                />
                <button
                  type="button"
                  className="btn btn-secondary"
                  style={{ fontSize: '0.8rem', padding: '0.5rem 0.75rem' }}
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide API key' : 'Show API key'}
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>

              <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.65rem' }}>
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={!apiKey.trim() || isTesting}
                  onClick={handleTestConnection}
                  style={{
                    flex: 1,
                    fontSize: '0.85rem',
                    padding: '0.625rem',
                    fontWeight: 600,
                    opacity: !apiKey.trim() || isTesting ? 0.6 : 1,
                    cursor: !apiKey.trim() || isTesting ? 'not-allowed' : 'pointer',
                  }}
                >
                  {isTesting ? 'Checking connection...' : 'Test connection ➔'}
                </button>

                {isTesting && (
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={handleCancelCheck}
                    style={{ fontSize: '0.85rem', padding: '0.625rem 1rem', color: '#dc2626' }}
                  >
                    Cancel check
                  </button>
                )}
              </div>
            </div>

            {/* Status Messages */}
            {checkStatus === 'success' && (
              <div
                role="status"
                style={{
                  padding: '0.75rem',
                  backgroundColor: '#f0fdf4',
                  border: '1px solid #86efac',
                  borderRadius: '6px',
                  marginBottom: '1rem',
                  fontSize: '0.82rem',
                  color: '#166534',
                  lineHeight: 1.45,
                }}
              >
                <div style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: '0.25rem', color: '#14532d' }}>
                  ✓ Connection Verified
                </div>
                <p style={{ margin: '0 0 0.5rem 0', color: '#166534' }}>
                  Connection check succeeded. Direct TLS connection to Google Gemini confirmed.
                </p>

                {/* AI Model (Auto-Selected) Card */}
                {(() => {
                  const resolvedModel = resolveDefaultModel(discoveredModels);
                  return (
                    <div
                      style={{
                        marginTop: '0.75rem',
                        marginBottom: '0.85rem',
                        padding: '0.75rem 0.85rem',
                        backgroundColor: '#ffffff',
                        border: '1px solid #bbf7d0',
                        borderRadius: '6px',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
                        <div>
                          <span style={{ fontSize: '0.7rem', fontWeight: 700, color: '#15803d', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                            AI Model (Auto-Selected)
                          </span>
                          <div style={{ fontSize: '0.92rem', fontWeight: 700, color: '#0f172a', marginTop: '0.15rem' }}>
                            {resolvedModel.displayName}
                          </div>
                        </div>
                        <span
                          style={{
                            fontSize: '0.7rem',
                            padding: '0.2rem 0.5rem',
                            borderRadius: '9999px',
                            backgroundColor: '#dcfce7',
                            color: '#15803d',
                            fontWeight: 600,
                          }}
                        >
                          Cost-Effective Default
                        </span>
                      </div>
                      <p style={{ fontSize: '0.74rem', color: '#475569', margin: '0.4rem 0 0 0', lineHeight: 1.4 }}>
                        <strong>Pricing guidance:</strong> {resolvedModel.pricingNote}. Usage limits and charges apply according to your Google account plan.
                      </p>
                    </div>
                  );
                })()}

                {onProceedToPersonalAnalysis && (
                  <button
                    type="button"
                    className="btn btn-primary"
                    style={{
                      width: '100%',
                      fontSize: '0.85rem',
                      padding: '0.6rem',
                      fontWeight: 600,
                    }}
                    onClick={() => {
                      onProceedToPersonalAnalysis(apiKey, discoveredModels);
                      onClose();
                    }}
                  >
                    Proceed to analysis ➔
                  </button>
                )}
              </div>
            )}

            {checkStatus === 'error' && (
              <div
                role="alert"
                style={{
                  padding: '0.75rem',
                  backgroundColor: '#fef2f2',
                  border: '1px solid #fca5a5',
                  borderRadius: '6px',
                  marginBottom: '1rem',
                  fontSize: '0.82rem',
                  color: '#991b1b',
                  lineHeight: 1.45,
                }}
              >
                <div style={{ fontWeight: 600, marginBottom: '0.25rem' }}>✕ Connection Check Failed</div>
                <p style={{ margin: 0 }}>{statusMessage}</p>
              </div>
            )}

            {checkStatus === 'cancelled' && (
              <div
                role="status"
                style={{
                  padding: '0.65rem',
                  backgroundColor: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  borderRadius: '6px',
                  marginBottom: '1rem',
                  fontSize: '0.8rem',
                  color: '#475569',
                }}
              >
                {statusMessage}
              </div>
            )}

            {/* Guidance Steps & External Links */}
            <div
              style={{
                backgroundColor: '#f8fafc',
                border: '1px solid #e2e8f0',
                borderRadius: '8px',
                padding: '0.85rem 1rem',
                marginBottom: '1.25rem',
              }}
            >
              <h4 style={{ fontSize: '0.82rem', fontWeight: 600, color: '#0f172a', marginBottom: '0.35rem' }}>
                How to get your API key:
              </h4>
              <ol style={{ fontSize: '0.78rem', color: '#475569', paddingLeft: '1.25rem', lineHeight: 1.5, margin: '0 0 0.5rem 0' }}>
                <li>Open Google AI Studio with your personal or work Google account.</li>
                <li>Click <strong>Get API key</strong> and create a key in a Google Cloud project.</li>
                <li>Paste it here to check connection and view available models.</li>
              </ol>

              <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                <a
                  href="https://aistudio.google.com/apikey"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ fontSize: '0.78rem', color: '#4f46e5', textDecoration: 'underline', fontWeight: 600 }}
                >
                  Get a key in Google AI Studio ↗
                </a>
                <a
                  href="https://ai.google.dev/gemini-api/docs/api-key"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ fontSize: '0.78rem', color: '#4f46e5', textDecoration: 'underline' }}
                >
                  Official Setup Guide ↗
                </a>
              </div>
            </div>

            {/* Residual Risk Notice (Agreed Invariant) */}
            <div style={{ fontSize: '0.72rem', color: '#64748b', lineHeight: 1.45, display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
              <p style={{ margin: 0 }}>
                <strong>Usage charges &amp; limits:</strong> Google usage charges and limits apply according to your Google AI Studio plan and quota.
              </p>
              <p style={{ margin: 0 }}>
                <strong>Prototype session lifetime:</strong> Your key is held in browser memory for this session only and discarded on refresh or closing. This is a local prototype check and does not represent public production readiness.
              </p>
            </div>

            {/* Setup Footer */}
            <footer style={{ marginTop: '1.25rem', borderTop: '1px solid var(--border-subtle)', paddingTop: '0.75rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <button
                type="button"
                className="btn btn-ghost"
                style={{ fontSize: '0.8rem', color: '#4f46e5', padding: '0.2rem 0' }}
                onClick={() => {
                  onClose();
                  onOpenSecurityPage();
                }}
              >
                Full security &amp; privacy details ➔
              </button>
              <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                Session memory lifetime
              </span>
            </footer>
          </div>
        )}
      </div>
    </div>
  );
};

export default LandingGateModal;

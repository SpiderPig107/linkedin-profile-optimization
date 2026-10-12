import React, { useState } from 'react';

export interface SecurityPrivacyPageProps {
  onBack: () => void;
  onClearSession: () => void;
}

export const SecurityPrivacyPage: React.FC<SecurityPrivacyPageProps> = ({
  onBack,
  onClearSession,
}) => {
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  return (
    <main
      style={{
        maxWidth: '760px',
        margin: '2rem auto',
        padding: '2rem',
        backgroundColor: '#ffffff',
        borderRadius: '12px',
        border: '1px solid #e2e8f0',
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)',
      }}
    >
      {/* Top Bar */}
      <div style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={onBack}
          style={{ fontSize: '0.85rem' }}
        >
          ◀ Back to welcome
        </button>

        <span
          style={{
            fontSize: '0.75rem',
            padding: '0.2rem 0.6rem',
            borderRadius: '9999px',
            backgroundColor: '#eef2ff',
            color: '#4338ca',
            fontWeight: 600,
          }}
        >
          Preview Information
        </span>
      </div>

      {/* Header */}
      <header style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.65rem', fontWeight: 700, color: '#0f172a', marginBottom: '0.75rem' }}>
          Your information and privacy
        </h1>

        {/* Compact Preview Notice */}
        <div
          style={{
            padding: '0.85rem 1rem',
            backgroundColor: '#f8fafc',
            border: '1px solid #e2e8f0',
            borderRadius: '8px',
            fontSize: '0.85rem',
            color: '#334155',
            lineHeight: 1.5,
          }}
        >
          <strong style={{ color: '#1e293b', display: 'block', marginBottom: '0.25rem' }}>
            You’re using a preview.
          </strong>
          <div>The sample demo and document preview do not use live AI.</div>
          <div>Personal profile optimization with Google Gemini is not available yet.</div>
        </div>
      </header>

      {/* 4 Bounded Q&A Sections */}
      <section style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', marginBottom: '2rem' }}>
        {/* Question 1 */}
        <div style={{ padding: '1.15rem 1.25rem', backgroundColor: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
          <h2 style={{ fontSize: '1.05rem', fontWeight: 600, color: '#0f172a', marginBottom: '0.5rem' }}>
            Are my documents sent anywhere?
          </h2>
          <p style={{ fontSize: '0.88rem', color: '#475569', lineHeight: 1.55, marginBottom: '0.65rem' }}>
            During this preview, your imported CV and LinkedIn information are processed in your browser. They are not sent to Google or our servers for analysis.
          </p>
          <p style={{ fontSize: '0.88rem', color: '#475569', lineHeight: 1.55, margin: 0 }}>
            When live AI becomes available, the information needed to optimize your profile will be sent directly to Google.
          </p>
        </div>

        {/* Question 2 */}
        <div style={{ padding: '1.15rem 1.25rem', backgroundColor: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
          <h2 style={{ fontSize: '1.05rem', fontWeight: 600, color: '#0f172a', marginBottom: '0.5rem' }}>
            Do you keep my information?
          </h2>
          <p style={{ fontSize: '0.88rem', color: '#475569', lineHeight: 1.55, marginBottom: '0.65rem' }}>
            The app does not save your imported documents or working profile for a future visit.
          </p>
          <p style={{ fontSize: '0.88rem', color: '#475569', lineHeight: 1.55, margin: 0 }}>
            Refreshing or closing the page resets your progress. It does not delete the original documents on your computer or text you have already copied.
          </p>
        </div>

        {/* Question 3 */}
        <div style={{ padding: '1.15rem 1.25rem', backgroundColor: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
          <h2 style={{ fontSize: '1.05rem', fontWeight: 600, color: '#0f172a', marginBottom: '0.5rem' }}>
            How will my API key be used?
          </h2>
          <p style={{ fontSize: '0.88rem', color: '#475569', lineHeight: 1.55, marginBottom: '0.65rem' }}>
            An API key lets the app use Google Gemini through your Google account.
          </p>
          <p style={{ fontSize: '0.88rem', color: '#475569', lineHeight: 1.55, margin: 0 }}>
            The planned setup keeps your key only during your current visit and does not send it to our servers. This will be checked before live AI is enabled.
          </p>
        </div>

        {/* Question 4 */}
        <div style={{ padding: '1.15rem 1.25rem', backgroundColor: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
          <h2 style={{ fontSize: '1.05rem', fontWeight: 600, color: '#0f172a', marginBottom: '0.5rem' }}>
            Could I be charged?
          </h2>
          <p style={{ fontSize: '0.88rem', color: '#475569', lineHeight: 1.55, marginBottom: '0.65rem' }}>
            The preview does not make AI requests.
          </p>
          <p style={{ fontSize: '0.88rem', color: '#475569', lineHeight: 1.55, marginBottom: '0.85rem' }}>
            When you use live AI, Google’s usage limits and charges may apply to your account. You can manage your key and usage in Google AI Studio.
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', fontSize: '0.85rem' }}>
            <div>
              •{' '}
              <a
                href="https://ai.google.dev/gemini-api/terms"
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: '#4f46e5', textDecoration: 'underline' }}
              >
                Google’s data-use terms ↗
              </a>
            </div>
            <div>
              •{' '}
              <a
                href="https://aistudio.google.com/apikey"
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: '#4f46e5', textDecoration: 'underline' }}
              >
                Manage your Google API key in Google AI Studio ↗
              </a>
            </div>
          </div>
        </div>

        {/* Collapsed Secondary Details Section */}
        <details
          style={{
            padding: '0.85rem 1.25rem',
            backgroundColor: '#ffffff',
            borderRadius: '8px',
            border: '1px solid #cbd5e1',
            fontSize: '0.85rem',
            color: '#334155',
          }}
        >
          <summary style={{ fontWeight: 600, cursor: 'pointer', color: '#1e293b' }}>
            More details
          </summary>
          <div style={{ marginTop: '0.85rem', lineHeight: 1.55, display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <p style={{ margin: 0 }}>
              <strong>Google Terms:</strong> Google handles information sent for analysis under its own terms.
            </p>
            <p style={{ margin: 0 }}>
              <strong>Prior Requests:</strong> Closing the app resets current progress, but does not delete information that was already sent to Google during a previous live request.
            </p>
            <p style={{ margin: 0 }}>
              <strong>Device &amp; Browser Safety:</strong> Use a trusted browser profile and device free from malicious software or unauthorized extensions.
            </p>
            <p style={{ margin: 0 }}>
              <strong>Planned Credential Handling (Awaiting Implementation &amp; Testing):</strong> Future API-key handling is planned and awaiting implementation and independent security testing—it is not yet active or verified in this preview. In the planned architecture, requests will dispatch directly from your browser to <code>https://generativelanguage.googleapis.com</code> using standard TLS encryption, with keys held only in temporary component memory during your visit rather than persistent storage.
            </p>
          </div>
        </details>
      </section>

      {/* Footer Navigation */}
      <footer style={{ borderTop: '1px solid #e2e8f0', paddingTop: '1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
        <button
          type="button"
          className="btn btn-primary"
          onClick={onBack}
        >
          ◀ Back to welcome
        </button>

        {showClearConfirm ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ fontSize: '0.8rem', color: '#b91c1c' }}>Clear all session data?</span>
            <button
              type="button"
              className="btn btn-secondary"
              style={{ color: '#b91c1c', borderColor: '#fca5a5' }}
              onClick={() => {
                setShowClearConfirm(false);
                onClearSession();
              }}
            >
              Confirm clear
            </button>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => setShowClearConfirm(false)}
            >
              Cancel
            </button>
          </div>
        ) : (
          <button
            type="button"
            className="btn btn-ghost"
            style={{ color: '#b91c1c', fontSize: '0.85rem' }}
            onClick={() => setShowClearConfirm(true)}
          >
            Clear session
          </button>
        )}
      </footer>
    </main>
  );
};

export default SecurityPrivacyPage;

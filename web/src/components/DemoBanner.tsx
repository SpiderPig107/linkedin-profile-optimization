import React, { useState } from 'react';

export interface DemoBannerProps {
  onRestartDemo: () => void;
  onExitDemo: () => void;
  onSwitchToByok: () => void;
  isPersonalMode?: boolean;
}

export const DemoBanner: React.FC<DemoBannerProps> = ({
  onRestartDemo,
  onExitDemo,
  onSwitchToByok,
  isPersonalMode,
}) => {
  const [showRestartConfirm, setShowRestartConfirm] = useState(false);
  const [showExitConfirm, setShowExitConfirm] = useState(false);

  return (
    <aside
      aria-label="Demo mode indicator"
      style={{
        backgroundColor: '#eef2ff',
        borderBottom: '1px solid #c7d2fe',
        color: '#312e81',
        padding: '0.625rem 1rem',
        fontSize: '0.85rem',
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '0.75rem',
        position: 'sticky',
        top: 0,
        zIndex: 50,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <span
          style={{
            display: 'inline-block',
            width: '8px',
            height: '8px',
            borderRadius: '50%',
            backgroundColor: isPersonalMode ? '#0284c7' : '#4f46e5',
          }}
        />
        <strong style={{ fontWeight: 600 }}>
          {isPersonalMode
            ? 'Personal import preview · No AI processing'
            : 'Demo mode · Sample: Alex Rivera · No live AI'}
        </strong>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
        {showRestartConfirm ? (
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
            <span style={{ fontSize: '0.8rem', color: '#4338ca' }}>Reset to Step 1.1?</span>
            <button
              type="button"
              className="btn btn-secondary"
              style={{ padding: '0.2rem 0.5rem', fontSize: '0.75rem' }}
              onClick={() => {
                setShowRestartConfirm(false);
                onRestartDemo();
              }}
            >
              Confirm
            </button>
            <button
              type="button"
              className="btn btn-ghost"
              style={{ padding: '0.2rem 0.4rem', fontSize: '0.75rem' }}
              onClick={() => setShowRestartConfirm(false)}
            >
              Cancel
            </button>
          </span>
        ) : (
          <button
            type="button"
            className="btn btn-secondary"
            style={{ padding: '0.25rem 0.625rem', fontSize: '0.8rem' }}
            onClick={() => setShowRestartConfirm(true)}
            title="Reset demo progress back to Step 1.1"
          >
            ↺ Restart demo
          </button>
        )}

        {showExitConfirm ? (
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
            <span style={{ fontSize: '0.8rem', color: '#4338ca' }}>Return to welcome?</span>
            <button
              type="button"
              className="btn btn-secondary"
              style={{ padding: '0.2rem 0.5rem', fontSize: '0.75rem' }}
              onClick={() => {
                setShowExitConfirm(false);
                onExitDemo();
              }}
            >
              Confirm
            </button>
            <button
              type="button"
              className="btn btn-ghost"
              style={{ padding: '0.2rem 0.4rem', fontSize: '0.75rem' }}
              onClick={() => setShowExitConfirm(false)}
            >
              Cancel
            </button>
          </span>
        ) : (
          <button
            type="button"
            className="btn btn-ghost"
            style={{ padding: '0.25rem 0.625rem', fontSize: '0.8rem' }}
            onClick={() => setShowExitConfirm(true)}
            title="Exit demo mode and return to welcome screen"
          >
            ✕ Exit demo
          </button>
        )}

        <button
          type="button"
          className="btn btn-primary"
          style={{ padding: '0.25rem 0.625rem', fontSize: '0.8rem' }}
          onClick={onSwitchToByok}
          title="Switch to your own Gemini API key"
        >
          🔑 Use my own API key
        </button>
      </div>
    </aside>
  );
};

export default DemoBanner;

import { useMemo } from 'react';
import { runAntiAILinter, LintViolation } from '../engines/antiAILinter';

export interface InteractiveLinterBadgeProps {
  text: string;
  onApplyFix?: (original: string, replacement: string) => void;
}

export default function InteractiveLinterBadge({ text, onApplyFix }: InteractiveLinterBadgeProps): JSX.Element {
  const lintResult = useMemo(() => runAntiAILinter(text), [text]);

  if (lintResult.passed) {
    return (
      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.25rem' }}>
        <span className="pill pill-success" title="Checked against 18 AI clichés and synthetic syntax patterns">
          ✓ 100% Human Prose
        </span>
        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>0 robotic clichés</span>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.375rem', marginTop: '0.375rem' }}>
      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
        <span className="pill pill-warning">
          ⚠️ {lintResult.violations.length} Cliché {lintResult.violations.length === 1 ? 'Tell' : 'Tells'} Detected
        </span>
        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Score: {lintResult.score}%</span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', marginTop: '0.125rem' }}>
        {lintResult.violations.map((violation: LintViolation, idx: number) => {
          const firstSuggestion = violation.suggestion
            ? violation.suggestion.replace('Consider replacing with: ', '').split(',')[0].trim()
            : null;

          return (
            <div
              key={idx}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '0.375rem 0.625rem',
                backgroundColor: 'hsla(38, 92%, 50%, 0.08)',
                border: '1px solid hsla(38, 92%, 50%, 0.25)',
                borderRadius: '6px',
                fontSize: '0.8rem',
              }}
            >
              <span style={{ color: 'var(--text-primary)' }}>
                {violation.message}{' '}
                {violation.suggestion && (
                  <span style={{ color: 'var(--text-secondary)' }}>({violation.suggestion})</span>
                )}
              </span>

              {onApplyFix && firstSuggestion && (
                <button
                  type="button"
                  className="btn btn-secondary"
                  style={{ padding: '0.15rem 0.5rem', fontSize: '0.75rem', height: '24px' }}
                  onClick={() => onApplyFix(violation.match, firstSuggestion)}
                  title={`Replace "${violation.match}" with "${firstSuggestion}"`}
                >
                  Use &quot;{firstSuggestion}&quot;
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

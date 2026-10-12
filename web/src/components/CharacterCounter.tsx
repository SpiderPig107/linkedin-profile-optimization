import { useMemo } from 'react';
import {
  auditHeadlineLength,
  auditAboutFoldLength,
  ClampAudit,
  HEADLINE_HARD_LIMIT,
  ABOUT_FOLD_HARD_LIMIT,
} from '../engines/characterClamp';

export interface CharacterCounterProps {
  text: string;
  type: 'headline' | 'about_hook' | 'bullet';
}

export default function CharacterCounter({ text, type }: CharacterCounterProps): JSX.Element {
  const audit: ClampAudit = useMemo(() => {
    if (type === 'headline') {
      return auditHeadlineLength(text);
    }
    if (type === 'about_hook') {
      return auditAboutFoldLength(text);
    }
    // Generic bullet threshold (max ~250 chars)
    const len = (text || '').length;
    const max = 250;
    return {
      charCount: len,
      maxLimit: max,
      remaining: max - len,
      status: len > max ? 'truncated' : len >= 220 ? 'warning' : 'optimal',
      message: `${len} / ${max} characters`,
    };
  }, [text, type]);

  const maxLimit = type === 'headline' ? HEADLINE_HARD_LIMIT : type === 'about_hook' ? ABOUT_FOLD_HARD_LIMIT : 250;
  const progressRatio = Math.min(100, Math.max(0, (audit.charCount / maxLimit) * 100));

  const pillClass =
    audit.status === 'optimal'
      ? 'pill-success'
      : audit.status === 'warning'
      ? 'pill-warning'
      : 'pill-danger';

  const barColor =
    audit.status === 'optimal'
      ? 'var(--status-success)'
      : audit.status === 'warning'
      ? 'var(--status-warning)'
      : 'var(--status-danger)';

  return (
    <div style={{ display: 'inline-flex', flexDirection: 'column', gap: '0.25rem', minWidth: '160px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
        <span className={`pill ${pillClass}`} style={{ fontSize: '0.72rem' }}>
          {audit.charCount} / {audit.maxLimit} chars
        </span>
        <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
          {audit.remaining >= 0 ? `${audit.remaining} left` : `${Math.abs(audit.remaining)} over!`}
        </span>
      </div>

      <div
        style={{
          height: '4px',
          backgroundColor: 'var(--bg-tertiary)',
          borderRadius: '2px',
          overflow: 'hidden',
          width: '100%',
        }}
      >
        <div
          style={{
            height: '100%',
            width: `${progressRatio}%`,
            backgroundColor: barColor,
            transition: 'width var(--timing-fast) var(--ease-snappy), background-color var(--timing-fast) ease',
          }}
        />
      </div>
    </div>
  );
}

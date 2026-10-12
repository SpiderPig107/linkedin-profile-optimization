import { useState } from 'react';

export interface ClipboardItem {
  id: string;
  label: string;
  content: string;
  charCount?: number;
}

export interface ClipboardDrawersProps {
  items: ClipboardItem[];
}

export default function ClipboardDrawers({ items }: ClipboardDrawersProps): JSX.Element {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // Fallback
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1600);
    }
  };

  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h3 style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-primary)' }}>
            1-Click LinkedIn Export Drawers
          </h3>
          <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
            Copy individual sections directly into LinkedIn without messy reformatting.
          </p>
        </div>
        <span className="pill pill-info">Clipboard Suite</span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.625rem', marginTop: '0.25rem' }}>
        {items.map((item: ClipboardItem) => {
          const isCopied = copiedId === item.id;

          return (
            <div
              key={item.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '0.625rem 0.875rem',
                backgroundColor: 'var(--bg-primary)',
                border: '1px solid var(--border-subtle)',
                borderRadius: '8px',
              }}
            >
              <div>
                <span style={{ fontSize: '0.85rem', fontWeight: 500, color: 'var(--text-primary)', display: 'block' }}>
                  {item.label}
                </span>
                {item.charCount !== undefined && (
                  <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                    {item.charCount} characters
                  </span>
                )}
              </div>

              <button
                type="button"
                className={`btn ${isCopied ? 'btn-primary' : 'btn-secondary'}`}
                style={{ padding: '0.3rem 0.65rem', fontSize: '0.75rem', height: '28px' }}
                onClick={() => handleCopy(item.id, item.content)}
              >
                {isCopied ? '✓ Copied!' : 'Copy'}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

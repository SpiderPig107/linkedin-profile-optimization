import React, { useState } from 'react';
import './UniversalAccordion.css';

export interface AccordionRoleItem {
  id: string;
  roleTitle: string;
  companyName: string;
  tenure: string;
  isApproved: boolean;
  content: React.ReactNode;
}

export interface UniversalAccordionProps {
  items: AccordionRoleItem[];
  onApproveRole?: (id: string) => void;
}

export default function UniversalAccordion({ items, onApproveRole }: UniversalAccordionProps): JSX.Element {
  // Single-expanded invariant: track strictly one open ID at a time
  const [expandedId, setExpandedId] = useState<string>(items[0]?.id || '');

  const handleToggle = (id: string) => {
    // If clicking the currently open item, toggle it off; otherwise open this one and close others
    setExpandedId((prev) => (prev === id ? '' : id));
  };

  const handleApproveAndAdvance = (currentId: string) => {
    if (onApproveRole) {
      onApproveRole(currentId);
    }
    // Find next pending or subsequent item to advance to
    const currentIndex = items.findIndex((i) => i.id === currentId);
    if (currentIndex >= 0 && currentIndex < items.length - 1) {
      setExpandedId(items[currentIndex + 1].id);
    }
  };

  return (
    <div className="accordion-container">
      {items.map((item: AccordionRoleItem) => {
        const isExpanded = expandedId === item.id;
        const statusBadge = item.isApproved ? (
          <span className="pill pill-success">✓ Approved</span>
        ) : isExpanded ? (
          <span className="pill pill-info">Active Edit</span>
        ) : (
          <span className="pill pill-neutral">Pending Review</span>
        );

        return (
          <div
            key={item.id}
            className={`accordion-item ${isExpanded ? 'is-expanded' : ''} ${item.isApproved ? 'is-approved' : ''}`}
          >
            <button
              type="button"
              className="accordion-header"
              onClick={() => handleToggle(item.id)}
              aria-expanded={isExpanded}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <span style={{ fontWeight: 600, fontSize: '0.95rem', color: 'var(--text-primary)' }}>
                  {item.roleTitle}
                </span>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                  @ {item.companyName}
                </span>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>({item.tenure})</span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                {statusBadge}
                <svg
                  className="accordion-chevron"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                </svg>
              </div>
            </button>

            {isExpanded && (
              <div className="accordion-body">
                <div style={{ marginTop: '0.5rem', marginBottom: '1rem' }}>{item.content}</div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', borderTop: '1px solid var(--border-subtle)', paddingTop: '0.75rem' }}>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => handleApproveAndAdvance(item.id)}
                  >
                    ✓ Approve &amp; Next Role
                  </button>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

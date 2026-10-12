import { useState } from 'react';

export interface LinkedInProfilePreviewProps {
  fullName: string;
  headline: string;
  location: string;
  aboutText: string;
  top5Skills: string[];
  roles: {
    id: string;
    roleTitle: string;
    companyName: string;
    tenure: string;
    bullets: string[];
    isHonestOmission?: boolean;
  }[];
  education: {
    id: string;
    title: string;
    institution: string;
    year: string;
  }[];
}

export default function LinkedInProfilePreview({
  fullName,
  headline,
  location,
  aboutText,
  top5Skills,
  roles,
  education,
}: LinkedInProfilePreviewProps): JSX.Element {
  const [isAboutExpanded, setIsAboutExpanded] = useState<boolean>(false);
  const foldCutoff = 300;
  const isAboutLong = aboutText.length > foldCutoff;

  const displayedAbout =
    !isAboutExpanded && isAboutLong
      ? aboutText.slice(0, foldCutoff).trim() + '...'
      : aboutText;

  const initials = fullName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase();

  return (
    <div
      style={{
        backgroundColor: 'var(--bg-secondary)',
        border: '1px solid var(--border-subtle)',
        borderRadius: '12px',
        overflow: 'hidden',
        boxShadow: 'var(--shadow-md)',
      }}
    >
      {/* LinkedIn Cover Banner */}
      <div
        style={{
          height: '110px',
          background: 'linear-gradient(135deg, #0a66c2 0%, #004182 50%, #1d2226 100%)',
          position: 'relative',
        }}
      >
        <span
          style={{
            position: 'absolute',
            top: '12px',
            right: '16px',
            backgroundColor: 'rgba(0,0,0,0.5)',
            color: '#fff',
            fontSize: '0.72rem',
            padding: '2px 8px',
            borderRadius: '4px',
            fontWeight: 500,
          }}
        >
          LinkedIn Live Preview
        </span>
      </div>

      <div style={{ padding: '0 1.5rem 1.5rem', position: 'relative' }}>
        {/* Profile Avatar */}
        <div
          style={{
            width: '84px',
            height: '84px',
            borderRadius: '50%',
            backgroundColor: 'var(--bg-tertiary)',
            border: '4px solid var(--bg-secondary)',
            marginTop: '-42px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '1.5rem',
            fontWeight: 700,
            color: 'var(--accent-primary)',
            boxShadow: 'var(--shadow-sm)',
          }}
        >
          {initials || 'ME'}
        </div>

        {/* Intro Block */}
        <div style={{ marginTop: '0.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <h3 style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>
              {fullName || 'Candidate Name'}
            </h3>
            <span style={{ fontSize: '0.75rem', color: '#0a66c2', fontWeight: 600 }}>• 1st</span>
          </div>

          <p
            style={{
              fontSize: '0.92rem',
              color: 'var(--text-primary)',
              marginTop: '0.35rem',
              lineHeight: 1.4,
              fontWeight: 500,
            }}
          >
            {headline || 'Search-Calibrated Target Role Headline | Scale Metric | Core Tech Stack'}
          </p>

          <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
            {location || 'Location'} •{' '}
            <span style={{ color: '#0a66c2', fontWeight: 600 }}>500+ connections</span>
          </p>

          {/* Top 5 Pinned Skills Pill Row */}
          {top5Skills && top5Skills.length > 0 && (
            <div style={{ marginTop: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Top 5 Pinned Skills:
              </span>
              {top5Skills.map((skill, idx) => (
                <span key={idx} className="pill pill-info" style={{ fontSize: '0.72rem', padding: '0.2rem 0.5rem' }}>
                  {skill}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* About Section Block */}
        <div style={{ marginTop: '1.25rem', borderTop: '1px solid var(--border-subtle)', paddingTop: '1rem' }}>
          <h4 style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>
            About
          </h4>
          <p
            style={{
              fontSize: '0.85rem',
              color: 'var(--text-secondary)',
              lineHeight: 1.5,
              whiteSpace: 'pre-line',
            }}
          >
            {displayedAbout || 'Executive about section narrative...'}
          </p>
          {isAboutLong && (
            <button
              type="button"
              className="btn btn-ghost"
              style={{
                padding: '0.2rem 0.4rem',
                fontSize: '0.78rem',
                color: '#0a66c2',
                fontWeight: 600,
                marginTop: '0.25rem',
              }}
              onClick={() => setIsAboutExpanded((prev) => !prev)}
            >
              {isAboutExpanded ? 'Show less ▲' : '...see more ▼'}
            </button>
          )}
        </div>

        {/* Experience Section Block */}
        <div style={{ marginTop: '1.25rem', borderTop: '1px solid var(--border-subtle)', paddingTop: '1rem' }}>
          <h4 style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.75rem' }}>
            Experience
          </h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {roles && roles.length > 0 ? (
              roles.map((role) => (
                <div key={role.id} style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <strong style={{ fontSize: '0.88rem', color: 'var(--text-primary)' }}>
                        {role.roleTitle}
                      </strong>
                      {role.isHonestOmission && (
                        <span className="pill pill-neutral" style={{ fontSize: '0.65rem' }}>
                          Honest Omission Clean
                        </span>
                      )}
                    </div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{role.tenure}</span>
                  </div>
                  <span style={{ fontSize: '0.8rem', color: 'var(--accent-primary)', fontWeight: 500 }}>
                    {role.companyName}
                  </span>
                  <ul style={{ margin: '0.35rem 0 0 1.25rem', padding: 0, fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.45 }}>
                    {role.bullets.map((b, bIdx) => (
                      <li key={bIdx} style={{ marginBottom: '0.35rem' }}>
                        {b}
                      </li>
                    ))}
                  </ul>
                </div>
              ))
            ) : (
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>No experience entries generated yet.</p>
            )}
          </div>
        </div>

        {/* Education Section Block */}
        {education && education.length > 0 && (
          <div style={{ marginTop: '1.25rem', borderTop: '1px solid var(--border-subtle)', paddingTop: '1rem' }}>
            <h4 style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>
              Education &amp; Certifications
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {education.map((edu) => (
                <div key={edu.id}>
                  <strong style={{ fontSize: '0.85rem', color: 'var(--text-primary)' }}>{edu.title}</strong>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                    {edu.institution} • {edu.year}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

import { useMemo } from 'react';
import { scoreXYZBullet, XYZAnalysis } from '../engines/xyzScorer';

export interface XYZScorerBadgeProps {
  bullet: string;
}

export default function XYZScorerBadge({ bullet }: XYZScorerBadgeProps): JSX.Element {
  const analysis: XYZAnalysis = useMemo(() => scoreXYZBullet(bullet), [bullet]);

  const scoreClass =
    analysis.score >= 90
      ? 'pill-success'
      : analysis.score >= 60
      ? 'pill-warning'
      : 'pill-danger';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.375rem', marginTop: '0.375rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '0.375rem' }}>
        <span className={`pill ${scoreClass}`} title="Google XYZ Composite Score">
          XYZ Score: {analysis.score}%
        </span>

        {analysis.hasActionVerb && (
          <span className="pill pill-info" title="Detected active impact verb">
            Action: &quot;{analysis.actionVerb}&quot;
          </span>
        )}

        {analysis.hasToolOrMethod && (
          <span className="pill pill-neutral" title="Tool or methodology detected">
            ✓ Tool/Method
          </span>
        )}

        {analysis.hasQuantifiedMetric && (
          <span className="pill pill-success" title="Verified numerical metric detected">
            ✓ Metric Verified
          </span>
        )}

        {analysis.hasQualitativeEscapeHatch && (
          <span className="pill pill-info" style={{ borderColor: 'var(--accent-primary)' }} title="Qualitative Escape Hatch deployed (No hallucinated numbers)">
            🛡️ Defensive Scope Tag
          </span>
        )}
      </div>

      {analysis.feedback.length > 0 && (
        <ul style={{ listStyle: 'none', paddingLeft: 0, margin: '0.2rem 0', fontSize: '0.75rem', color: 'var(--status-warning)' }}>
          {analysis.feedback.map((tip: string, idx: number) => (
            <li key={idx} style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
              <span>•</span>
              <span>{tip}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

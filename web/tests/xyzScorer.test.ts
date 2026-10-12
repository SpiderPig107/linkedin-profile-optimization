import { describe, it, expect } from 'vitest';
import { scoreXYZBullet } from '../src/engines/xyzScorer';

describe('xyzScorer Engine with Qualitative Escape Hatch', () => {
  it('should award 100 points for a complete Google XYZ bullet with quantified metric', () => {
    const bullet = 'Engineered distributed message queues using Go and Redis, reducing P99 latency by 73% under 10k RPS.';
    const result = scoreXYZBullet(bullet);
    expect(result.score).toBe(100);
    expect(result.hasActionVerb).toBe(true);
    expect(result.hasToolOrMethod).toBe(true);
    expect(result.hasQuantifiedMetric).toBe(true);
    expect(result.feedback).toHaveLength(0);
  });

  it('should accept Qualitative Metric Escape Hatch placeholder [Metric: ...]', () => {
    const bullet = 'Standardized sprint planning and agile backlog grooming using JIRA across cross-functional engineering teams [Metric: specify velocity improvement %].';
    const result = scoreXYZBullet(bullet);
    expect(result.score).toBe(100);
    expect(result.hasActionVerb).toBe(true);
    expect(result.hasToolOrMethod).toBe(true);
    expect(result.hasQualitativeEscapeHatch).toBe(true);
    expect(result.feedback).toHaveLength(0);
  });

  it('should penalize bullets that lack a quantified metric and lack an escape hatch', () => {
    const bullet = 'Responsible for maintaining microservices and helping engineers with bug fixes.';
    const result = scoreXYZBullet(bullet);
    expect(result.score).toBeLessThan(70);
    expect(result.hasQuantifiedMetric).toBe(false);
    expect(result.hasQualitativeEscapeHatch).toBe(false);
    expect(result.feedback.some((f) => f.includes('No measurable metric detected'))).toBe(true);
  });

  it('should flag passive responsibility phrasing ("Responsible for")', () => {
    const bullet = 'Responsible for managing database instances using MySQL.';
    const result = scoreXYZBullet(bullet);
    expect(result.hasActionVerb).toBe(false);
    expect(result.feedback.some((f) => f.includes('action verb'))).toBe(true);
  });

  it('should handle empty input cleanly', () => {
    const result = scoreXYZBullet('');
    expect(result.score).toBe(0);
    expect(result.feedback).toContain('Bullet point is empty.');
  });
});

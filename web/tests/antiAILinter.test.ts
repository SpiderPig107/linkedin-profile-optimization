import { describe, it, expect } from 'vitest';
import { runAntiAILinter } from '../src/engines/antiAILinter';

describe('antiAILinter Engine', () => {
  it('should pass cleanly with 100% score on active human prose', () => {
    const text = 'Engineered Go microservices handling 10k RPS and reduced P99 latency by 73% using Redis.';
    const result = runAntiAILinter(text);
    expect(result.passed).toBe(true);
    expect(result.violations).toHaveLength(0);
    expect(result.score).toBe(100);
  });

  it('should detect banned vocabulary tokens like "spearheaded" and "delved"', () => {
    const text = 'Spearheaded regional operations and delved into driver retention data.';
    const result = runAntiAILinter(text);
    expect(result.passed).toBe(false);
    expect(result.violations.length).toBeGreaterThanOrEqual(2);
    expect(result.violations.some((v) => v.match.toLowerCase() === 'spearheaded')).toBe(true);
    expect(result.violations.some((v) => v.match.toLowerCase() === 'delved')).toBe(true);
  });

  it('should detect negative parallelism pattern "not only X, but also Y"', () => {
    const text = 'Not only a data analyst, but also a strategic business partner driving change.';
    const result = runAntiAILinter(text);
    expect(result.passed).toBe(false);
    expect(result.violations.some((v) => v.type === 'banned_pattern')).toBe(true);
  });

  it('should detect copulative purple prose ("stands as a testament")', () => {
    const text = 'This operational turnaround stands as a clear signal of cross-functional alignment.';
    const result = runAntiAILinter(text);
    expect(result.passed).toBe(false);
    expect(result.violations.some((v) => v.match.toLowerCase() === 'stands as')).toBe(true);
  });

  it('should handle empty or whitespace-only strings gracefully', () => {
    expect(runAntiAILinter('').passed).toBe(true);
    expect(runAntiAILinter('   ').score).toBe(100);
  });
});

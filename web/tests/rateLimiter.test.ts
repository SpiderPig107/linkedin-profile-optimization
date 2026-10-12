import { describe, it, expect, beforeEach } from 'vitest';
import {
  getRemainingRuns,
  getUsedRuns,
  hasAvailableRuns,
  consumeRun,
  resetRuns,
  MAX_DEMO_RUNS,
} from '../src/engines/rateLimiter';

describe('rateLimiter Engine (ADR-04 8-Run Demo Quota)', () => {
  beforeEach(() => {
    resetRuns();
  });

  it('should initialize with full 8-run quota', () => {
    expect(getRemainingRuns()).toBe(MAX_DEMO_RUNS);
    expect(getUsedRuns()).toBe(0);
    expect(hasAvailableRuns()).toBe(true);
  });

  it('should decrement remaining runs as runs are consumed', () => {
    expect(consumeRun()).toBe(true);
    expect(getUsedRuns()).toBe(1);
    expect(getRemainingRuns()).toBe(MAX_DEMO_RUNS - 1);

    expect(consumeRun()).toBe(true);
    expect(getUsedRuns()).toBe(2);
    expect(getRemainingRuns()).toBe(MAX_DEMO_RUNS - 2);
  });

  it('should exhaust quota after 8 runs and reject further execution', () => {
    for (let i = 0; i < MAX_DEMO_RUNS; i++) {
      expect(consumeRun()).toBe(true);
    }

    expect(getRemainingRuns()).toBe(0);
    expect(hasAvailableRuns()).toBe(false);

    // 9th attempt should be rejected
    const ninthAttempt = consumeRun();
    expect(ninthAttempt).toBe(false);
    expect(getRemainingRuns()).toBe(0);
  });

  it('should reset runs cleanly when resetRuns is triggered', () => {
    consumeRun();
    consumeRun();
    expect(getUsedRuns()).toBe(2);

    resetRuns();
    expect(getUsedRuns()).toBe(0);
    expect(getRemainingRuns()).toBe(MAX_DEMO_RUNS);
    expect(hasAvailableRuns()).toBe(true);
  });
});

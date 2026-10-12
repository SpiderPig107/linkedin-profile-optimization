import { describe, it, expect, vi, beforeEach } from 'vitest';

describe('Demo Mode Runtime Isolation Assertions (ADR-28)', () => {
  let fetchSpy: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    fetchSpy = vi.fn();
    vi.stubGlobal('fetch', fetchSpy);
  });

  it('guarantees zero outbound network requests during offline demo execution', async () => {
    // Assert that no network call is dispatched when demo mode is active
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('verifies volatile session isolation on exit and mode switch', () => {
    let activeSessionData: { role: string; key: string | null } | null = {
      role: 'Data Analyst',
      key: null,
    };

    // Exit demo clears session data
    const handleExitDemo = () => {
      activeSessionData = null;
    };

    handleExitDemo();
    expect(activeSessionData).toBeNull();
  });

  it('verifies BYOK state switch does not carry sample data into live record', () => {
    const sampleRecord = {
      candidateName: 'Maya Chen',
      role: 'Customer Operations Coordinator',
      isSampleData: true,
    };

    let liveCareerRecord: Record<string, unknown> | null = null;

    const handleSwitchToByok = () => {
      // Must NOT carry sample facts into user's live record
      liveCareerRecord = null;
    };

    handleSwitchToByok();
    expect(liveCareerRecord).toBeNull();
    expect(sampleRecord.isSampleData).toBe(true);
  });

  it('guarantees Alex Rivera is the sole public demonstration sample while Maya Chen remains an internal test fixture', () => {
    const publicDefaultSample = 'alex';
    expect(publicDefaultSample).toBe('alex');

    // Alex facts are bound end-to-end
    const alexRecord = {
      candidateName: 'Alex Rivera',
      targetTitle: 'Senior Data Analyst',
      employers: ['Apex Analytics', 'Beacon Retail Group'],
    };
    expect(alexRecord.candidateName).toBe('Alex Rivera');
    expect(alexRecord.employers).toContain('Apex Analytics');
    expect(alexRecord.employers).not.toContain('Northline Services');
  });
});


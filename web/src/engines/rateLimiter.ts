/**
 * web/src/engines/rateLimiter.ts
 * Client-Side Demo Session Quota Tracker (ADR-04).
 * Manages the 8-run free trial token bucket inside sessionStorage.
 */

export const MAX_DEMO_RUNS = 8;
const STORAGE_KEY = 'linkedin_optimizer_demo_runs';

// In-memory fallback for headless test environments
let memoryStorage: Record<string, string> = {};

function getStorageItem(key: string): string | null {
  try {
    if (typeof sessionStorage !== 'undefined') {
      return sessionStorage.getItem(key);
    }
  } catch {
    // Ignore storage restriction errors
  }
  return memoryStorage[key] || null;
}

function setStorageItem(key: string, value: string): void {
  try {
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.setItem(key, value);
      return;
    }
  } catch {
    // Ignore storage restriction errors
  }
  memoryStorage[key] = value;
}

/**
 * Returns the number of used runs in the current session.
 */
export function getUsedRuns(): number {
  const raw = getStorageItem(STORAGE_KEY);
  if (!raw) return 0;
  const parsed = parseInt(raw, 10);
  return isNaN(parsed) ? 0 : parsed;
}

/**
 * Returns the number of remaining free demo runs.
 */
export function getRemainingRuns(): number {
  const used = getUsedRuns();
  return Math.max(0, MAX_DEMO_RUNS - used);
}

/**
 * Checks if the user has available runs.
 */
export function hasAvailableRuns(): boolean {
  return getRemainingRuns() > 0;
}

/**
 * Consumes one run from the token bucket.
 * Returns true if the run was successfully consumed, or false if quota is exhausted.
 */
export function consumeRun(): boolean {
  const remaining = getRemainingRuns();
  if (remaining <= 0) {
    return false;
  }
  const used = getUsedRuns();
  setStorageItem(STORAGE_KEY, (used + 1).toString());
  return true;
}

/**
 * Resets the token bucket (for testing or authenticated bypass).
 */
export function resetRuns(): void {
  try {
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.removeItem(STORAGE_KEY);
    }
  } catch {
    // Ignore
  }
  memoryStorage = {};
}

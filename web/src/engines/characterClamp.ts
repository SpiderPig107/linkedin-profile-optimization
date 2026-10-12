/**
 * web/src/engines/characterClamp.ts
 * Character-Count & UI-Truncation Auditor for LinkedIn Assets.
 * Enforces hard display ceilings across mobile and desktop interfaces.
 */

export interface ClampAudit {
  charCount: number;
  maxLimit: number;
  remaining: number;
  status: 'optimal' | 'warning' | 'truncated';
  message: string;
}

export const HEADLINE_HARD_LIMIT = 220;
export const HEADLINE_WARNING_THRESHOLD = 200;

export const ABOUT_FOLD_HARD_LIMIT = 300;
export const ABOUT_FOLD_WARNING_THRESHOLD = 270;

/**
 * Audits a LinkedIn Headline against desktop and mobile truncation thresholds.
 */
export function auditHeadlineLength(headline: string): ClampAudit {
  const count = (headline || '').trim().length;
  const remaining = HEADLINE_HARD_LIMIT - count;

  if (count > HEADLINE_HARD_LIMIT) {
    return {
      charCount: count,
      maxLimit: HEADLINE_HARD_LIMIT,
      remaining,
      status: 'truncated',
      message: `Headline exceeds LinkedIn 220-character ceiling by ${Math.abs(remaining)} characters. Will truncate on mobile and search results.`,
    };
  }

  if (count >= HEADLINE_WARNING_THRESHOLD) {
    return {
      charCount: count,
      maxLimit: HEADLINE_HARD_LIMIT,
      remaining,
      status: 'warning',
      message: `Headline is approaching the 220-character limit (${remaining} characters remaining).`,
    };
  }

  return {
    charCount: count,
    maxLimit: HEADLINE_HARD_LIMIT,
    remaining,
    status: 'optimal',
    message: `Headline fits comfortably within display limits (${remaining} characters remaining).`,
  };
}

/**
 * Audits the Above-the-Fold hook for the Executive About section.
 */
export function auditAboutFoldLength(hookText: string): ClampAudit {
  const count = (hookText || '').trim().length;
  const remaining = ABOUT_FOLD_HARD_LIMIT - count;

  if (count > ABOUT_FOLD_HARD_LIMIT) {
    return {
      charCount: count,
      maxLimit: ABOUT_FOLD_HARD_LIMIT,
      remaining,
      status: 'truncated',
      message: `Hook exceeds the ~300-character mobile fold by ${Math.abs(remaining)} characters. LinkedIn will insert '...see more' before the punchline.`,
    };
  }

  if (count >= ABOUT_FOLD_WARNING_THRESHOLD) {
    return {
      charCount: count,
      maxLimit: ABOUT_FOLD_HARD_LIMIT,
      remaining,
      status: 'warning',
      message: `Hook is near the mobile fold cutoff (${remaining} characters remaining).`,
    };
  }

  return {
    charCount: count,
    maxLimit: ABOUT_FOLD_HARD_LIMIT,
    remaining,
    status: 'optimal',
    message: `Hook clears LinkedIn mobile fold cleanly (${count} / 300 characters).`,
  };
}

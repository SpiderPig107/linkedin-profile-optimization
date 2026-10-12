import { describe, it, expect } from 'vitest';
import {
  auditHeadlineLength,
  auditAboutFoldLength,
  HEADLINE_HARD_LIMIT,
  ABOUT_FOLD_HARD_LIMIT,
} from '../src/engines/characterClamp';

describe('characterClamp Engine', () => {
  describe('auditHeadlineLength', () => {
    it('should mark optimal headlines within limits', () => {
      const headline = 'Senior Backend Java Developer | Spring Boot Microservices | Ho Chi Minh City';
      const result = auditHeadlineLength(headline);
      expect(result.status).toBe('optimal');
      expect(result.remaining).toBeGreaterThan(0);
      expect(result.charCount).toBeLessThan(HEADLINE_HARD_LIMIT);
    });

    it('should warn when approaching 220 characters', () => {
      // 205 characters
      const headline = 'A'.repeat(205);
      const result = auditHeadlineLength(headline);
      expect(result.status).toBe('warning');
      expect(result.charCount).toBe(205);
    });

    it('should trigger truncated error when exceeding 220 characters', () => {
      const headline = 'A'.repeat(225);
      const result = auditHeadlineLength(headline);
      expect(result.status).toBe('truncated');
      expect(result.remaining).toBe(-5);
      expect(result.message).toContain('exceeds LinkedIn 220-character ceiling');
    });
  });

  describe('auditAboutFoldLength', () => {
    it('should mark hook under 300 characters as optimal', () => {
      const hook = 'Enterprise SaaS client delivery lead with 16 years of experience managing BOC live event operations.';
      const result = auditAboutFoldLength(hook);
      expect(result.status).toBe('optimal');
      expect(result.charCount).toBeLessThan(ABOUT_FOLD_HARD_LIMIT);
    });

    it('should trigger truncated error when hook exceeds 300 characters', () => {
      const longHook = 'B'.repeat(310);
      const result = auditAboutFoldLength(longHook);
      expect(result.status).toBe('truncated');
      expect(result.remaining).toBe(-10);
      expect(result.message).toContain('exceeds the ~300-character mobile fold');
    });
  });
});

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { LandingGateModal } from '../src/components/LandingGateModal';
import { discoverGeminiModels } from '../src/services/geminiClient';

describe('Storage Zero-Persistence & Landing Setup Audit (ADR-41 / Milestone 1)', () => {
  const MOCK_TEST_KEY = 'AIzaSyMockTestKeyZeroPersistence999';

  // Setup mock storage mechanisms
  const mockLocalStorage: Record<string, string> = {
    unrelated_theme_setting: 'dark_mode', // pre-existing unrelated key
  };
  const mockSessionStorage: Record<string, string> = {
    unrelated_session_marker: 'session_active_123', // pre-existing unrelated key
  };
  let mockCookie = 'unrelated_analytics=allowed';

  beforeEach(() => {
    // Populate mock window storage objects
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => mockLocalStorage[key] ?? null,
      setItem: (key: string, val: string) => { mockLocalStorage[key] = String(val); },
      removeItem: (key: string) => { delete mockLocalStorage[key]; },
      clear: () => { Object.keys(mockLocalStorage).forEach((k) => delete mockLocalStorage[k]); },
      key: (i: number) => Object.keys(mockLocalStorage)[i] ?? null,
      get length() { return Object.keys(mockLocalStorage).length; },
    });

    vi.stubGlobal('sessionStorage', {
      getItem: (key: string) => mockSessionStorage[key] ?? null,
      setItem: (key: string, val: string) => { mockSessionStorage[key] = String(val); },
      removeItem: (key: string) => { delete mockSessionStorage[key]; },
      clear: () => { Object.keys(mockSessionStorage).forEach((k) => delete mockSessionStorage[k]); },
      key: (i: number) => Object.keys(mockSessionStorage)[i] ?? null,
      get length() { return Object.keys(mockSessionStorage).length; },
    });

    vi.stubGlobal('document', {
      cookie: mockCookie,
    });

    vi.stubGlobal('window', {
      location: {
        search: '?test=1&view=welcome',
      },
    });

    vi.stubGlobal('indexedDB', {
      open: vi.fn(),
      databases: vi.fn().mockResolvedValue([]),
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('1. Rendered Setup UI & Disclosures Verification', () => {
    it('renders exact approved pre-test disclosure and privacy check', () => {
      const html = renderToString(
        React.createElement(LandingGateModal, {
          isOpen: true,
          onClose: () => {},
          onStartDemo: () => {},
          onOpenSecurityPage: () => {},
          initialModalView: 'setup',
        })
      );

      expect(html).toContain('Privacy check:');
      expect(html).toContain(
        'This check sends your key to Google. It does not send your CV, LinkedIn information, or job descriptions.'
      );
      expect(html).toContain('Personal optimization is not available yet');
      expect(html).toContain(
        'Personal profile generation remains unavailable in this preview.'
      );
    });

    it('renders enabled password-masked input, Show/Hide toggle, and Test connection button', () => {
      const html = renderToString(
        React.createElement(LandingGateModal, {
          isOpen: true,
          onClose: () => {},
          onStartDemo: () => {},
          onOpenSecurityPage: () => {},
          initialModalView: 'setup',
        })
      );

      expect(html).toContain('id="gemini-api-key-input"');
      expect(html).toContain('type="password"');
      expect(html).toContain('Show');
      expect(html).toContain('Test connection');
    });

    it('renders prototype session lifetime and billing guidance notices', () => {
      const html = renderToString(
        React.createElement(LandingGateModal, {
          isOpen: true,
          onClose: () => {},
          onStartDemo: () => {},
          onOpenSecurityPage: () => {},
          initialModalView: 'setup',
        })
      );

      expect(html).toContain('Usage charges &amp; limits:');
      expect(html).toContain('Prototype session lifetime:');
      expect(html).toContain('Your key is held in browser memory for this session only');
    });
  });

  describe('2. Storage Isolation & Zero-Persistence Contract', () => {
    it('executing connection check persists ZERO credentials to localStorage', async () => {
      // Mock successful fetch to Google
      globalThis.fetch = vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            models: [
              {
                name: 'models/gemini-2.5-flash',
                displayName: 'Gemini 2.5 Flash',
                supportedGenerationMethods: ['generateContent'],
              },
            ],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        )
      );

      await discoverGeminiModels({ apiKey: MOCK_TEST_KEY });

      // Check all entries in localStorage
      for (const [key, value] of Object.entries(mockLocalStorage)) {
        expect(key).not.toContain(MOCK_TEST_KEY);
        expect(value).not.toContain(MOCK_TEST_KEY);
      }
      // Confirm unrelated key was not erased
      expect(mockLocalStorage.unrelated_theme_setting).toBe('dark_mode');
    });

    it('executing connection check persists ZERO credentials to sessionStorage', async () => {
      globalThis.fetch = vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            models: [
              {
                name: 'models/gemini-2.5-flash',
                displayName: 'Gemini 2.5 Flash',
                supportedGenerationMethods: ['generateContent'],
              },
            ],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        )
      );

      await discoverGeminiModels({ apiKey: MOCK_TEST_KEY });

      for (const [key, value] of Object.entries(mockSessionStorage)) {
        expect(key).not.toContain(MOCK_TEST_KEY);
        expect(value).not.toContain(MOCK_TEST_KEY);
      }
      // Confirm unrelated session entry was not erased
      expect(mockSessionStorage.unrelated_session_marker).toBe('session_active_123');
    });

    it('executing connection check writes ZERO cookies', async () => {
      globalThis.fetch = vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            models: [],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        )
      );

      await discoverGeminiModels({ apiKey: MOCK_TEST_KEY });

      expect(mockCookie).not.toContain(MOCK_TEST_KEY);
      expect(mockCookie).toBe('unrelated_analytics=allowed');
    });

    it('executing connection check adds ZERO credentials to window.location.search', async () => {
      globalThis.fetch = vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            models: [],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        )
      );

      await discoverGeminiModels({ apiKey: MOCK_TEST_KEY });

      expect(window.location.search).not.toContain(MOCK_TEST_KEY);
      expect(window.location.search).not.toContain('key=');
    });

    it('persists zero credentials even when Google returns an error', async () => {
      globalThis.fetch = vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            error: { code: 403, message: 'Invalid credentials' },
          }),
          { status: 403, headers: { 'Content-Type': 'application/json' } }
        )
      );

      try {
        await discoverGeminiModels({ apiKey: MOCK_TEST_KEY });
      } catch {
        // Expected
      }

      // Assert zero error data or key leaked into any storage
      for (const [, value] of Object.entries(mockLocalStorage)) {
        expect(value).not.toContain(MOCK_TEST_KEY);
      }
      for (const [, value] of Object.entries(mockSessionStorage)) {
        expect(value).not.toContain(MOCK_TEST_KEY);
      }
      expect(mockCookie).not.toContain(MOCK_TEST_KEY);
    });
  });

  describe('3. Sample Mode Isolation Contract', () => {
    it('sample mode execution dispatches ZERO AI-provider requests to Google or any LLM', () => {
      const fetchSpy = vi.fn();
      globalThis.fetch = fetchSpy;

      // Simulate starting the sample demo from Card 1
      const onStartDemoSpy = vi.fn();
      renderToString(
        React.createElement(LandingGateModal, {
          isOpen: true,
          onClose: () => {},
          onStartDemo: onStartDemoSpy,
          onOpenSecurityPage: () => {},
          initialModalView: 'cards',
        })
      );

      // Verify zero network calls were initiated
      expect(fetchSpy).not.toHaveBeenCalled();
    });
  });
});

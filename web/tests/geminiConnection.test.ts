import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { discoverGeminiModels, redactSensitiveData, GeminiApiError } from '../src/services/geminiClient';

describe('Gemini Connection & Model Discovery Service (ADR-41 / Milestone 1)', () => {
  const MOCK_KEY = 'AIzaMockValidPrototypeKeyForTesting123';
  let originalFetch: typeof globalThis.fetch;

  beforeEach(() => {
    originalFetch = globalThis.fetch;
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  it('1. Sends key exclusively in x-goog-api-key header and NEVER in URL search params', async () => {
    let capturedUrl = '';
    let capturedHeaders: Record<string, string> = {};

    globalThis.fetch = vi.fn().mockImplementation(async (input: RequestInfo | URL, init?: RequestInit) => {
      capturedUrl = input.toString();
      if (init?.headers) {
        capturedHeaders = init.headers as Record<string, string>;
      }
      return new Response(
        JSON.stringify({
          models: [
            {
              name: 'models/gemini-2.5-flash',
              displayName: 'Gemini 2.5 Flash',
              supportedGenerationMethods: ['generateContent', 'countTokens'],
            },
          ],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    });

    const result = await discoverGeminiModels({ apiKey: MOCK_KEY });

    expect(capturedUrl).toBe('https://generativelanguage.googleapis.com/v1beta/models');
    expect(capturedUrl).not.toContain('key=');
    expect(capturedUrl).not.toContain(MOCK_KEY);
    expect(capturedHeaders['x-goog-api-key']).toBe(MOCK_KEY);
    expect(result.success).toBe(true);
    expect(result.models.length).toBe(1);
    expect(result.models[0].displayName).toBe('Gemini 2.5 Flash');
  });

  it('2. Handles pagination via nextPageToken and combines models across pages', async () => {
    let callCount = 0;

    globalThis.fetch = vi.fn().mockImplementation(async (input: RequestInfo | URL) => {
      callCount++;
      const url = new URL(input.toString());
      const pageToken = url.searchParams.get('pageToken');

      if (!pageToken) {
        return new Response(
          JSON.stringify({
            models: [
              {
                name: 'models/gemini-2.5-flash',
                displayName: 'Gemini 2.5 Flash',
                supportedGenerationMethods: ['generateContent'],
              },
            ],
            nextPageToken: 'page-token-2',
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      } else if (pageToken === 'page-token-2') {
        return new Response(
          JSON.stringify({
            models: [
              {
                name: 'models/gemini-3.1-flash-lite',
                displayName: 'Gemini 3.1 Flash-Lite',
                supportedGenerationMethods: ['generateContent'],
              },
            ],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      }

      return new Response(JSON.stringify({ models: [] }), { status: 200 });
    });

    const result = await discoverGeminiModels({ apiKey: MOCK_KEY });

    expect(callCount).toBe(2);
    expect(result.models.length).toBe(2);
    expect(result.models.map((m) => m.displayName)).toEqual(['Gemini 2.5 Flash', 'Gemini 3.1 Flash-Lite']);
    expect(result.isIncomplete).toBe(false);
  });

  it('3. Breaks pagination loop if API returns repeated nextPageToken', async () => {
    let callCount = 0;

    globalThis.fetch = vi.fn().mockImplementation(async () => {
      callCount++;
      return new Response(
        JSON.stringify({
          models: [
            {
              name: 'models/gemini-2.5-flash',
              displayName: 'Gemini 2.5 Flash',
              supportedGenerationMethods: ['generateContent'],
            },
          ],
          nextPageToken: 'stuck-token',
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    });

    const result = await discoverGeminiModels({ apiKey: MOCK_KEY });

    // Loop should execute once for initial call + once with 'stuck-token', then terminate because 'stuck-token' repeats
    expect(callCount).toBe(2);
    expect(result.models.length).toBe(2);
  });

  it('4. Filters out models that do NOT support generateContent (e.g. embeddings)', async () => {
    globalThis.fetch = vi.fn().mockImplementation(async () => {
      return new Response(
        JSON.stringify({
          models: [
            {
              name: 'models/text-embedding-004',
              displayName: 'Text Embedding 004',
              supportedGenerationMethods: ['embedContent'],
            },
            {
              name: 'models/gemini-2.5-flash',
              displayName: 'Gemini 2.5 Flash',
              supportedGenerationMethods: ['generateContent'],
            },
            {
              name: 'models/aqa',
              displayName: 'Attributed Question Answering',
              supportedGenerationMethods: ['generateAnswer'],
            },
          ],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    });

    const result = await discoverGeminiModels({ apiKey: MOCK_KEY });

    expect(result.models.length).toBe(1);
    expect(result.models[0].name).toBe('models/gemini-2.5-flash');
  });

  it('5. Handles zero matching text models gracefully without crashing', async () => {
    globalThis.fetch = vi.fn().mockImplementation(async () => {
      return new Response(
        JSON.stringify({
          models: [
            {
              name: 'models/text-embedding-004',
              displayName: 'Text Embedding 004',
              supportedGenerationMethods: ['embedContent'],
            },
          ],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    });

    const result = await discoverGeminiModels({ apiKey: MOCK_KEY });
    expect(result.success).toBe(true);
    expect(result.models.length).toBe(0);
    expect(result.totalFound).toBe(0);
  });

  it('6. Handles malformed response missing models array', async () => {
    globalThis.fetch = vi.fn().mockImplementation(async () => {
      return new Response(JSON.stringify({ notModels: [] }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    });

    await expect(discoverGeminiModels({ apiKey: MOCK_KEY })).rejects.toMatchObject({
      category: 'MALFORMED_RESPONSE',
    });
  });

  it('7. Categorizes HTTP 401 and 403 as AUTHENTICATION_FAILED or PERMISSION_DENIED', async () => {
    globalThis.fetch = vi.fn().mockImplementation(async () => {
      return new Response(
        JSON.stringify({
          error: { code: 403, message: 'API key not valid. Please pass a valid API key.', status: 'PERMISSION_DENIED' },
        }),
        { status: 403, headers: { 'Content-Type': 'application/json' } }
      );
    });

    await expect(discoverGeminiModels({ apiKey: MOCK_KEY })).rejects.toMatchObject({
      statusCode: 403,
      category: 'PERMISSION_DENIED',
    });
  });

  it('8. Categorizes HTTP 404 as ENDPOINT_NOT_FOUND without reporting it as bad key', async () => {
    globalThis.fetch = vi.fn().mockImplementation(async () => {
      return new Response(
        JSON.stringify({
          error: { code: 404, message: 'Endpoint models not found', status: 'NOT_FOUND' },
        }),
        { status: 404, headers: { 'Content-Type': 'application/json' } }
      );
    });

    await expect(discoverGeminiModels({ apiKey: MOCK_KEY })).rejects.toMatchObject({
      statusCode: 404,
      category: 'ENDPOINT_NOT_FOUND',
    });
  });

  it('9. Categorizes HTTP 429 as QUOTA_OR_RATE_LIMIT and reads Retry-After header', async () => {
    globalThis.fetch = vi.fn().mockImplementation(async () => {
      return new Response(
        JSON.stringify({
          error: { code: 429, message: 'Resource has been exhausted (e.g. check quota).', status: 'RESOURCE_EXHAUSTED' },
        }),
        {
          status: 429,
          headers: { 'Content-Type': 'application/json', 'retry-after': '30' },
        }
      );
    });

    try {
      await discoverGeminiModels({ apiKey: MOCK_KEY });
      expect.unreachable('Should have thrown error');
    } catch (err: unknown) {
      const apiErr = err as GeminiApiError;
      expect(apiErr.statusCode).toBe(429);
      expect(apiErr.category).toBe('QUOTA_OR_RATE_LIMIT');
      expect(apiErr.retryAfterSeconds).toBe(30);
    }
  });

  it('10. Categorizes HTTP 400 as INVALID_ARGUMENT with provider message details', async () => {
    globalThis.fetch = vi.fn().mockImplementation(async () => {
      return new Response(
        JSON.stringify({
          error: { code: 400, message: 'Invalid page token specified in query', status: 'INVALID_ARGUMENT' },
        }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    });

    await expect(discoverGeminiModels({ apiKey: MOCK_KEY })).rejects.toMatchObject({
      statusCode: 400,
      category: 'INVALID_ARGUMENT',
    });
  });

  it('11. Redacts sensitive API key from error messages and details', async () => {
    const errorWithLeakedKey = `Failed at https://api.google.com?key=${MOCK_KEY}: authentication rejected for ${MOCK_KEY}`;

    globalThis.fetch = vi.fn().mockImplementation(async () => {
      return new Response(
        JSON.stringify({
          error: { message: errorWithLeakedKey },
        }),
        { status: 403, headers: { 'Content-Type': 'application/json' } }
      );
    });

    try {
      await discoverGeminiModels({ apiKey: MOCK_KEY });
      expect.unreachable('Should have thrown error');
    } catch (err: unknown) {
      const apiErr = err as GeminiApiError;
      expect(apiErr.message).not.toContain(MOCK_KEY);
      expect(apiErr.message).toContain('[REDACTED_API_KEY]');
      expect(apiErr.rawDetails).not.toContain(MOCK_KEY);
    }
  });

  it('11b. redactSensitiveData utility sanitizes raw text and url query params', () => {
    const raw = `https://api.google.com/test?key=${MOCK_KEY}&other=123 with key ${MOCK_KEY}`;
    const sanitized = redactSensitiveData(raw, MOCK_KEY);
    expect(sanitized).not.toContain(MOCK_KEY);
    expect(sanitized).toContain('[REDACTED_API_KEY]');
    expect(sanitized).toContain('[REDACTED_KEY]');
  });

  it('12. Supports AbortController cancellation and does not update state', async () => {
    const controller = new AbortController();

    globalThis.fetch = vi.fn().mockImplementation(async () => {
      // Simulate delay during which cancellation occurs
      controller.abort();
      const err = new Error('The operation was aborted');
      err.name = 'AbortError';
      throw err;
    });

    await expect(discoverGeminiModels({ apiKey: MOCK_KEY, signal: controller.signal })).rejects.toMatchObject({
      category: 'CANCELLED',
    });
  });

  it('13. Discards in-flight responses if isStale returns true (epoch invalidation)', async () => {
    let staleCheckCount = 0;
    const isStale = () => {
      staleCheckCount++;
      return staleCheckCount > 1; // Mark stale after first check
    };

    globalThis.fetch = vi.fn().mockImplementation(async () => {
      return new Response(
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
      );
    });

    await expect(discoverGeminiModels({ apiKey: MOCK_KEY, isStale })).rejects.toMatchObject({
      category: 'CANCELLED',
    });
  });
});

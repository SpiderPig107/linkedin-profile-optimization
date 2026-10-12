import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  analyzeSingleJobDescription,
  resolveDefaultModel,
  extractJsonPayload,
  DiscoveredModel,
} from '../src/services/geminiClient';
import {
  verifyQuoteInJd,
  auditKeywordGrounding,
  auditMarketIntelligenceGrounding,
  RawLlmJdOutput,
} from '../src/utils/jdGroundingAuditor';

describe('Milestone 2: Gemini Live Single-JD Market Intelligence Analysis (ADR-42)', () => {
  const MOCK_KEY = 'AIzaMockValidPrototypeKeyForStage1Testing';
  const MOCK_MODEL = 'models/gemini-2.5-flash';
  const SAMPLE_ROLE = 'Senior Frontend Engineer';
  const SAMPLE_JD = `
About the Role:
We are looking for a Senior Frontend Engineer with deep TypeScript and React expertise.
Required Qualifications:
- 5+ years of experience with React, TypeScript, and modern CSS architecture.
- Strong grounding in web accessibility (WCAG AA) and state management.
- Experience with REST and GraphQL APIs.

Preferred / Nice to have:
- Experience with Next.js is a plus.
- Mentorship experience is desirable.

Note:
- No AWS or Cloud DevOps experience required for this role.
`;

  let originalFetch: typeof globalThis.fetch;

  beforeEach(() => {
    originalFetch = globalThis.fetch;
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  describe('1. Explicit Model Choice & Validation', () => {
    it('defaults to resolved model if model is empty or omitted (ADR-44)', async () => {
      globalThis.fetch = vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            candidates: [
              {
                content: {
                  parts: [
                    {
                      text: JSON.stringify({
                        competencies: [],
                        idealNarrative: { summary: '', keyFocusAreas: [] },
                        keywords: [],
                      }),
                    },
                  ],
                },
              },
            ],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        )
      );

      await analyzeSingleJobDescription({
        apiKey: MOCK_KEY,
        targetRole: SAMPLE_ROLE,
        jdText: SAMPLE_JD,
      });

      expect(globalThis.fetch).toHaveBeenCalledWith(
        expect.stringContaining('models/gemini-2.5-flash:generateContent'),
        expect.anything()
      );
    });

    it('rejects analysis if API key is missing', async () => {
      await expect(
        analyzeSingleJobDescription({
          apiKey: '',
          model: MOCK_MODEL,
          targetRole: SAMPLE_ROLE,
          jdText: SAMPLE_JD,
        })
      ).rejects.toThrow('API key is required.');
    });

    it('rejects analysis if target role is empty', async () => {
      await expect(
        analyzeSingleJobDescription({
          apiKey: MOCK_KEY,
          model: MOCK_MODEL,
          targetRole: '  ',
          jdText: SAMPLE_JD,
        })
      ).rejects.toThrow('Target role title is required.');
    });

    it('rejects analysis if job description is too short (<30 chars)', async () => {
      await expect(
        analyzeSingleJobDescription({
          apiKey: MOCK_KEY,
          model: MOCK_MODEL,
          targetRole: SAMPLE_ROLE,
          jdText: 'Short JD text',
        })
      ).rejects.toThrow('Please enter a complete job description (at least 30 characters).');
    });
  });

  describe('2. Data Boundary & Direct Browser-to-Google Transport', () => {
    it('transmits ONLY system instructions, target role, and JD text — zero CV or LinkedIn data', async () => {
      let capturedUrl = '';
      let capturedHeaders: Record<string, string> = {};
      let capturedBody: any = null;

      globalThis.fetch = vi.fn().mockImplementation(async (input: RequestInfo | URL, init?: RequestInit) => {
        capturedUrl = input.toString();
        if (init?.headers) {
          capturedHeaders = init.headers as Record<string, string>;
        }
        if (init?.body) {
          capturedBody = JSON.parse(init.body as string);
        }
        return new Response(
          JSON.stringify({
            candidates: [
              {
                content: {
                  parts: [
                    {
                      text: JSON.stringify({
                        competencies: [
                          {
                            name: 'TypeScript Expertise',
                            definition: 'Deep knowledge of TypeScript type system and React',
                            qualificationType: 'mandatory',
                            sourceQuote: 'deep TypeScript and React expertise',
                          },
                        ],
                        idealNarrative: {
                          summary: 'Senior Frontend Engineer focused on React and TypeScript web applications.',
                          keyFocusAreas: ['React & TypeScript', 'Accessibility', 'State Management'],
                        },
                        keywords: [
                          { keyword: 'React', category: 'core_skill', sourceQuoteSnippet: 'experience with React' },
                          { keyword: 'TypeScript', category: 'core_skill', sourceQuoteSnippet: 'TypeScript expertise' },
                        ],
                      }),
                    },
                  ],
                },
              },
            ],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      });

      const result = await analyzeSingleJobDescription({
        apiKey: MOCK_KEY,
        model: MOCK_MODEL,
        targetRole: SAMPLE_ROLE,
        jdText: SAMPLE_JD,
      });

      // 1. Endpoint & Header security
      expect(capturedUrl).toBe('https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent');
      expect(capturedUrl).not.toContain(MOCK_KEY);
      expect(capturedHeaders['x-goog-api-key']).toBe(MOCK_KEY);

      // 2. Data boundary: inspect payload
      const sentPrompt = capturedBody?.contents?.[0]?.parts?.[0]?.text;
      expect(sentPrompt).toBeDefined();
      expect(sentPrompt).toContain(SAMPLE_ROLE);
      expect(sentPrompt).toContain('5+ years of experience with React, TypeScript');

      // Assert zero CV or LinkedIn data attached
      expect(sentPrompt).not.toContain('Alex Rivera');
      expect(sentPrompt).not.toContain('Maya Chen');
      expect(sentPrompt).not.toContain('work_experience');
      expect(sentPrompt).not.toContain('Profile.csv');
      expect(sentPrompt).not.toContain('Positions.csv');
      expect(sentPrompt).not.toContain('curriculum vitae');

      // 3. Result verified
      expect(result.targetRole).toBe(SAMPLE_ROLE);
      expect(result.isSingleJdScope).toBe(true);
      expect(result.competencies.length).toBe(1);
    });
  });

  describe('3. Deterministic Grounding & Verification Logic', () => {
    it('verifies quote snippets against raw JD text', () => {
      expect(verifyQuoteInJd('deep TypeScript and React expertise', SAMPLE_JD)).toBe(true);
      expect(verifyQuoteInJd('experience with React, TypeScript', SAMPLE_JD)).toBe(true);
      expect(verifyQuoteInJd('10+ years of Kubernetes kernel architecture', SAMPLE_JD)).toBe(false);
      expect(verifyQuoteInJd('', SAMPLE_JD)).toBe(false);
    });

    it('identifies genuine keywords in the JD as eligible for baseline', () => {
      const audit = auditKeywordGrounding('TypeScript', SAMPLE_JD);
      expect(audit.isInJd).toBe(true);
      expect(audit.isNegated).toBe(false);
      expect(audit.isEligibleForBaseline).toBe(true);
      expect(audit.qualificationType).toBe('mandatory');
    });

    it('identifies preferred/optional qualifications from context', () => {
      const audit = auditKeywordGrounding('Next.js', SAMPLE_JD);
      expect(audit.isInJd).toBe(true);
      expect(audit.isNegated).toBe(false);
      expect(audit.qualificationType).toBe('preferred_or_optional');
      expect(audit.isEligibleForBaseline).toBe(true);
    });

    it('excludes negated keywords from the market baseline', () => {
      // JD text says: "No AWS or Cloud DevOps experience required for this role."
      const audit = auditKeywordGrounding('AWS', SAMPLE_JD);
      expect(audit.isInJd).toBe(true);
      expect(audit.isNegated).toBe(true);
      expect(audit.isEligibleForBaseline).toBe(false);
      expect(audit.exclusionReason).toContain('negative phrasing');
    });

    it('strictly excludes model-invented keywords not present in JD', () => {
      const audit = auditKeywordGrounding('Kubernetes', SAMPLE_JD);
      expect(audit.isInJd).toBe(false);
      expect(audit.isEligibleForBaseline).toBe(false);
      expect(audit.exclusionReason).toContain('Not found in submitted job description text');
    });

    it('separates grounded baseline keywords from unsupported inventions in complete audit', () => {
      const rawOutput: RawLlmJdOutput = {
        competencies: [
          {
            name: 'React Frontend Development',
            definition: 'Building complex reactive UIs with React and TypeScript',
            qualificationType: 'mandatory',
            sourceQuote: '5+ years of experience with React, TypeScript',
          },
          {
            name: 'Cloud Infrastructure Management',
            definition: 'Managing AWS Kubernetes clusters and Helm charts',
            qualificationType: 'mandatory',
            sourceQuote: 'No AWS or Cloud DevOps experience required',
          },
        ],
        idealNarrative: {
          summary: 'A candidate focused on frontend architecture and web accessibility.',
          keyFocusAreas: ['React', 'TypeScript', 'WCAG AA'],
        },
        keywords: [
          { keyword: 'React', category: 'core_skill', sourceQuoteSnippet: 'experience with React' },
          { keyword: 'TypeScript', category: 'core_skill', sourceQuoteSnippet: 'TypeScript expertise' },
          { keyword: 'AWS', category: 'infrastructure', sourceQuoteSnippet: 'No AWS or Cloud DevOps' },
          { keyword: 'Terraform', category: 'infrastructure', sourceQuoteSnippet: 'Not in JD' },
        ],
      };

      const audited = auditMarketIntelligenceGrounding(rawOutput, SAMPLE_ROLE, SAMPLE_JD, 'gemini-2.5-flash');

      // Check baseline vs excluded keywords
      expect(audited.groundedBaselineKeywords.map((k) => k.keyword)).toEqual(['React', 'TypeScript']);
      expect(audited.excludedKeywords.map((k) => k.keyword)).toEqual(['AWS', 'Terraform']);

      // Check negation flag
      const awsExcluded = audited.excludedKeywords.find((k) => k.keyword === 'AWS');
      expect(awsExcluded?.isNegated).toBe(true);
      expect(awsExcluded?.isEligibleForBaseline).toBe(false);

      // Check invented flag
      const terraformExcluded = audited.excludedKeywords.find((k) => k.keyword === 'Terraform');
      expect(terraformExcluded?.isInJd).toBe(false);
      expect(terraformExcluded?.isEligibleForBaseline).toBe(false);

      // Check competency quote verification
      expect(audited.competencies[0].isQuoteVerified).toBe(true);
      expect(audited.competencies[1].isQuoteVerified).toBe(true);

      // Check single JD limitation flags
      expect(audited.isSingleJdScope).toBe(true);
      expect(audited.singleJdLimitationNote).toContain('Single-JD prototype analysis');
    });

    it('5. REGRESSION: Power BI preferred immediately preceding negated AWS requirement in synthetic JD', () => {
      const syntheticJd = `
Role Overview:
We are hiring a Senior Business Intelligence Engineer.

Preferred Qualifications:
- Experience creating Power BI dashboards.
- AWS experience is not required for this role.
`;

      const powerBiAudit = auditKeywordGrounding('Power BI', syntheticJd);
      expect(powerBiAudit.isInJd).toBe(true);
      expect(powerBiAudit.isNegated).toBe(false);
      expect(powerBiAudit.isEligibleForBaseline).toBe(true);
      expect(powerBiAudit.qualificationType).toBe('preferred_or_optional');

      const awsAudit = auditKeywordGrounding('AWS', syntheticJd);
      expect(awsAudit.isInJd).toBe(true);
      expect(awsAudit.isNegated).toBe(true);
      expect(awsAudit.isEligibleForBaseline).toBe(false);
      expect(awsAudit.exclusionReason).toContain('negative phrasing');
    });

    it('6. SAFEGUARD 1: Does not misattribute negation in safe idioms or compound clauses', () => {
      // Test 1: "Work without supervision using SQL."
      const jd1 = 'Requirements:\n- Must be able to work without supervision using SQL in a fast-paced team.';
      const sqlAudit1 = auditKeywordGrounding('SQL', jd1);
      expect(sqlAudit1.isInJd).toBe(true);
      expect(sqlAudit1.isNegated).toBe(false);
      expect(sqlAudit1.isEligibleForBaseline).toBe(true);

      // Test 2: "Not only SQL, but also Python."
      const jd2 = 'Core Stack:\n- We value candidates with not only SQL, but also Python development skills.';
      const sqlAudit2 = auditKeywordGrounding('SQL', jd2);
      const pythonAudit2 = auditKeywordGrounding('Python', jd2);
      expect(sqlAudit2.isNegated).toBe(false);
      expect(sqlAudit2.isEligibleForBaseline).toBe(true);
      expect(pythonAudit2.isNegated).toBe(false);
      expect(pythonAudit2.isEligibleForBaseline).toBe(true);

      // Test 3: "Python is preferred; AWS is not required."
      const jd3 = 'Qualifications:\n- Python is preferred; AWS is not required.';
      const pythonAudit3 = auditKeywordGrounding('Python', jd3);
      const awsAudit3 = auditKeywordGrounding('AWS', jd3);
      expect(pythonAudit3.isNegated).toBe(false);
      expect(pythonAudit3.qualificationType).toBe('preferred_or_optional');
      expect(pythonAudit3.isEligibleForBaseline).toBe(true);
      expect(awsAudit3.isNegated).toBe(true);
      expect(awsAudit3.isEligibleForBaseline).toBe(false);
    });

    it('7. SAFEGUARD 2: Original JD is the authority over model-generated competency labels', () => {
      const jd = `
Requirements:
- Strong React development background.
Notes:
- AWS experience is not required for this role.
`;

      const rawOutput: RawLlmJdOutput = {
        competencies: [
          {
            name: 'AWS Cloud Architecture',
            definition: 'Building infrastructure on AWS',
            qualificationType: 'mandatory', // Model falsely labels as mandatory
            sourceQuote: 'AWS experience is not required for this role.',
          },
        ],
        idealNarrative: { summary: '', keyFocusAreas: [] },
        keywords: [
          { keyword: 'AWS', category: 'tool_technology', sourceQuoteSnippet: 'AWS experience is not required' },
        ],
      };

      const audited = auditMarketIntelligenceGrounding(rawOutput, 'Engineer', jd, 'gemini-2.5-flash');

      // Competency must be flagged for interpretation mismatch and quote verification invalidated
      expect(audited.competencies[0].hasInterpretationMismatch).toBe(true);
      expect(audited.competencies[0].mismatchReason).toContain('negated requirement');
      expect(audited.competencies[0].isQuoteVerified).toBe(false);

      // Keyword AWS must remain excluded and not promoted to baseline
      expect(audited.groundedBaselineKeywords.find((k) => k.keyword === 'AWS')).toBeUndefined();
      expect(audited.excludedKeywords.find((k) => k.keyword === 'AWS')?.isNegated).toBe(true);
    });

    it('8. SAFEGUARD 3: Ambiguous or conflicting terms marked Needs Review and kept out of baseline', () => {
      const conflictingJd = `
Role Details:
- Team A requires Python for data processing.
- However, Python is not required for frontend-focused positions on this team.
`;

      const audit = auditKeywordGrounding('Python', conflictingJd);
      expect(audit.isInJd).toBe(true);
      expect(audit.isEligibleForBaseline).toBe(false); // Kept out of accepted baseline
      expect(audit.needsReview).toBe(true);
      expect(audit.reviewReason).toContain('conflicting contexts');
    });

    it('9. SAFEGUARD 4: Multiline wrapped bullet points preserve item and heading context', () => {
      const wrappedJd = `
Preferred Qualifications:
- Experience creating Power BI dashboards
  and integrating with enterprise data models.
`;

      const audit = auditKeywordGrounding('Power BI', wrappedJd);
      expect(audit.isInJd).toBe(true);
      expect(audit.isNegated).toBe(false);
      expect(audit.qualificationType).toBe('preferred_or_optional');
      expect(audit.isEligibleForBaseline).toBe(true);
    });

    it('10. REGRESSION: Complete Data Analyst JD correctly classifies Documentation as expected responsibility', () => {
      const fullDataAnalystJd = `
Role Overview:
We are seeking a Data Analyst to join our analytics team.

Required Qualifications:
- 3+ years of experience with SQL and Excel.

Preferred Qualifications:
- Experience creating Power BI dashboards.
- Python is preferred.

Responsibilities include preparing weekly reports and documenting the methods used.

Notes:
- AWS experience is not required for this role.
`;

      const rawOutput: RawLlmJdOutput = {
        competencies: [
          {
            name: 'SQL & Data Modeling',
            definition: 'Querying relational databases using SQL',
            qualificationType: 'mandatory',
            sourceQuote: '3+ years of experience with SQL and Excel.',
          },
          {
            name: 'Power BI Reporting',
            definition: 'Building interactive visual dashboards in Power BI',
            qualificationType: 'preferred_or_optional',
            sourceQuote: 'Experience creating Power BI dashboards.',
          },
          {
            name: 'Methods Documentation',
            definition: 'Documenting analytical methods and preparing weekly executive reports',
            qualificationType: 'mandatory', // Model marks Documentation as mandatory responsibility
            sourceQuote: 'Responsibilities include preparing weekly reports and documenting the methods used.',
          },
        ],
        idealNarrative: {
          summary: 'A data analyst skilled in SQL, Excel, and Power BI reporting.',
          keyFocusAreas: ['SQL', 'Excel', 'Power BI', 'Documentation'],
        },
        keywords: [
          { keyword: 'SQL', category: 'core_skill', sourceQuoteSnippet: 'experience with SQL' },
          { keyword: 'Excel', category: 'core_skill', sourceQuoteSnippet: 'SQL and Excel' },
          { keyword: 'Power BI', category: 'tool_technology', sourceQuoteSnippet: 'Power BI dashboards' },
          { keyword: 'Python', category: 'core_skill', sourceQuoteSnippet: 'Python is preferred' },
          { keyword: 'Documentation', category: 'methodology', sourceQuoteSnippet: 'documenting the methods used' },
          { keyword: 'AWS', category: 'tool_technology', sourceQuoteSnippet: 'AWS experience is not required' },
        ],
      };

      const audited = auditMarketIntelligenceGrounding(rawOutput, 'Data Analyst', fullDataAnalystJd, 'gemini-2.5-flash');

      // 1. Power BI is preferred and eligible
      const powerBiKw = audited.groundedBaselineKeywords.find((k) => k.keyword === 'Power BI');
      expect(powerBiKw).toBeDefined();
      expect(powerBiKw?.qualificationType).toBe('preferred_or_optional');
      expect(powerBiKw?.isEligibleForBaseline).toBe(true);

      // 2. Python is preferred and eligible
      const pythonKw = audited.groundedBaselineKeywords.find((k) => k.keyword === 'Python');
      expect(pythonKw).toBeDefined();
      expect(pythonKw?.qualificationType).toBe('preferred_or_optional');

      // 3. SQL & Excel remain mandatory and eligible
      const sqlKw = audited.groundedBaselineKeywords.find((k) => k.keyword === 'SQL');
      const excelKw = audited.groundedBaselineKeywords.find((k) => k.keyword === 'Excel');
      expect(sqlKw?.qualificationType).toBe('mandatory');
      expect(excelKw?.qualificationType).toBe('mandatory');

      // 4. AWS is negated and excluded (never promoted)
      const awsExcluded = audited.excludedKeywords.find((k) => k.keyword === 'AWS');
      expect(awsExcluded).toBeDefined();
      expect(awsExcluded?.isNegated).toBe(true);
      expect(awsExcluded?.isEligibleForBaseline).toBe(false);

      // 5. Documentation responsibility is mandatory, NOT preferred, and has NO mismatch warning
      const docComp = audited.competencies.find((c) => c.name === 'Methods Documentation');
      expect(docComp).toBeDefined();
      expect(docComp?.qualificationType).toBe('mandatory'); // Not overridden to preferred
      expect(docComp?.hasInterpretationMismatch).toBe(false); // No false warning!
      expect(docComp?.isQuoteVerified).toBe(true);

      // 6. Documentation keyword is eligible for baseline as mandatory
      const docKw = audited.groundedBaselineKeywords.find((k) => k.keyword === 'Documentation');
      expect(docKw).toBeDefined();
      expect(docKw?.qualificationType).toBe('mandatory');
      expect(docKw?.isEligibleForBaseline).toBe(true);
    });
  });

  describe('4. Error Handling & Zero Fabricated Fallback', () => {
    it('handles 401 Authentication Failure without falling back to sample data', async () => {
      globalThis.fetch = vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ error: { message: 'API key not valid. Please pass a valid API key.' } }), {
          status: 401,
          headers: { 'Content-Type': 'application/json' },
        })
      );

      await expect(
        analyzeSingleJobDescription({
          apiKey: MOCK_KEY,
          model: MOCK_MODEL,
          targetRole: SAMPLE_ROLE,
          jdText: SAMPLE_JD,
        })
      ).rejects.toMatchObject({
        category: 'AUTHENTICATION_FAILED',
        statusCode: 401,
      });
    });

    it('handles 429 Quota Exceeded with clear error and retryAfter', async () => {
      globalThis.fetch = vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ error: { message: 'Resource exhausted (quota exceeded)' } }), {
          status: 429,
          headers: { 'Content-Type': 'application/json', 'retry-after': '30' },
        })
      );

      await expect(
        analyzeSingleJobDescription({
          apiKey: MOCK_KEY,
          model: MOCK_MODEL,
          targetRole: SAMPLE_ROLE,
          jdText: SAMPLE_JD,
        })
      ).rejects.toMatchObject({
        category: 'QUOTA_OR_RATE_LIMIT',
        statusCode: 429,
        retryAfterSeconds: 30,
      });
    });

    it('handles safety block policies without inventing text', async () => {
      globalThis.fetch = vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            candidates: [{ finishReason: 'SAFETY' }],
            promptFeedback: { blockReason: 'SAFETY' },
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        )
      );

      await expect(
        analyzeSingleJobDescription({
          apiKey: MOCK_KEY,
          model: MOCK_MODEL,
          targetRole: SAMPLE_ROLE,
          jdText: SAMPLE_JD,
        })
      ).rejects.toMatchObject({
        category: 'PERMISSION_DENIED',
      });
    });

    it('handles unparseable malformed JSON response', async () => {
      globalThis.fetch = vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            candidates: [
              {
                content: {
                  parts: [{ text: 'Sorry, I cannot format this as JSON: Here are some bullet points...' }],
                },
              },
            ],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        )
      );

      await expect(
        analyzeSingleJobDescription({
          apiKey: MOCK_KEY,
          model: MOCK_MODEL,
          targetRole: SAMPLE_ROLE,
          jdText: SAMPLE_JD,
        })
      ).rejects.toMatchObject({
        category: 'MALFORMED_RESPONSE',
      });
    });

    it('supports cancellation via AbortSignal and rejects before dispatching if already aborted', async () => {
      const controller = new AbortController();
      controller.abort();

      await expect(
        analyzeSingleJobDescription({
          apiKey: MOCK_KEY,
          model: MOCK_MODEL,
          targetRole: SAMPLE_ROLE,
          jdText: SAMPLE_JD,
          signal: controller.signal,
        })
      ).rejects.toMatchObject({
        category: 'CANCELLED',
      });
    });

    it('rejects late completion if isStale callback returns true', async () => {
      let isStale = false;
      globalThis.fetch = vi.fn().mockImplementation(async () => {
        isStale = true; // User changed inputs while request was in-flight
        return new Response(
          JSON.stringify({
            candidates: [
              {
                content: {
                  parts: [
                    {
                      text: JSON.stringify({
                        competencies: [],
                        idealNarrative: { summary: '', keyFocusAreas: [] },
                        keywords: [],
                      }),
                    },
                  ],
                },
              },
            ],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      });

      await expect(
        analyzeSingleJobDescription({
          apiKey: MOCK_KEY,
          model: MOCK_MODEL,
          targetRole: SAMPLE_ROLE,
          jdText: SAMPLE_JD,
          isStale: () => isStale,
        })
      ).rejects.toMatchObject({
        category: 'CANCELLED',
      });
    });
  });

  describe('ADR-44: Candidate-Facing Model Automation & Resilient JSON Parsing', () => {
    it('1. resolveDefaultModel selects gemini-2.5-flash when discovered', () => {
      const models: DiscoveredModel[] = [
        { name: 'models/gemini-1.5-pro', displayName: 'Gemini 1.5 Pro', supportedGenerationMethods: ['generateContent'] },
        { name: 'models/gemini-2.5-flash', displayName: 'Gemini 2.5 Flash', supportedGenerationMethods: ['generateContent'] },
        { name: 'models/gemma-2-9b-it', displayName: 'Gemma 2 9B IT', supportedGenerationMethods: ['generateContent'] },
      ];
      const res = resolveDefaultModel(models);
      expect(res.modelName).toBe('models/gemini-2.5-flash');
      expect(res.pricingNote).toContain('0.075');
    });

    it('2. resolveDefaultModel falls back to gemini-1.5-flash and never selects Gemma', () => {
      const models: DiscoveredModel[] = [
        { name: 'models/gemma-2-9b-it', displayName: 'Gemma 2 9B IT', supportedGenerationMethods: ['generateContent'] },
        { name: 'models/gemini-1.5-flash', displayName: 'Gemini 1.5 Flash', supportedGenerationMethods: ['generateContent'] },
      ];
      const res = resolveDefaultModel(models);
      expect(res.modelName).toBe('models/gemini-1.5-flash');
    });

    it('3. extractJsonPayload successfully parses pure JSON, code fences, preambles, and postambles', () => {
      const sample = JSON.stringify({ hello: 'world' });

      // Clean JSON
      expect(extractJsonPayload(sample)).toBe(sample);

      // Markdown fences
      expect(extractJsonPayload(`\`\`\`json\n${sample}\n\`\`\``)).toBe(sample);

      // Conversational preamble and closing note
      const noisy = `Here is the requested output:\n\n\`\`\`json\n${sample}\n\`\`\`\n\nHope this helps!`;
      expect(extractJsonPayload(noisy)).toBe(sample);

      // Conversational preamble without code fences
      const noisyNoFences = `Here is the analysis:\n${sample}\nEnd of response.`;
      expect(extractJsonPayload(noisyNoFences)).toBe(sample);
    });

    it('4. analyzeSingleJobDescription succeeds with conversational preamble from model response', async () => {
      const noisyText = `Here is the market intelligence analysis for the Senior Frontend Engineer role:
\`\`\`json
{
  "competencies": [
    {
      "name": "Frontend Engineering",
      "definition": "Building accessible web interfaces",
      "qualificationType": "mandatory",
      "sourceQuote": "5+ years of experience with React, TypeScript, and modern CSS architecture."
    }
  ],
  "idealNarrative": {
    "summary": "Proven frontend engineer with deep React knowledge.",
    "keyFocusAreas": ["React", "TypeScript", "Accessibility"]
  },
  "keywords": [
    {
      "keyword": "React",
      "category": "core_skill",
      "sourceQuoteSnippet": "5+ years of experience with React"
    }
  ]
}
\`\`\`
Let me know if you need more details!`;

      globalThis.fetch = vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            candidates: [
              {
                content: {
                  parts: [{ text: noisyText }],
                },
              },
            ],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        )
      );

      const res = await analyzeSingleJobDescription({
        apiKey: MOCK_KEY,
        targetRole: SAMPLE_ROLE,
        jdText: SAMPLE_JD,
      });

      expect(res.competencies.length).toBe(1);
      expect(res.competencies[0].name).toBe('Frontend Engineering');
      expect(res.groundedBaselineKeywords.find((k) => k.keyword === 'React')).toBeDefined();
    });
  });

  describe('ADR-45: Standard Competency Taxonomy, Bipartition & Control-Character JSON Repair', () => {
    it('1. extractJsonPayload successfully parses JSON with raw unescaped newlines and tabs inside string quotes', () => {
      // Raw string with literal newline and tab inside JSON string value
      const rawWithControlChars = '{\n  "sourceQuote": "Line 1 of bullet\nLine 2 with \ttab"\n}';
      
      // Standard JSON.parse would fail on rawWithControlChars due to unescaped control character
      expect(() => JSON.parse(rawWithControlChars)).toThrow();

      // extractJsonPayload fixes this by sanitizing control characters inside string literals
      const parsed = JSON.parse(extractJsonPayload(rawWithControlChars));
      expect(parsed.sourceQuote).toBe('Line 1 of bullet\nLine 2 with \ttab');
    });

    it('2. extractJsonPayload strips trailing commas before parsing', () => {
      const withTrailingComma = '{\n  "competencies": [\n    {"name": "Skill 1"},\n  ],\n}';
      const parsed = JSON.parse(extractJsonPayload(withTrailingComma));
      expect(parsed.competencies.length).toBe(1);
      expect(parsed.competencies[0].name).toBe('Skill 1');
    });

    it('3. auditMarketIntelligenceGrounding categorizes competencies into hard_skill and soft_skill', () => {
      const rawOutput: RawLlmJdOutput = {
        competencies: [
          {
            name: 'React Architecture',
            category: 'hard_skill',
            definition: 'Building modern web components with React',
            qualificationType: 'mandatory',
            sourceQuote: '5+ years of experience with React',
          },
          {
            name: 'Cross-Functional Collaboration',
            category: 'soft_skill',
            definition: 'Working with product designers and backend engineers',
            qualificationType: 'preferred',
            sourceQuote: 'Mentorship experience is desirable.',
          },
          {
            name: 'Legacy Competency Without Explicit Category',
            definition: 'General competency',
            qualificationType: 'mandatory',
          },
        ],
        idealNarrative: {
          summary: 'Experienced frontend professional.',
          keyFocusAreas: ['React', 'Mentorship'],
        },
        keywords: [],
      };

      const result = auditMarketIntelligenceGrounding(rawOutput, SAMPLE_ROLE, SAMPLE_JD, MOCK_MODEL);
      expect(result.competencies.length).toBe(3);

      const hard = result.competencies.find((c) => c.name === 'React Architecture');
      expect(hard?.category).toBe('hard_skill');

      const soft = result.competencies.find((c) => c.name === 'Cross-Functional Collaboration');
      expect(soft?.category).toBe('soft_skill');

      const legacy = result.competencies.find((c) => c.name === 'Legacy Competency Without Explicit Category');
      expect(legacy?.category).toBe('hard_skill');
    });
  });
});

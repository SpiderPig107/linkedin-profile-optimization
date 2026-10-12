import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { extractCareerFactBank, buildThinkingConfig } from '../src/services/geminiClient';
import { prepareFactBankPayload } from '../src/utils/factBankPreparer';
import { auditFactBankGrounding } from '../src/utils/factBankAuditor';
import type { LinkedInParseResult } from '../src/utils/linkedInArchiveParser';
import type { ExtractedLink } from '../src/utils/documentParsers';

describe('Milestone 3: Gemini Live Career Fact Bank Extraction & Conflict Detection (ADR-43)', () => {
  const MOCK_KEY = 'AIzaMockValidPrototypeKeyForFactBankTesting';
  const MOCK_MODEL = 'models/gemini-2.5-flash';

  const SAMPLE_CV_TEXT = `Alex Rivera · Lead Systems Architect
Experience:
Senior Solutions Architect | CloudScale Solutions
June 2021 - Present
- Designed multi-tenant event mesh reducing p99 API latency by 42%.
- Directed cloud database migrations across 12 distributed services.

Education:
B.S. in Computer Science | Stanford University
2015 - 2019
Honors: Magna Cum Laude.
`;

  const SAMPLE_PARSED_LINKEDIN: LinkedInParseResult = {
    success: true,
    status: 'complete',
    positions: [
      {
        company: 'CloudScale Solutions',
        title: 'Solutions Architect', // Note: Title differs from CV ("Senior Solutions Architect")
        startDate: '2021-06',
        endDate: 'Present',
        description: 'Architecting scalable cloud infrastructure.',
      },
    ],
    skills: [
      { name: 'Distributed Systems' },
      { name: 'Kubernetes' },
      { name: 'Event Mesh' },
    ],
    profile: {
      headline: 'Lead Systems Architect | Cloud Infrastructure',
      summary: 'Passionate about building resilient, low-latency architectures.',
    },
    education: [
      {
        school: 'Stanford University',
        degree: 'Bachelor of Science',
        fieldOfStudy: 'Computer Science',
        startDate: '2015',
        endDate: '2019',
        notes: 'Magna Cum Laude',
      },
    ],
    projects: [
      {
        title: 'OpenTelemetry Mesh Exporter',
        startDate: '2023',
        description: 'Open source trace exporter.',
        url: 'https://github.com/example/otel-mesh',
      },
    ],
    volunteering: [
      {
        organization: 'Code for Community',
        role: 'Technical Mentor',
        cause: 'Education',
        startDate: '2022',
        endDate: 'Present',
        description: 'Mentoring underrepresented engineers.',
      },
    ],
    certifications: [
      {
        name: 'AWS Certified Solutions Architect - Professional',
        authority: 'Amazon Web Services',
        startDate: '2022-01',
        endDate: '2025-01',
        licenseNumber: 'SECRET_LICENSE_12345', // CRITICAL: Must be stripped from AI payload
        url: 'https://aws.amazon.com/verification',
      },
    ],
    links: [],
    notices: [],
    supportedFilesFound: ['Positions.csv', 'Skills.csv', 'Profile.csv', 'Education.csv', 'Projects.csv', 'Volunteer_Experience.csv', 'Certifications.csv'],
    ignoredFilesCount: 0,
    formattedText: 'Formatted LinkedIn export text',
    sourceProvenance: 'Extracted Folder',
  };

  const SAMPLE_LINKS: ExtractedLink[] = [
    {
      id: 'link_1',
      label: 'GitHub Portfolio',
      url: 'https://github.com/alexrivera',
      kind: 'external_http',
      isClickable: true,
      source: 'embedded_hyperlink',
      occurrenceIndex: 1,
    },
    {
      id: 'link_2',
      label: 'Internal Anchor',
      url: '#section2',
      kind: 'internal_bookmark',
      isClickable: false,
      source: 'embedded_hyperlink',
      occurrenceIndex: 1,
    },
  ];

  let originalFetch: typeof globalThis.fetch;

  beforeEach(() => {
    originalFetch = globalThis.fetch;
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  describe('1. Explicit Model Selection & Input Validation', () => {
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
                        positions: [],
                        education: [],
                        certifications: [],
                        projects: [],
                        volunteering: [],
                        skills: [],
                        conflicts: [],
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

      await extractCareerFactBank({
        apiKey: MOCK_KEY,
        cvText: SAMPLE_CV_TEXT,
      });

      expect(globalThis.fetch).toHaveBeenCalledWith(
        expect.stringContaining('models/gemini-2.5-flash:generateContent'),
        expect.anything()
      );
    });

    it('rejects extraction if API key is missing', async () => {
      await expect(
        extractCareerFactBank({
          apiKey: '',
          model: MOCK_MODEL,
          cvText: SAMPLE_CV_TEXT,
        })
      ).rejects.toThrow('API key is required.');
    });

    it('rejects extraction if both CV and LinkedIn are missing', async () => {
      await expect(
        extractCareerFactBank({
          apiKey: MOCK_KEY,
          model: MOCK_MODEL,
          cvText: '',
          linkedInParsed: null,
          linkedInPastedText: '',
        })
      ).rejects.toThrow('Please provide at least one career source (CV or LinkedIn) to organize.');
    });
  });

  describe('2. Sanitization & Payload Exclusion Boundaries', () => {
    it('assigns deterministic local source IDs to chunks before dispatch', () => {
      const prepared = prepareFactBankPayload({
        cvText: SAMPLE_CV_TEXT,
        linkedInParsed: SAMPLE_PARSED_LINKEDIN,
        modelUsed: 'gemini-2.5-flash',
      });

      expect(prepared.sourceChunks.length).toBeGreaterThan(0);
      const chunkIds = prepared.sourceChunks.map((c) => c.id);
      expect(chunkIds.some((id) => id.startsWith('src_cv_c'))).toBe(true);
      expect(chunkIds.includes('src_li_pos_1')).toBe(true);
      expect(chunkIds.includes('src_li_edu_1')).toBe(true);
      expect(chunkIds.includes('src_li_cert_1')).toBe(true);
      expect(chunkIds.includes('src_li_proj_1')).toBe(true);
      expect(chunkIds.includes('src_li_vol_1')).toBe(true);
      expect(chunkIds.includes('src_li_skills')).toBe(true);
    });

    it('strictly excludes credential license numbers and private account records from payload', () => {
      const prepared = prepareFactBankPayload({
        cvText: SAMPLE_CV_TEXT,
        linkedInParsed: SAMPLE_PARSED_LINKEDIN,
        modelUsed: 'gemini-2.5-flash',
      });

      // Assert license number is NOT in any chunk text or formatted prompt
      expect(prepared.formattedPromptPayload).not.toContain('SECRET_LICENSE_12345');
      const certChunk = prepared.sourceChunks.find((c) => c.id === 'src_li_cert_1');
      expect(certChunk).toBeDefined();
      expect(certChunk?.text).not.toContain('SECRET_LICENSE_12345');
      expect(certChunk?.text).toContain('AWS Certified Solutions Architect - Professional');

      // Assert excluded sections summary
      expect(prepared.summary.excludedSections).toContain('Credential license numbers & certificate IDs');
      expect(prepared.summary.excludedSections).toContain('Account.csv & security settings');
    });
  });

  describe('3. Deterministic Source-Reference Grounding & "Both" Rule', () => {
    it('validates that "both" attribution is only allowed when supported by both sources', () => {
      const prepared = prepareFactBankPayload({
        cvText: SAMPLE_CV_TEXT,
        linkedInParsed: SAMPLE_PARSED_LINKEDIN,
        modelUsed: 'gemini-2.5-flash',
      });

      const audited = auditFactBankGrounding({
        raw: {
          positions: [
            {
              title: 'Senior Solutions Architect',
              employer: 'CloudScale Solutions',
              bullets: [
                {
                  text: 'Designed multi-tenant event mesh reducing p99 API latency by 42%.',
                  sourceReferences: ['src_cv_c_1'],
                },
              ],
              // Model falsely claims 'both' but references only CV chunk
              source: 'both',
              sourceReferences: ['src_cv_c_1'],
            },
          ],
        },
        sourceChunks: prepared.sourceChunks,
        summary: prepared.summary,
        existingLinks: SAMPLE_LINKS,
      });

      expect(audited.positions[0].title).toBe('Senior Solutions Architect');
      // Auditor downgrades 'both' to 'cv' because references are exclusively from CV
      expect(audited.positions[0].source).toBe('cv');
      expect(audited.positions[0].isSourceBacked).toBe(true);
    });

    it('flags unreferenced facts or facts with non-existent source IDs', () => {
      const prepared = prepareFactBankPayload({
        cvText: SAMPLE_CV_TEXT,
        linkedInParsed: SAMPLE_PARSED_LINKEDIN,
        modelUsed: 'gemini-2.5-flash',
      });

      const audited = auditFactBankGrounding({
        raw: {
          positions: [
            {
              title: 'Invented Vice President Role',
              employer: 'Imaginary Corp',
              bullets: [],
              source: 'cv',
              sourceReferences: ['src_nonexistent_id'],
            },
          ],
        },
        sourceChunks: prepared.sourceChunks,
        summary: prepared.summary,
        existingLinks: SAMPLE_LINKS,
      });

      expect(audited.positions[0].isSourceBacked).toBe(false);
      expect(audited.positions[0].auditNotice).toContain('Unresolved source references');
    });
  });

  describe('4. Transparent Conflict Detection Without Guessing or Silent Merging', () => {
    it('detects and flags differing job titles for the same employer between CV and LinkedIn', () => {
      const prepared = prepareFactBankPayload({
        cvText: SAMPLE_CV_TEXT,
        linkedInParsed: SAMPLE_PARSED_LINKEDIN,
        modelUsed: 'gemini-2.5-flash',
      });

      const audited = auditFactBankGrounding({
        raw: {
          positions: [
            {
              title: 'Senior Solutions Architect', // CV title
              employer: 'CloudScale Solutions',
              source: 'cv',
              sourceReferences: ['src_cv_c_1'],
            },
            {
              title: 'Solutions Architect', // LinkedIn title
              employer: 'CloudScale Solutions',
              source: 'linkedin',
              sourceReferences: ['src_li_pos_1'],
            },
          ],
        },
        sourceChunks: prepared.sourceChunks,
        summary: prepared.summary,
        existingLinks: SAMPLE_LINKS,
      });

      // Discrepancy must be flagged in conflicts array without merging
      expect(audited.conflicts.length).toBeGreaterThan(0);
      const titleConflict = audited.conflicts.find((c) => c.entityType === 'position');
      expect(titleConflict).toBeDefined();
      expect(titleConflict?.cvValue).toBe('Senior Solutions Architect');
      expect(titleConflict?.linkedInValue).toBe('Solutions Architect');
      expect(titleConflict?.status).toBe('unresolved');
    });
  });

  describe('5. Complete Career Section Preservation & Link Integration', () => {
    it('preserves volunteer experience, projects, and structured skills with provenance', () => {
      const prepared = prepareFactBankPayload({
        cvText: SAMPLE_CV_TEXT,
        linkedInParsed: SAMPLE_PARSED_LINKEDIN,
        modelUsed: 'gemini-2.5-flash',
      });

      const audited = auditFactBankGrounding({
        raw: {
          volunteering: [
            {
              organization: 'Code for Community',
              role: 'Technical Mentor',
              cause: 'Education',
              startDate: '2022',
              endDate: 'Present',
              source: 'linkedin',
              sourceReferences: ['src_li_vol_1'],
            },
          ],
          projects: [
            {
              title: 'OpenTelemetry Mesh Exporter',
              startDate: '2023',
              description: 'Open source trace exporter.',
              url: 'https://github.com/example/otel-mesh',
              source: 'linkedin',
              sourceReferences: ['src_li_proj_1'],
            },
          ],
          skills: [
            {
              name: 'Kubernetes',
              category: 'tool_technology',
              contextSnippet: 'Cloud infrastructure orchestration',
              source: 'linkedin',
              sourceReferences: ['src_li_skills'],
            },
          ],
        },
        sourceChunks: prepared.sourceChunks,
        summary: prepared.summary,
        existingLinks: SAMPLE_LINKS,
      });

      expect(audited.volunteering).toHaveLength(1);
      expect(audited.volunteering[0].organization).toBe('Code for Community');
      expect(audited.volunteering[0].role).toBe('Technical Mentor');

      expect(audited.projects).toHaveLength(1);
      expect(audited.projects[0].title).toBe('OpenTelemetry Mesh Exporter');

      expect(audited.skills).toHaveLength(1);
      expect(audited.skills[0].name).toBe('Kubernetes');
      expect(audited.skills[0].category).toBe('tool_technology');

      // Links inventory from local parser attached without fetching
      expect(audited.links).toHaveLength(2);
      expect(audited.links[0].isClickable).toBe(true);
      expect(audited.links[1].isClickable).toBe(false);
    });
  });

  describe('6. Lifecycle, Cancellation & Error Recovery', () => {
    it('aborts request immediately when AbortSignal is triggered', async () => {
      const controller = new AbortController();
      controller.abort();

      await expect(
        extractCareerFactBank({
          apiKey: MOCK_KEY,
          model: MOCK_MODEL,
          cvText: SAMPLE_CV_TEXT,
          signal: controller.signal,
        })
      ).rejects.toThrow('Background organization was cancelled.');
    });

    it('handles Google API errors cleanly without falling back to sample data', async () => {
      globalThis.fetch = vi.fn().mockResolvedValue({
        ok: false,
        status: 401,
        statusText: 'Unauthorized',
        json: async () => ({
          error: { message: 'API key not valid. Please pass a valid API key.' },
        }),
      } as unknown as Response);

      await expect(
        extractCareerFactBank({
          apiKey: MOCK_KEY,
          model: MOCK_MODEL,
          cvText: SAMPLE_CV_TEXT,
        })
      ).rejects.toThrow(/Google rejected the API key/);
    });

    it('returns structured result upon successful API response', async () => {
      const mockLlmResponse = {
        candidates: [
          {
            content: {
              parts: [
                {
                  text: JSON.stringify({
                    profile: {
                      headline: 'Lead Systems Architect',
                      sourceReferences: ['src_cv_c_1'],
                    },
                    positions: [
                      {
                        title: 'Senior Solutions Architect',
                        employer: 'CloudScale Solutions',
                        startDate: 'June 2021',
                        endDate: 'Present',
                        bullets: [
                          {
                            text: 'Designed multi-tenant event mesh reducing p99 API latency by 42%.',
                            sourceReferences: ['src_cv_c_1'],
                          },
                        ],
                        source: 'cv',
                        sourceReferences: ['src_cv_c_1'],
                      },
                    ],
                    education: [
                      {
                        school: 'Stanford University',
                        degree: 'B.S. in Computer Science',
                        startDate: '2015',
                        endDate: '2019',
                        source: 'cv',
                        sourceReferences: ['src_cv_c_1'],
                      },
                    ],
                    skills: [
                      {
                        name: 'Event Mesh',
                        category: 'tool_technology',
                        contextSnippet: 'Designed multi-tenant event mesh',
                        source: 'cv',
                        sourceReferences: ['src_cv_c_1'],
                      },
                    ],
                  }),
                },
              ],
            },
          },
        ],
      };

      globalThis.fetch = vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => mockLlmResponse,
      } as unknown as Response);

      const result = await extractCareerFactBank({
        apiKey: MOCK_KEY,
        model: MOCK_MODEL,
        cvText: SAMPLE_CV_TEXT,
        existingLinks: SAMPLE_LINKS,
      });

      expect(result.positions).toHaveLength(1);
      expect(result.positions[0].title).toBe('Senior Solutions Architect');
      expect(result.positions[0].isSourceBacked).toBe(true);
      expect(result.education).toHaveLength(1);
      expect(result.education[0].school).toBe('Stanford University');
      expect(result.skills).toHaveLength(1);
      expect(result.skills[0].name).toBe('Event Mesh');
      expect(result.links).toHaveLength(2);
      expect(result.sourceSummary.excludedSections.length).toBeGreaterThan(0);
      expect(result.reviewStatus).toBe('unreviewed');
    });
  });

  describe('8. ADR-49: Thinking Budget Zeroing & Exhaustive Extraction Mandate', () => {
    it('buildThinkingConfig returns thinkingBudget: 0 for Gemini 2.5 models', () => {
      expect(buildThinkingConfig('gemini-2.5-flash')).toEqual({
        thinkingConfig: { thinkingBudget: 0 },
      });
      expect(buildThinkingConfig('models/gemini-2.5-pro')).toEqual({
        thinkingConfig: { thinkingBudget: 0 },
      });
      expect(buildThinkingConfig('gemini-2.5-flash-preview')).toEqual({
        thinkingConfig: { thinkingBudget: 0 },
      });
    });

    it('buildThinkingConfig returns empty object for models without thinking support (Gemini 1.5 / 2.0)', () => {
      expect(buildThinkingConfig('gemini-1.5-flash')).toEqual({});
      expect(buildThinkingConfig('models/gemini-1.5-pro')).toEqual({});
      expect(buildThinkingConfig('gemini-2.0-flash')).toEqual({});
    });

    it('transmits thinkingBudget: 0 and exhaustive prompt mandate when using gemini-2.5-flash', async () => {
      let interceptedPayload: any = null;

      globalThis.fetch = vi.fn().mockImplementation((_url, options) => {
        interceptedPayload = JSON.parse(options.body);
        return Promise.resolve(
          new Response(
            JSON.stringify({
              candidates: [
                {
                  content: {
                    parts: [
                      {
                        text: JSON.stringify({
                          positions: [],
                          education: [],
                          certifications: [],
                          projects: [],
                          volunteering: [],
                          skills: [],
                          conflicts: [],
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
      });

      await extractCareerFactBank({
        apiKey: MOCK_KEY,
        model: 'gemini-2.5-flash',
        cvText: SAMPLE_CV_TEXT,
      });

      expect(interceptedPayload).not.toBeNull();
      expect(interceptedPayload.generationConfig).toEqual(
        expect.objectContaining({
          thinkingConfig: { thinkingBudget: 0 },
          maxOutputTokens: 8192,
        })
      );
      expect(interceptedPayload.systemInstruction.parts[0].text).toContain(
        'EXHAUSTIVE EXTRACTION MANDATE'
      );
    });

    it('omits thinkingConfig when using gemini-1.5-flash to avoid HTTP 400 INVALID_ARGUMENT', async () => {
      let interceptedPayload: any = null;

      globalThis.fetch = vi.fn().mockImplementation((_url, options) => {
        interceptedPayload = JSON.parse(options.body);
        return Promise.resolve(
          new Response(
            JSON.stringify({
              candidates: [
                {
                  content: {
                    parts: [
                      {
                        text: JSON.stringify({
                          positions: [],
                          education: [],
                          certifications: [],
                          projects: [],
                          volunteering: [],
                          skills: [],
                          conflicts: [],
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
      });

      await extractCareerFactBank({
        apiKey: MOCK_KEY,
        model: 'gemini-1.5-flash',
        cvText: SAMPLE_CV_TEXT,
      });

      expect(interceptedPayload).not.toBeNull();
      expect(interceptedPayload.generationConfig.thinkingConfig).toBeUndefined();
    });
  });
});


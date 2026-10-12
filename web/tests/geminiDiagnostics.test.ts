import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  diagnoseLiveCompetencyGaps,
  synthesizeLivePositioningArchetypes,
} from '../src/services/geminiClient';
import type { LiveDiagnosticResult, LiveArchetypesResult } from '../src/types/liveDiagnostics';
import type { LiveFactBankResult } from '../src/types/liveFactBank';
import type { LiveMarketIntelligenceResult } from '../src/types/liveMarketIntelligence';

describe('Milestone 4A: Gemini Live Competency Diagnostics & Strategic Positioning (ADR-47)', () => {
  const MOCK_KEY = 'AIzaMockValidDiagnosticTestingKey12345';
  const MOCK_MODEL = 'models/gemini-2.5-flash';

  const MOCK_FACT_BANK: LiveFactBankResult = {
    positions: [
      {
        id: 'pos_1',
        title: 'Solutions Architect',
        employer: 'CloudScale Solutions',
        startDate: '2021-06',
        endDate: 'Present',
        isCurrentRole: true,
        bullets: [
          {
            id: 'b1',
            text: 'Designed multi-tenant event mesh reducing p99 API latency by 42%.',
            sourceReferences: ['src_1'],
            isSourceBacked: true,
          },
        ],
        source: 'cv',
        sourceReferences: ['src_1'],
        isSourceBacked: true,
      },
      {
        id: 'pos_2',
        title: 'Data Engineer',
        employer: 'DataCore Inc',
        startDate: '2018-08',
        endDate: '2021-05',
        isCurrentRole: false,
        bullets: [
          {
            id: 'b2',
            text: 'Engineered daily ETL reporting pipeline processing 40M records.',
            sourceReferences: ['src_2'],
            isSourceBacked: true,
          },
        ],
        source: 'cv',
        sourceReferences: ['src_2'],
        isSourceBacked: true,
      },
    ],
    education: [
      {
        id: 'edu_1',
        school: 'Stanford University',
        degree: 'B.S.',
        fieldOfStudy: 'Computer Science',
        startDate: '2015',
        endDate: '2019',
        source: 'cv',
        sourceReferences: ['src_3'],
        isSourceBacked: true,
      },
    ],
    certifications: [
      {
        id: 'cert_1',
        name: 'AWS Certified Solutions Architect',
        authority: 'Amazon Web Services',
        source: 'cv',
        sourceReferences: ['src_4'],
        isSourceBacked: true,
      },
    ],
    skills: [
      {
        id: 'sk_1',
        name: 'Kafka',
        source: 'cv',
        sourceReferences: ['src_5'],
        isSourceBacked: true,
      },
      {
        id: 'sk_2',
        name: 'Kubernetes',
        source: 'cv',
        sourceReferences: ['src_5'],
        isSourceBacked: true,
      },
      {
        id: 'sk_3',
        name: 'Python',
        source: 'cv',
        sourceReferences: ['src_5'],
        isSourceBacked: true,
      },
    ],
    projects: [],
    volunteering: [],
    links: [],
    conflicts: [],
    sourceChunks: [],
    sourceSummary: {
      cvIncluded: true,
      cvCharCount: 500,
      cvSourceLabel: 'CV.docx',
      linkedInIncluded: false,
      linkedInRecordCount: 0,
      linkedInSourceLabel: '',
      modelUsed: 'gemini-2.5-flash',
      sanitizedPayloadCharCount: 500,
      excludedSections: [],
    },
    extractedAt: new Date().toISOString(),
    reviewStatus: 'unreviewed',
  };

  const MOCK_MARKET_INTEL: LiveMarketIntelligenceResult = {
    targetRole: 'Lead Systems Architect',
    modelUsed: 'models/gemini-2.5-flash',
    isSingleJdScope: true,
    singleJdLimitationNote: 'Single JD analysis',
    idealNarrative: {
      summary: 'Senior systems architect leading real-time data mesh and distributed platform architecture.',
      keyFocusAreas: ['Event-Driven Architecture', 'Distributed Systems'],
    },
    competencies: [
      {
        id: 'comp_1',
        name: 'High-Throughput Distributed Messaging',
        category: 'hard_skill',
        qualificationType: 'mandatory',
        definition: 'Real-time event streaming and message broker architecture.',
        sourceQuote: 'High throughput streaming',
        isQuoteVerified: true,
      },
    ],
    keywords: [],
    groundedBaselineKeywords: [],
    excludedKeywords: [],
    reviewKeywords: [],
    eligibleKeywordsCount: 0,
    excludedKeywordsCount: 0,
    reviewKeywordsCount: 0,
    analyzedAt: new Date().toISOString(),
  };

  let originalFetch: typeof globalThis.fetch;

  beforeEach(() => {
    originalFetch = globalThis.fetch;
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  describe('diagnoseLiveCompetencyGaps()', () => {
    const mockSuccessDiagnosticPayload: LiveDiagnosticResult = {
      matchedStrengths: [
        {
          competencyName: 'High-Throughput Distributed Messaging',
          category: 'hard_skill',
          evidenceSummary: 'Architected event mesh reducing p99 latency by 42%',
          sourceRole: 'Solutions Architect at CloudScale Solutions',
        },
      ],
      criticalGaps: [
        {
          competencyName: 'Real-Time Stream Processing Frameworks',
          category: 'hard_skill',
          doubtDescription: 'Lacks dedicated Flink or Spark streaming experience.',
          severity: 'moderate',
        },
      ],
      primaryRecruiterDoubt: 'How much operational latency reduction did the DataCore ETL pipelines actually deliver?',
      xyzSufficiencyScore: 82,
      isXyzSufficient: true,
      clarificationQuestions: [
        {
          id: 'q1',
          targetAccomplishment: 'Engineered daily ETL reporting pipeline processing 40M records.',
          questionText: 'What was the runtime improvement or turnaround time for the DataCore reporting pipeline?',
          options: [
            'Reduced pipeline runtime from 6 hours to 45 minutes.',
            'Maintained 99.9% on-time SLA delivery.',
            'Metric not tracked / prefer to skip',
          ],
          missingAspect: 'metric',
        },
      ],
      diagnosedAt: new Date().toISOString(),
    };

    it('successfully sends fact bank and parses structured diagnostic JSON', async () => {
      globalThis.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          candidates: [
            {
              content: {
                parts: [
                  {
                    text: JSON.stringify(mockSuccessDiagnosticPayload),
                  },
                ],
              },
            },
          ],
        }),
      } as unknown as Response);

      const result = await diagnoseLiveCompetencyGaps({
        apiKey: MOCK_KEY,
        model: MOCK_MODEL,
        factBank: MOCK_FACT_BANK,
        marketIntelligence: MOCK_MARKET_INTEL,
      });

      expect(result.matchedStrengths).toHaveLength(1);
      expect(result.matchedStrengths[0].competencyName).toBe('High-Throughput Distributed Messaging');
      expect(result.criticalGaps).toHaveLength(1);
      expect(result.primaryRecruiterDoubt).toContain('DataCore');
      expect(result.xyzSufficiencyScore).toBe(82);
      expect(result.isXyzSufficient).toBe(true);
      expect(result.clarificationQuestions).toHaveLength(1);
    });

    it('extracts valid JSON even when wrapped in markdown code blocks', async () => {
      const wrappedJson = '```json\n' + JSON.stringify(mockSuccessDiagnosticPayload) + '\n```';
      globalThis.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          candidates: [
            {
              content: {
                parts: [{ text: wrappedJson }],
              },
            },
          ],
        }),
      } as unknown as Response);

      const result = await diagnoseLiveCompetencyGaps({
        apiKey: MOCK_KEY,
        factBank: MOCK_FACT_BANK,
        marketIntelligence: MOCK_MARKET_INTEL,
      });

      expect(result.matchedStrengths).toHaveLength(1);
      expect(result.xyzSufficiencyScore).toBe(82);
    });

    it('throws GeminiApiError on 401 unauthorized', async () => {
      globalThis.fetch = vi.fn().mockResolvedValue({
        ok: false,
        status: 401,
        json: async () => ({
          error: {
            code: 401,
            message: 'API_KEY_INVALID: API key not valid.',
            status: 'UNAUTHENTICATED',
          },
        }),
      } as unknown as Response);

      await expect(
        diagnoseLiveCompetencyGaps({
          apiKey: 'invalid-key',
          factBank: MOCK_FACT_BANK,
          marketIntelligence: MOCK_MARKET_INTEL,
        })
      ).rejects.toMatchObject({
        category: 'AUTHENTICATION_FAILED',
      });
    });

    it('throws GeminiApiError with CANCELLED when abort signal is triggered', async () => {
      const controller = new AbortController();
      controller.abort();

      await expect(
        diagnoseLiveCompetencyGaps({
          apiKey: MOCK_KEY,
          factBank: MOCK_FACT_BANK,
          marketIntelligence: MOCK_MARKET_INTEL,
          signal: controller.signal,
        })
      ).rejects.toMatchObject({
        category: 'CANCELLED',
      });
    });

    it('throws GeminiApiError if factBank or marketIntelligence is invalid', async () => {
      await expect(
        diagnoseLiveCompetencyGaps({
          apiKey: MOCK_KEY,
          factBank: null as any,
          marketIntelligence: MOCK_MARKET_INTEL,
        })
      ).rejects.toMatchObject({
        category: 'INVALID_ARGUMENT',
      });
    });
  });

  describe('synthesizeLivePositioningArchetypes()', () => {
    const mockArchetypesPayload: LiveArchetypesResult = {
      archetypes: [
        {
          id: 'specialist_a',
          title: 'Event-Driven Systems Specialist',
          elevatorHook: 'Deep domain authority in high-throughput messaging and low-latency cloud architecture.',
          strategicThesis: 'Positions candidate as technical subject matter expert who solves complex streaming bottlenecks.',
          targetRecruiterFocus: 'Specialized Distributed Systems Architect searches',
          tradeOffs: {
            pros: ['Maximizes technical credibility for tier-1 platform teams', 'Dominates distributed systems searches'],
            cons: ['De-emphasizes broad product engineering leadership', 'Narrower fit for generic full-stack roles'],
          },
        },
        {
          id: 'specialist_b',
          title: 'Platform Reliability & Scale Architect',
          elevatorHook: 'Quantitative rigor in latency reduction and enterprise-grade resilience.',
          strategicThesis: 'Emphasizes measurable ROI and multi-tenant performance engineering.',
          targetRecruiterFocus: 'Site reliability and infrastructure governance searches',
          tradeOffs: {
            pros: ['Demonstrates hard ROI metrics (42% p99 reduction)', 'Appeals to infrastructure leadership'],
            cons: ['May appear infrastructure-centric rather than application-centric', 'Higher expectations on deep SRE tools'],
          },
        },
        {
          id: 'balanced_hybrid',
          title: 'Strategic Data Mesh Architect',
          elevatorHook: 'Bridging high-scale streaming infrastructure with modern enterprise data governance.',
          strategicThesis: 'The versatile architect who can both design high-speed event meshes and align data analytics pipelines.',
          targetRecruiterFocus: 'Data mesh and enterprise modernization roles',
          tradeOffs: {
            pros: ['Broadest appeal across data and infrastructure hiring managers', 'Highlights cross-functional leverage'],
            cons: ['Slightly diluted specialization compared to pure event-mesh engineer', 'Requires balancing two domains'],
          },
        },
      ],
      synthesizedAt: new Date().toISOString(),
    };

    it('synthesizes 3 distinct positioning archetypes with complete tradeOffs', async () => {
      globalThis.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          candidates: [
            {
              content: {
                parts: [
                  {
                    text: JSON.stringify(mockArchetypesPayload),
                  },
                ],
              },
            },
          ],
        }),
      } as unknown as Response);

      const result = await synthesizeLivePositioningArchetypes({
        apiKey: MOCK_KEY,
        model: MOCK_MODEL,
        factBank: MOCK_FACT_BANK,
        marketIntelligence: MOCK_MARKET_INTEL,
        clarificationAnswers: [
          {
            questionId: 'q1',
            selectedOption: 'Reduced pipeline runtime from 6 hours to 45 minutes.',
          },
        ],
      });

      expect(result.archetypes).toHaveLength(3);
      expect(result.archetypes[0].id).toBe('specialist_a');
      expect(result.archetypes[0].title).toBe('Event-Driven Systems Specialist');
      expect(result.archetypes[0].tradeOffs.pros).toHaveLength(2);
      expect(result.archetypes[0].tradeOffs.cons).toHaveLength(2);
    });

    it('handles synthesis with empty or skipped clarification answers', async () => {
      globalThis.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          candidates: [
            {
              content: {
                parts: [{ text: JSON.stringify(mockArchetypesPayload) }],
              },
            },
          ],
        }),
      } as unknown as Response);

      const result = await synthesizeLivePositioningArchetypes({
        apiKey: MOCK_KEY,
        factBank: MOCK_FACT_BANK,
        marketIntelligence: MOCK_MARKET_INTEL,
        clarificationAnswers: [],
      });

      expect(result.archetypes).toHaveLength(3);
    });

    it('throws GeminiApiError with CANCELLED when abort signal is triggered', async () => {
      const controller = new AbortController();
      controller.abort();

      await expect(
        synthesizeLivePositioningArchetypes({
          apiKey: MOCK_KEY,
          factBank: MOCK_FACT_BANK,
          marketIntelligence: MOCK_MARKET_INTEL,
          signal: controller.signal,
        })
      ).rejects.toMatchObject({
        category: 'CANCELLED',
      });
    });

    it('throws GeminiApiError if factBank or marketIntelligence is invalid', async () => {
      await expect(
        synthesizeLivePositioningArchetypes({
          apiKey: MOCK_KEY,
          factBank: null as any,
          marketIntelligence: MOCK_MARKET_INTEL,
        })
      ).rejects.toMatchObject({
        category: 'INVALID_ARGUMENT',
      });
    });
  });
});

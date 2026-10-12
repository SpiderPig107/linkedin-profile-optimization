import React, { useState, useRef, useEffect } from 'react';
import { mayaChenScenario } from '../fixtures/mayaChenScenario';
import { alexRiveraScenario } from '../fixtures/alexRiveraScenario';
import { validateAndParseFile, type ExtractedLink } from '../utils/documentParsers';
import {
  parseLinkedInFiles,
  type LinkedInImportNotice,
  type DuplicateFileConflict,
  type LinkedInParseResult,
} from '../utils/linkedInArchiveParser';
import {
  analyzeSingleJobDescription,
  resolveDefaultModel,
  DiscoveredModel,
  GeminiApiError,
  diagnoseLiveCompetencyGaps,
  synthesizeLivePositioningArchetypes,
} from '../services/geminiClient';
import type { LiveMarketIntelligenceResult } from '../types/liveMarketIntelligence';
import type { LiveFactBankResult } from '../types/liveFactBank';
import type {
  LiveDiagnosticResult,
  LiveArchetypesResult,
  ClarificationAnswer,
} from '../types/liveDiagnostics';
import { LiveFactBankSection } from './LiveFactBankSection';

export interface Stage1FlowProps {
  scenarioId?: 'maya' | 'alex';
  onRestartDemo: () => void;
  onExitDemo: () => void;
  onSwitchToByok: () => void;
  onIntakeModeChange?: (mode: 'sample' | 'personal') => void;
  onProceedToStage2?: (params: {
    archetypeId: string;
    clarificationId: string;
    clarificationAnswer?: string;
  }) => void;
  byokApiKey?: string | null;
  discoveredModels?: DiscoveredModel[];
}

type StepId =
  | 'step1_roles'
  | 'step1_market_intel'
  | 'step1_intake'
  | 'step1_verify'
  | 'step1_diagnosis'
  | 'step1_clarify'
  | 'step1_positioning'
  | 'step1_summary';

// Fixed in-memory synthetic test fixtures for layout verification ONLY.
// Real candidate documents, personal text, filenames, and credentials are NEVER serialized to URLs.
const SYNTHETIC_FIXTURE_CV_NAME = 'synthetic_test_resume.docx';
const SYNTHETIC_FIXTURE_CV_TEXT = 'Synthetic Test Candidate · Systems Architect\n5 years experience leading enterprise data pipelines, Snowflake, dbt, and cloud data governance.\nExtracted text fixture for visual layout verification only.';
const SYNTHETIC_FIXTURE_LI_TEXT = 'Synthetic LinkedIn Headline: Systems Architect | Modern Data Stack\nSummary: Specializing in self-serve BI and data mesh architectures.\nExtracted text fixture for visual layout verification only.';

export const Stage1Flow: React.FC<Stage1FlowProps> = ({
  scenarioId = 'alex',
  onRestartDemo,
  onExitDemo,
  onSwitchToByok,
  onIntakeModeChange,
  onProceedToStage2,
  byokApiKey,
  discoveredModels = [],
}) => {
  const scenario = scenarioId === 'maya' ? mayaChenScenario : alexRiveraScenario;

  const searchParams = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
  const initialStep = (searchParams?.get('step') as StepId) || 'step1_roles';
  const initialIntakeMode = searchParams?.get('intakeMode') === 'personal' ? 'personal' : 'sample';

  // Fixed synthetic fixture identifier strictly for automated screenshot capture.
  // Arbitrary user inputs or files are never hydrated from URL search parameters.
  const isDevSyntheticFixture = searchParams?.get('devFixture') === 'b1_filled';

  // Active step in Stage 1
  const [currentStep, setCurrentStep] = useState<StepId>(initialStep);

  // Intake mode: 'sample' (Prepared Maya Chen demo) | 'personal' (Personal document import & preview)
  const [intakeMode, setIntakeMode] = useState<'sample' | 'personal'>(initialIntakeMode);

  // Milestone 2: Single-JD Live Analysis State (ADR-42)
  const isByokAvailable = Boolean(byokApiKey && byokApiKey.trim().length > 0);
  const [activeRoleSource, setActiveRoleSource] = useState<'sample' | 'personal_byok'>(
    isByokAvailable || initialIntakeMode === 'personal' ? 'personal_byok' : 'sample'
  );
  const [liveTargetRole, setLiveTargetRole] = useState<string>('');
  const [liveJdText, setLiveJdText] = useState<string>('');
  const resolvedModelInfo = resolveDefaultModel(discoveredModels);
  const [selectedModel, setSelectedModel] = useState<string>(resolvedModelInfo.modelName);

  useEffect(() => {
    setSelectedModel(resolvedModelInfo.modelName);
  }, [discoveredModels]);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [liveAnalysisResult, setLiveAnalysisResult] = useState<LiveMarketIntelligenceResult | null>(null);
  const [isResultOutdated, setIsResultOutdated] = useState<boolean>(false);

  const activeAnalysisEpochRef = useRef<number>(0);
  const activeAnalysisControllerRef = useRef<AbortController | null>(null);

  // Invalidate in-flight analysis when unmounting
  useEffect(() => {
    return () => {
      activeAnalysisEpochRef.current += 1;
      if (activeAnalysisControllerRef.current) {
        activeAnalysisControllerRef.current.abort();
        activeAnalysisControllerRef.current = null;
      }
    };
  }, []);

  const cancelAnalysis = () => {
    activeAnalysisEpochRef.current += 1;
    if (activeAnalysisControllerRef.current) {
      activeAnalysisControllerRef.current.abort();
      activeAnalysisControllerRef.current = null;
    }
    setIsAnalyzing(false);
    setAnalysisError('Analysis was cancelled.');
  };

  const handleRoleChange = (val: string) => {
    setLiveTargetRole(val);
    if (liveAnalysisResult) {
      setIsResultOutdated(true);
    }
  };

  const handleJdTextChange = (val: string) => {
    setLiveJdText(val);
    if (liveAnalysisResult) {
      setIsResultOutdated(true);
    }
  };

  const handleRunAnalysis = async () => {
    if (!byokApiKey?.trim()) {
      setAnalysisError('No API key provided. Please connect your Gemini API key in setup.');
      return;
    }
    const modelToUse = selectedModel?.trim() || resolvedModelInfo.modelName;
    if (!liveTargetRole.trim()) {
      setAnalysisError('Please enter a target role title.');
      return;
    }
    if (!liveJdText.trim() || liveJdText.trim().length < 30) {
      setAnalysisError('Please paste a complete job description (at least 30 characters).');
      return;
    }

    activeAnalysisEpochRef.current += 1;
    const thisEpoch = activeAnalysisEpochRef.current;
    const controller = new AbortController();
    activeAnalysisControllerRef.current = controller;

    setIsAnalyzing(true);
    setAnalysisError(null);

    try {
      const res = await analyzeSingleJobDescription({
        apiKey: byokApiKey,
        model: modelToUse,
        targetRole: liveTargetRole,
        jdText: liveJdText,
        signal: controller.signal,
        isStale: () => thisEpoch !== activeAnalysisEpochRef.current,
      });

      if (thisEpoch !== activeAnalysisEpochRef.current || controller.signal.aborted) {
        return;
      }

      setIsAnalyzing(false);
      setLiveAnalysisResult(res);
      setIsResultOutdated(false);
      setCurrentStep('step1_market_intel');
    } catch (err: unknown) {
      if (thisEpoch !== activeAnalysisEpochRef.current) return;
      setIsAnalyzing(false);
      const apiErr = err as GeminiApiError;
      if (apiErr.category === 'CANCELLED' || controller.signal.aborted) {
        setAnalysisError('Analysis was cancelled.');
      } else {
        setAnalysisError(apiErr.message || 'Failed to analyze job description.');
      }
    } finally {
      if (thisEpoch === activeAnalysisEpochRef.current) {
        activeAnalysisControllerRef.current = null;
      }
    }
  };

  React.useEffect(() => {
    onIntakeModeChange?.(intakeMode);
  }, [intakeMode, onIntakeModeChange]);

  // Intake selection (Step 1.2)
  const [intakeSource, setIntakeSource] = useState<'both' | 'cv' | 'linkedin'>('both');

  // Personal CV intake state (Increment B1)
  const [cvMethod, setCvMethod] = useState<'paste' | 'upload'>(isDevSyntheticFixture ? 'upload' : 'paste');
  const [cvPastedText, setCvPastedText] = useState<string>('');
  const [cvFileText, setCvFileText] = useState<string>(isDevSyntheticFixture ? SYNTHETIC_FIXTURE_CV_TEXT : '');
  const [cvFileName, setCvFileName] = useState<string>(isDevSyntheticFixture ? SYNTHETIC_FIXTURE_CV_NAME : '');
  const [cvLinks, setCvLinks] = useState<ExtractedLink[]>([]);
  const [cvError, setCvError] = useState<string | null>(null);
  const [cvWarning, setCvWarning] = useState<string | null>(
    isDevSyntheticFixture ? 'Plain text extracted. DOCX formatting, tables, and styling are simplified. Check text for completeness.' : null
  );
  const [cvFileLoading, setCvFileLoading] = useState<boolean>(false);

  // Personal LinkedIn intake state (Increment B1 & B2.1)
  const [linkedinMethod, setLinkedinMethod] = useState<'paste' | 'upload' | 'folder' | 'multi_csv' | 'zip'>('paste');
  const [linkedinPastedText, setLinkedinPastedText] = useState<string>(isDevSyntheticFixture ? SYNTHETIC_FIXTURE_LI_TEXT : '');
  const [linkedInFileText, setLinkedinFileText] = useState<string>('');
  const [linkedinFileName, setLinkedinFileName] = useState<string>('');
  const [linkedinError, setLinkedinError] = useState<string | null>(null);
  const [linkedInWarning, setLinkedinWarning] = useState<string | null>(null);
  const [linkedinFileLoading, setLinkedinFileLoading] = useState<boolean>(false);
  const [linkedInProgressText, setLinkedInProgressText] = useState<string>('');
  const [linkedInNotices, setLinkedInNotices] = useState<LinkedInImportNotice[]>([]);
  const [linkedInLinks, setLinkedInLinks] = useState<ExtractedLink[]>([]);
  const [linkedInConflicts, setLinkedInConflicts] = useState<DuplicateFileConflict[] | null>(null);
  const [pendingConflictFiles, setPendingConflictFiles] = useState<File[] | null>(null);
  const [chosenConflictPaths, setChosenConflictPaths] = useState<Record<string, string>>({});
  const [linkedInParsedResult, setLinkedInParsedResult] = useState<LinkedInParseResult | null>(null);
  const linkedInTxIdRef = React.useRef<number>(0);

  const cancelLinkedInImport = () => {
    linkedInTxIdRef.current += 1;
    setLinkedinFileLoading(false);
    setLinkedInProgressText('');
    setLinkedInConflicts(null);
    setPendingConflictFiles(null);
    setChosenConflictPaths({});
  };

  const handleLinkedInFilesSelected = async (selectedFiles: File[], chosenFiles?: Record<string, string>) => {
    if (!selectedFiles || selectedFiles.length === 0) return;
    const txId = linkedInTxIdRef.current + 1;
    linkedInTxIdRef.current = txId;

    setLinkedinFileLoading(true);
    setLinkedInProgressText('Evaluating selected files in local memory...');
    setLinkedinError(null);
    setLinkedInConflicts(null);
    setPendingConflictFiles(selectedFiles);

    try {
      const res = await parseLinkedInFiles(selectedFiles, {
        chosenFiles,
        isCancelled: () => linkedInTxIdRef.current !== txId,
      });

      // Discard results if transaction was superseded or cancelled
      if (linkedInTxIdRef.current !== txId) return;

      setLinkedinFileLoading(false);
      setLinkedInProgressText('');

      if (res.status === 'conflict_requires_choice' && res.conflicts && res.conflicts.length > 0) {
        setLinkedInConflicts(res.conflicts);
        return;
      }

      if (res.success && res.formattedText) {
        setLinkedinFileText(res.formattedText);
        setLinkedinFileName(res.sourceProvenance);
        setLinkedInNotices(res.notices);
        setLinkedInLinks(res.links || []);
        setLinkedInParsedResult(res);
        setLinkedInConflicts(null);
        setPendingConflictFiles(null);
        if (res.status === 'imported_with_warnings') {
          const warnCount = res.notices.filter((n) => n.severity === 'warning').length;
          setLinkedinWarning(`Imported with ${warnCount} warning(s). Review Import Notices below.`);
        } else {
          setLinkedinWarning(null);
        }
        setIntakeValidationError(null);
      } else {
        // Retain previous successful state!
        setLinkedinError(res.error || 'Failed to process LinkedIn export.');
      }
    } catch (err: unknown) {
      if (linkedInTxIdRef.current !== txId) return;
      setLinkedinFileLoading(false);
      setLinkedInProgressText('');
      const msg = err instanceof Error ? err.message : 'Unknown parsing error';
      setLinkedinError(`Failed to read LinkedIn files: ${msg}`);
    }
  };

  // Validation message for Step 1.2 advancement
  const [intakeValidationError, setIntakeValidationError] = useState<string | null>(null);

  // Clarification selection (Step 1.5)
  const [selectedClarificationOpt, setSelectedClarificationOpt] = useState<string>('opt-confirmed');
  const [clarificationAnswer, setClarificationAnswer] = useState<string>(
    scenario.clarification.preparedOptions[0].userAnswer
  );

  // Strategic positioning selection (Step 1.6)
  const [selectedArchetypeId, setSelectedArchetypeId] = useState<string>('arch-a');

  // Accordion drawer states
  const [expandedRoleId, setExpandedRoleId] = useState<string | null>('role-1');
  const [showFactDetails, setShowFactDetails] = useState<boolean>(true);
  const [showPassages, setShowPassages] = useState<boolean>(false);

  // Whether user skipped clarification in 1.4 or 1.5
  const [skippedClarification, setSkippedClarification] = useState<boolean>(false);

  // Active clarification option object
  const activeOptObj =
    scenario.clarification.preparedOptions.find((o) => o.id === selectedClarificationOpt) ||
    scenario.clarification.preparedOptions[0];

  // Milestone 4A: Live Competency Diagnostics & Strategic Positioning (ADR-47)
  const [liveFactBank, setLiveFactBank] = useState<LiveFactBankResult | null>(null);
  const [liveDiagnostic, setLiveDiagnostic] = useState<LiveDiagnosticResult | null>(null);
  const [isDiagnosing, setIsDiagnosing] = useState<boolean>(false);
  const [diagnosticError, setDiagnosticError] = useState<string | null>(null);
  const activeDiagnosticEpochRef = useRef<number>(0);
  const activeDiagnosticControllerRef = useRef<AbortController | null>(null);

  const [liveArchetypes, setLiveArchetypes] = useState<LiveArchetypesResult | null>(null);
  const [isSynthesizingArchetypes, setIsSynthesizingArchetypes] = useState<boolean>(false);
  const [archetypesError, setArchetypesError] = useState<string | null>(null);
  const [selectedLiveArchetypeId, setSelectedLiveArchetypeId] = useState<'specialist_a' | 'specialist_b' | 'balanced_hybrid'>('specialist_a');
  const [liveClarificationAnswers, setLiveClarificationAnswers] = useState<ClarificationAnswer[]>([]);
  const activeArchetypesEpochRef = useRef<number>(0);
  const activeArchetypesControllerRef = useRef<AbortController | null>(null);

  // Invalidate in-flight diagnostic and archetype tasks when unmounting
  useEffect(() => {
    return () => {
      activeDiagnosticEpochRef.current += 1;
      if (activeDiagnosticControllerRef.current) {
        activeDiagnosticControllerRef.current.abort();
        activeDiagnosticControllerRef.current = null;
      }
      activeArchetypesEpochRef.current += 1;
      if (activeArchetypesControllerRef.current) {
        activeArchetypesControllerRef.current.abort();
        activeArchetypesControllerRef.current = null;
      }
    };
  }, []);

  const cancelDiagnosis = () => {
    activeDiagnosticEpochRef.current += 1;
    if (activeDiagnosticControllerRef.current) {
      activeDiagnosticControllerRef.current.abort();
      activeDiagnosticControllerRef.current = null;
    }
    setIsDiagnosing(false);
    setDiagnosticError('Diagnostic analysis was cancelled.');
  };

  const cancelArchetypesSynthesis = () => {
    activeArchetypesEpochRef.current += 1;
    if (activeArchetypesControllerRef.current) {
      activeArchetypesControllerRef.current.abort();
      activeArchetypesControllerRef.current = null;
    }
    setIsSynthesizingArchetypes(false);
    setArchetypesError('Positioning synthesis was cancelled.');
  };

  const getEffectiveMarketIntel = (): LiveMarketIntelligenceResult => {
    if (liveAnalysisResult) return liveAnalysisResult;
    return {
      targetRole: liveTargetRole.trim() || 'Senior Systems Architect',
      modelUsed: selectedModel || resolvedModelInfo.modelName,
      isSingleJdScope: true,
      singleJdLimitationNote: 'Synthesized baseline from role target title.',
      idealNarrative: {
        summary: 'Senior professional driving technical execution, architecture, and measurable business outcomes.',
        keyFocusAreas: ['Technical Craft', 'Cross-Functional Leadership', 'Measurable Delivery'],
      },
      competencies: [
        {
          id: 'comp_core',
          name: 'Core Technical & Strategic Craft',
          category: 'hard_skill',
          definition: 'Demonstrated mastery in core discipline competencies.',
          qualificationType: 'mandatory',
          sourceQuote: 'Core role requirements',
          isQuoteVerified: true,
        },
        {
          id: 'comp_lead',
          name: 'Cross-Functional Leadership & Execution',
          category: 'soft_skill',
          definition: 'Collaborative problem solving and measurable delivery.',
          qualificationType: 'mandatory',
          sourceQuote: 'Cross-functional leadership',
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
  };

  const handleRunDiagnosis = async (factBankToUse?: LiveFactBankResult) => {
    const bank = factBankToUse || liveFactBank;
    if (!bank) {
      setDiagnosticError('No career fact bank available. Please extract your facts first.');
      return;
    }
    if (!byokApiKey?.trim()) {
      setDiagnosticError('No API key provided. Please connect your Gemini API key in setup.');
      return;
    }

    activeDiagnosticEpochRef.current += 1;
    const thisEpoch = activeDiagnosticEpochRef.current;
    const controller = new AbortController();
    activeDiagnosticControllerRef.current = controller;

    setIsDiagnosing(true);
    setDiagnosticError(null);

    const modelToUse = selectedModel?.trim() || resolvedModelInfo.modelName;
    const marketIntelToUse = getEffectiveMarketIntel();

    try {
      const res = await diagnoseLiveCompetencyGaps({
        apiKey: byokApiKey,
        model: modelToUse,
        factBank: bank,
        marketIntelligence: marketIntelToUse,
        signal: controller.signal,
        isStale: () => thisEpoch !== activeDiagnosticEpochRef.current,
      });

      if (thisEpoch !== activeDiagnosticEpochRef.current || controller.signal.aborted) {
        return;
      }

      setLiveDiagnostic(res);
      setIsDiagnosing(false);

      if (res.clarificationQuestions && res.clarificationQuestions.length > 0) {
        const firstQ = res.clarificationQuestions[0];
        const defaultChoice = firstQ.options[0] || '';
        setLiveClarificationAnswers([
          {
            questionId: firstQ.id,
            selectedOption: defaultChoice,
            writeInText: '',
          },
        ]);
        setClarificationAnswer(defaultChoice);
      }
    } catch (err: unknown) {
      if (thisEpoch !== activeDiagnosticEpochRef.current) return;
      setIsDiagnosing(false);
      const apiErr = err as GeminiApiError;
      if (apiErr.category === 'CANCELLED' || controller.signal.aborted) {
        setDiagnosticError('Diagnostic analysis was cancelled.');
      } else {
        setDiagnosticError(apiErr.message || 'Failed to complete competency diagnostic.');
      }
    } finally {
      if (thisEpoch === activeDiagnosticEpochRef.current) {
        activeDiagnosticControllerRef.current = null;
      }
    }
  };

  const handleRunArchetypesSynthesis = async (clarifications?: ClarificationAnswer[]) => {
    const bank = liveFactBank;
    if (!bank) {
      setArchetypesError('No career fact bank available for positioning synthesis.');
      return;
    }
    if (!byokApiKey?.trim()) {
      setArchetypesError('No API key provided. Please connect your Gemini API key in setup.');
      return;
    }

    activeArchetypesEpochRef.current += 1;
    const thisEpoch = activeArchetypesEpochRef.current;
    const controller = new AbortController();
    activeArchetypesControllerRef.current = controller;

    setIsSynthesizingArchetypes(true);
    setArchetypesError(null);

    const modelToUse = selectedModel?.trim() || resolvedModelInfo.modelName;
    const marketIntelToUse = getEffectiveMarketIntel();
    const answersToPass = clarifications !== undefined ? clarifications : liveClarificationAnswers;

    try {
      const res = await synthesizeLivePositioningArchetypes({
        apiKey: byokApiKey,
        model: modelToUse,
        factBank: bank,
        marketIntelligence: marketIntelToUse,
        clarificationAnswers: answersToPass,
        signal: controller.signal,
        isStale: () => thisEpoch !== activeArchetypesEpochRef.current,
      });

      if (thisEpoch !== activeArchetypesEpochRef.current || controller.signal.aborted) {
        return;
      }

      setLiveArchetypes(res);
      setIsSynthesizingArchetypes(false);
      if (res.archetypes && res.archetypes.length > 0) {
        setSelectedLiveArchetypeId(res.archetypes[0].id);
      }
    } catch (err: unknown) {
      if (thisEpoch !== activeArchetypesEpochRef.current) return;
      setIsSynthesizingArchetypes(false);
      const apiErr = err as GeminiApiError;
      if (apiErr.category === 'CANCELLED' || controller.signal.aborted) {
        setArchetypesError('Positioning synthesis was cancelled.');
      } else {
        setArchetypesError(apiErr.message || 'Failed to synthesize positioning archetypes.');
      }
    } finally {
      if (thisEpoch === activeArchetypesEpochRef.current) {
        activeArchetypesControllerRef.current = null;
      }
    }
  };

  const handleContinueFromFactBank = (factBank: LiveFactBankResult) => {
    setLiveFactBank(factBank);
    setCurrentStep('step1_diagnosis');
    handleRunDiagnosis(factBank);
  };

  return (
    <div style={{ maxWidth: '1080px', margin: '0 auto', paddingBottom: '3rem' }}>
      {/* Top Application Header matching Figma wirecards */}
      <nav
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '1rem 0',
          borderBottom: '1px solid #e2e8f0',
          marginBottom: '1.5rem',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
          <div
            style={{
              width: '28px',
              height: '28px',
              backgroundColor: '#4f46e5',
              borderRadius: '6px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#ffffff',
              fontWeight: 700,
              fontSize: '0.9rem',
            }}
          >
            ↗
          </div>
          <span style={{ fontWeight: 700, fontSize: '1.05rem', color: '#0f172a' }}>
            LinkedIn profile optimizer
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <button
            type="button"
            className="btn btn-ghost"
            style={{ fontSize: '0.75rem', padding: '0.2rem 0.5rem', color: '#475569' }}
            onClick={onRestartDemo}
            title="Reset demo back to Step 1.1"
          >
            ↺ Restart
          </button>
          <button
            type="button"
            className="btn btn-ghost"
            style={{ fontSize: '0.75rem', padding: '0.2rem 0.5rem', color: '#4f46e5' }}
            onClick={onSwitchToByok}
            title="Switch to your own Gemini API key"
          >
            🔑 BYOK
          </button>
          <span
            style={{
              fontSize: '0.75rem',
              padding: '0.25rem 0.625rem',
              borderRadius: '9999px',
              backgroundColor: '#f1f5f9',
              color: '#475569',
              fontWeight: 500,
            }}
          >
            {intakeMode === 'personal' ? 'Personal workspace' : 'Sample workspace'}
          </span>
          <span style={{ fontSize: '0.75rem', color: '#16a34a', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
            <span>☁</span> Progress saved
          </span>
        </div>
      </nav>

      {/* 4-Stage Stepper matching Figma wirecards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: '1rem',
          marginBottom: '2rem',
          borderBottom: '1px solid #e2e8f0',
          paddingBottom: '0.75rem',
        }}
      >
        <div style={{ borderBottom: '2px solid #4f46e5', paddingBottom: '0.5rem' }}>
          <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#4f46e5' }}>
            Understand your fit
          </span>
        </div>
        <div style={{ paddingBottom: '0.5rem', color: '#94a3b8' }}>
          <span style={{ fontSize: '0.85rem', fontWeight: 500 }}>Plan your positioning</span>
        </div>
        <div style={{ paddingBottom: '0.5rem', color: '#94a3b8' }}>
          <span style={{ fontSize: '0.85rem', fontWeight: 500 }}>Build your profile</span>
        </div>
        <div style={{ paddingBottom: '0.5rem', color: '#94a3b8' }}>
          <span style={{ fontSize: '0.85rem', fontWeight: 500 }}>Review &amp; copy</span>
        </div>
      </div>

      {/* =========================================================================
          STEP 1.1: Target Roles & Job Descriptions Intake
          ========================================================================= */}
      {currentStep === 'step1_roles' && (
        <section aria-label="Step 1.1 Target Roles Intake">
          <header style={{ marginBottom: '1.75rem' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#4f46e5', letterSpacing: '0.05em' }}>
              STEP 1.1: TARGET ROLES
            </span>
            <h1 style={{ fontSize: '1.75rem', fontWeight: 700, color: '#0f172a', marginTop: '0.25rem' }}>
              Target Roles
            </h1>
            <p style={{ fontSize: '0.95rem', color: '#475569', marginTop: '0.25rem' }}>
              Select the target roles that guide your profile optimization.
            </p>
            <p style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '0.35rem' }}>
              ⓘ Fictional demonstration data · Sample: {scenario.candidateName}
            </p>
          </header>

          {/* Mode Selector Tabs: Sample Demo vs Single-JD BYOK */}
          <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', borderBottom: '1px solid #e2e8f0', paddingBottom: '0.75rem' }}>
            <button
              type="button"
              className={`btn ${activeRoleSource === 'sample' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ fontSize: '0.8rem', padding: '0.45rem 0.85rem' }}
              onClick={() => setActiveRoleSource('sample')}
            >
              Sample demonstration (3 prepared roles)
            </button>
            <button
              type="button"
              className={`btn ${activeRoleSource === 'personal_byok' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ fontSize: '0.8rem', padding: '0.45rem 0.85rem' }}
              onClick={() => setActiveRoleSource('personal_byok')}
            >
              Single job description analysis (Gemini BYOK)
            </button>
          </div>

          {activeRoleSource === 'sample' ? (
            <>
              <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
                {/* Left Column: Roles list */}
                <div>
                  {scenario.targetRoles.map((role) => {
                    const isExpanded = expandedRoleId === role.id;
                    return (
                      <div
                        key={role.id}
                        style={{
                          border: '1px solid #e2e8f0',
                          borderRadius: '10px',
                          backgroundColor: '#ffffff',
                          marginBottom: '1rem',
                          overflow: 'hidden',
                        }}
                      >
                        <div
                          style={{
                            padding: '1rem 1.25rem',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            cursor: 'pointer',
                            backgroundColor: isExpanded ? '#ffffff' : '#f8fafc',
                          }}
                          onClick={() => setExpandedRoleId(isExpanded ? null : role.id)}
                        >
                          <div>
                            <strong style={{ fontSize: '1rem', color: '#0f172a' }}>{role.title}</strong>
                            {!isExpanded && (
                              <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '0.2rem' }}>
                                {role.summary}
                              </div>
                            )}
                          </div>
                          <span style={{ fontSize: '0.8rem', color: '#4f46e5' }}>
                            {isExpanded ? 'Collapse ▲' : 'Edit ▼'}
                          </span>
                        </div>

                        {isExpanded && (
                          <div style={{ padding: '1.25rem', borderTop: '1px solid #e2e8f0' }}>
                            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#0f172a', marginBottom: '0.35rem' }}>
                              Target role *
                            </label>
                            <input
                              type="text"
                              readOnly
                              value={role.title}
                              style={{
                                width: '100%',
                                padding: '0.5rem 0.75rem',
                                borderRadius: '6px',
                                border: '1px solid #cbd5e1',
                                fontSize: '0.9rem',
                                backgroundColor: '#f8fafc',
                                marginBottom: '1rem',
                              }}
                            />

                            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.75rem' }}>
                              <span
                                style={{
                                  fontSize: '0.8rem',
                                  padding: '0.3rem 0.6rem',
                                  borderRadius: '6px',
                                  backgroundColor: '#eef2ff',
                                  color: '#4f46e5',
                                  fontWeight: 600,
                                }}
                              >
                                Pasted JD text (Active)
                              </span>
                              <span
                                style={{
                                  fontSize: '0.8rem',
                                  padding: '0.3rem 0.6rem',
                                  borderRadius: '6px',
                                  backgroundColor: '#f1f5f9',
                                  color: '#64748b',
                                }}
                              >
                                Job link (Optional reference) — Keep this as a reference. You still need to paste the description.
                              </span>
                            </div>

                            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#0f172a', marginBottom: '0.35rem' }}>
                              Job description *
                            </label>
                            <textarea
                              readOnly
                              rows={3}
                              value={role.jdText}
                              style={{
                                width: '100%',
                                padding: '0.5rem 0.75rem',
                                borderRadius: '6px',
                                border: '1px solid #cbd5e1',
                                fontSize: '0.85rem',
                                backgroundColor: '#f8fafc',
                                lineHeight: 1.4,
                              }}
                            />
                          </div>
                        )}
                      </div>
                    );
                  })}

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1rem' }}>
                    <span style={{ fontSize: '0.8rem', color: '#64748b' }}>
                      3 sample roles prepared · Grounded JD text verified
                    </span>
                  </div>
                </div>

                {/* Right Column: Guidance Cards matching wirecard */}
                <div>
                  <aside
                    style={{
                      backgroundColor: '#f8fafc',
                      border: '1px solid #e2e8f0',
                      borderRadius: '10px',
                      padding: '1.25rem',
                      marginBottom: '1rem',
                    }}
                  >
                    <div style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>📄</div>
                    <h3 style={{ fontSize: '0.95rem', fontWeight: 600, color: '#0f172a', marginBottom: '0.35rem' }}>
                      Start with the actual job
                    </h3>
                    <p style={{ fontSize: '0.82rem', color: '#475569', lineHeight: 1.45 }}>
                      Paste the full job description here. We can’t read the job page from its link yet.
                    </p>
                  </aside>

                  <div
                    style={{
                      border: '1px solid #e2e8f0',
                      borderRadius: '8px',
                      padding: '0.85rem 1rem',
                      backgroundColor: '#ffffff',
                      marginBottom: '0.75rem',
                    }}
                  >
                    <strong style={{ fontSize: '0.85rem', color: '#0f172a', display: 'block', marginBottom: '0.25rem' }}>
                      Different roles? That’s okay
                    </strong>
                    <p style={{ fontSize: '0.8rem', color: '#64748b', lineHeight: 1.4 }}>
                      Data Analyst, Marketing Specialist and Project Manager can all go here. The engine identifies shared competencies and transferable value.
                    </p>
                  </div>

                  <details className="disclosure-details">
                    <summary>Why this matters ▾</summary>
                    <div className="disclosure-details-content">
                      Parsing JDs first guarantees zero ungrounded buzzword hallucinations and aligns profile wording with recruiter search patterns.
                    </div>
                  </details>
                </div>
              </div>

              <footer
                style={{
                  marginTop: '2.5rem',
                  borderTop: '1px solid #e2e8f0',
                  paddingTop: '1rem',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <button type="button" className="btn btn-secondary" onClick={onExitDemo}>
                  ◀ Exit demo
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  style={{ fontWeight: 600, padding: '0.625rem 1.25rem' }}
                  onClick={() => setCurrentStep('step1_market_intel')}
                >
                  Analyze my target roles ➔
                </button>
              </footer>
            </>
          ) : (
            /* BYOK Single-JD Workspace */
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
              <div>
                <details className="disclosure-details" style={{ marginBottom: '1.25rem' }}>
                  <summary>Methodology &amp; Scope ▾</summary>
                  <div className="disclosure-details-content">
                    Analyzes one role description at a time directly with Google Gemini. Does not claim cross-role common requirements from one document.
                  </div>
                </details>

                {!byokApiKey ? (
                  <div
                    style={{
                      padding: '1.25rem',
                      backgroundColor: '#f8fafc',
                      border: '1px solid #cbd5e1',
                      borderRadius: '8px',
                      textAlign: 'center',
                    }}
                  >
                    <div style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>🔑</div>
                    <h3 style={{ fontSize: '1rem', fontWeight: 600, color: '#0f172a', marginBottom: '0.35rem' }}>
                      API Key Required for Personal Analysis
                    </h3>
                    <p style={{ fontSize: '0.85rem', color: '#64748b', marginBottom: '1rem' }}>
                      Connect your Google Gemini API key in setup to analyze your own job descriptions.
                    </p>
                    <button
                      type="button"
                      className="btn btn-primary"
                      style={{ fontSize: '0.85rem', padding: '0.5rem 1rem' }}
                      onClick={onSwitchToByok}
                    >
                      Open setup to connect key ➔
                    </button>
                  </div>
                ) : (
                  <>
                    {/* Automated Model Info Card (ADR-44) */}
                    <div
                      style={{
                        marginBottom: '1.25rem',
                        padding: '0.85rem 1rem',
                        backgroundColor: '#f8faff',
                        borderRadius: '8px',
                        border: '1px solid #c7d2fe',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
                        <div>
                          <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#4f46e5', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                            AI Model (Auto-Selected)
                          </span>
                          <div style={{ fontSize: '0.9rem', fontWeight: 600, color: '#0f172a', marginTop: '0.15rem' }}>
                            {resolvedModelInfo.displayName}
                          </div>
                        </div>
                        <span
                          style={{
                            fontSize: '0.72rem',
                            padding: '0.2rem 0.5rem',
                            borderRadius: '9999px',
                            backgroundColor: '#e0e7ff',
                            color: '#3730a3',
                            fontWeight: 600,
                          }}
                        >
                          Cost-Effective Default
                        </span>
                      </div>
                      <p style={{ fontSize: '0.75rem', color: '#64748b', margin: '0.4rem 0 0 0', lineHeight: 1.4 }}>
                        <strong>Pricing guidance:</strong> {resolvedModelInfo.pricingNote}. Usage limits and charges apply according to your Google account plan.
                      </p>
                    </div>

                    {/* Target Role Title */}
                    <div style={{ marginBottom: '1.25rem' }}>
                      <label
                        htmlFor="live-target-role-input"
                        style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: '#0f172a', marginBottom: '0.35rem' }}
                      >
                        Target role title *
                      </label>
                      <input
                        id="live-target-role-input"
                        type="text"
                        value={liveTargetRole}
                        onChange={(e) => handleRoleChange(e.target.value)}
                        placeholder="e.g. Senior Data Analyst"
                        style={{
                          width: '100%',
                          padding: '0.55rem 0.75rem',
                          borderRadius: '6px',
                          border: '1px solid #cbd5e1',
                          backgroundColor: '#ffffff',
                          fontSize: '0.85rem',
                        }}
                      />
                    </div>

                    {/* Pasted JD Text */}
                    <div style={{ marginBottom: '1.25rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '0.35rem' }}>
                        <label
                          htmlFor="live-jd-text-area"
                          style={{ fontSize: '0.82rem', fontWeight: 600, color: '#0f172a' }}
                        >
                          Job description text *
                        </label>
                        <span style={{ fontSize: '0.72rem', color: '#64748b' }}>
                          {liveJdText.length} characters (at least 30 required)
                        </span>
                      </div>
                      <textarea
                        id="live-jd-text-area"
                        rows={7}
                        value={liveJdText}
                        onChange={(e) => handleJdTextChange(e.target.value)}
                        placeholder="Paste the full job description text here..."
                        style={{
                          width: '100%',
                          padding: '0.625rem 0.75rem',
                          borderRadius: '6px',
                          border: '1px solid #cbd5e1',
                          backgroundColor: '#ffffff',
                          fontSize: '0.85rem',
                          lineHeight: 1.45,
                        }}
                      />
                    </div>

                    {/* Data Boundary Notice */}
                    <div
                      style={{
                        padding: '0.6rem 0.8rem',
                        backgroundColor: '#f8fafc',
                        border: '1px solid #e2e8f0',
                        borderRadius: '6px',
                        marginBottom: '1rem',
                        fontSize: '0.78rem',
                        color: '#475569',
                      }}
                    >
                      <strong>Privacy check:</strong> No CV or LinkedIn information is attached. Note: The job description text is sent as pasted.
                    </div>

                    {/* Outdated Notice */}
                    {isResultOutdated && (
                      <div
                        role="status"
                        style={{
                          padding: '0.6rem 0.8rem',
                          backgroundColor: '#fffbeb',
                          border: '1px solid #fde68a',
                          borderRadius: '6px',
                          marginBottom: '1rem',
                          fontSize: '0.78rem',
                          color: '#92400e',
                        }}
                      >
                        ⚠️ Outdated: Inputs have changed since this analysis was generated. Re-analyze to update.
                      </div>
                    )}

                    {/* Error Banner with Manual Retry */}
                    {analysisError && (
                      <div
                        role="alert"
                        style={{
                          padding: '0.75rem',
                          backgroundColor: '#fef2f2',
                          border: '1px solid #fca5a5',
                          borderRadius: '6px',
                          marginBottom: '1rem',
                          fontSize: '0.82rem',
                          color: '#991b1b',
                        }}
                      >
                        <div style={{ fontWeight: 600, marginBottom: '0.25rem' }}>✕ Analysis Failed</div>
                        <p style={{ margin: '0 0 0.5rem 0' }}>{analysisError}</p>
                        <button
                          type="button"
                          className="btn btn-secondary"
                          style={{ fontSize: '0.78rem', padding: '0.35rem 0.75rem', color: '#991b1b' }}
                          onClick={handleRunAnalysis}
                        >
                          Retry analysis (Google usage charges may apply)
                        </button>
                      </div>
                    )}

                    {/* Consent Prompt & Dispatch Actions */}
                    <div
                      style={{
                        padding: '0.85rem 1rem',
                        backgroundColor: '#f1f5f9',
                        border: '1px solid #cbd5e1',
                        borderRadius: '8px',
                        marginBottom: '1.25rem',
                      }}
                    >
                      <p style={{ fontSize: '0.8rem', color: '#334155', margin: '0 0 0.75rem 0', fontWeight: 500 }}>
                        Send this job description to Google for analysis? Google usage limits or charges may apply.
                      </p>

                      <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                        <button
                          type="button"
                          className="btn btn-primary"
                          disabled={isAnalyzing || !liveTargetRole.trim() || liveJdText.trim().length < 30}
                          onClick={handleRunAnalysis}
                          style={{
                            fontWeight: 600,
                            padding: '0.55rem 1.15rem',
                            fontSize: '0.85rem',
                            opacity: isAnalyzing || !liveTargetRole.trim() || liveJdText.trim().length < 30 ? 0.6 : 1,
                            cursor: isAnalyzing || !liveTargetRole.trim() || liveJdText.trim().length < 30 ? 'not-allowed' : 'pointer',
                          }}
                        >
                          {isAnalyzing ? `Analyzing with ${resolvedModelInfo.displayName}...` : 'Analyze job description ➔'}
                        </button>

                        {isAnalyzing && (
                          <button
                            type="button"
                            className="btn btn-secondary"
                            onClick={cancelAnalysis}
                            style={{ fontSize: '0.8rem', padding: '0.55rem 0.85rem', color: '#dc2626' }}
                          >
                            Cancel analysis
                          </button>
                        )}

                        {liveAnalysisResult && !isAnalyzing && (
                          <button
                            type="button"
                            className="btn btn-secondary"
                            onClick={() => setCurrentStep('step1_market_intel')}
                            style={{ fontSize: '0.85rem', padding: '0.55rem 1rem' }}
                          >
                            View analyzed market intelligence ➔
                          </button>
                        )}
                      </div>
                    </div>
                  </>
                )}
              </div>

              {/* Right Column: Guidance Cards */}
              <div>
                <aside
                  style={{
                    backgroundColor: '#f8fafc',
                    border: '1px solid #e2e8f0',
                    borderRadius: '10px',
                    padding: '1.25rem',
                    marginBottom: '1rem',
                  }}
                >
                  <div style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>🎯</div>
                  <h3 style={{ fontSize: '0.95rem', fontWeight: 600, color: '#0f172a', marginBottom: '0.35rem' }}>
                    Authentic JD Grounding
                  </h3>
                  <p style={{ fontSize: '0.82rem', color: '#475569', lineHeight: 1.45 }}>
                    Extracted requirements and keywords are checked against the text you pasted. Unsupported keywords are excluded from the market baseline.
                  </p>
                </aside>

                <div
                  style={{
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px',
                    padding: '0.85rem 1rem',
                    backgroundColor: '#ffffff',
                    fontSize: '0.78rem',
                    color: '#64748b',
                    lineHeight: 1.45,
                  }}
                >
                  <strong>No CV data sent:</strong> In this milestone, only your entered role and pasted job description are sent to Google. Your resume and LinkedIn records remain local.
                </div>
              </div>
            </div>
          )}
        </section>
      )}

      {/* =========================================================================
          STEP 1.1 RESULTS: Market Intelligence Deliverables
          ========================================================================= */}
      {currentStep === 'step1_market_intel' && (
        <section aria-label="Step 1.1 Market Intelligence Results">
          {liveAnalysisResult && activeRoleSource === 'personal_byok' ? (
            /* ================= LIVE SINGLE-JD DELIVERABLES (Milestone 2) ================= */
            <div>
              <header style={{ marginBottom: '1.75rem' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#4f46e5', letterSpacing: '0.05em' }}>
                  STEP 1.2: MARKET INTELLIGENCE (LIVE BYOK)
                </span>
                <h1 style={{ fontSize: '1.75rem', fontWeight: 700, color: '#0f172a', marginTop: '0.25rem' }}>
                  What Employers Want: {liveAnalysisResult.targetRole}
                </h1>
                <p style={{ fontSize: '0.95rem', color: '#475569', marginTop: '0.25rem' }}>
                  Extracted requirements and keywords for your target role.
                </p>
                <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.35rem' }}>
                  Single job description analysis prototype · Model: {liveAnalysisResult.modelUsed}
                </div>
                {isResultOutdated && (
                  <div
                    role="status"
                    style={{
                      marginTop: '0.5rem',
                      padding: '0.5rem 0.75rem',
                      backgroundColor: '#fffbeb',
                      border: '1px solid #fde68a',
                      borderRadius: '6px',
                      fontSize: '0.78rem',
                      color: '#92400e',
                    }}
                  >
                    ⚠️ Outdated: Job description text was modified since this analysis was run.
                  </div>
                )}
              </header>

              {/* Single-JD Competency Matrix */}
              <div style={{ marginBottom: '2rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                  <div>
                    <h2 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#0f172a', margin: 0 }}>
                      Competency Matrix (Single JD)
                    </h2>
                    <p style={{ margin: '0.2rem 0 0', fontSize: '0.78rem', color: '#64748b' }}>
                      Standard industry taxonomy (O*NET / SHRM aligned) partitioned into Technical &amp; Soft skills.
                    </p>
                  </div>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <span style={{ fontSize: '0.75rem', padding: '0.25rem 0.55rem', borderRadius: '4px', backgroundColor: '#e0f2fe', color: '#0369a1', fontWeight: 600 }}>
                      {liveAnalysisResult.competencies.filter((c) => c.category !== 'soft_skill').length} Hard Skills
                    </span>
                    <span style={{ fontSize: '0.75rem', padding: '0.25rem 0.55rem', borderRadius: '4px', backgroundColor: '#f3e8ff', color: '#7e22ce', fontWeight: 600 }}>
                      {liveAnalysisResult.competencies.filter((c) => c.category === 'soft_skill').length} Soft Skills
                    </span>
                  </div>
                </div>

                {/* Sub-section 1: Hard Skills */}
                <div style={{ marginBottom: '1.5rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                    <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#0284c7', display: 'inline-block' }}></span>
                    <h3 style={{ fontSize: '0.95rem', fontWeight: 600, color: '#0f172a', margin: 0 }}>
                      Technical &amp; Domain Competencies (Hard Skills)
                    </h3>
                  </div>
                  {liveAnalysisResult.competencies.filter((c) => c.category !== 'soft_skill').length === 0 ? (
                    <div style={{ padding: '1rem', backgroundColor: '#f8fafc', border: '1px dashed #cbd5e1', borderRadius: '8px', fontSize: '0.82rem', color: '#64748b' }}>
                      No hard skills parsed in this job description.
                    </div>
                  ) : (
                    <div style={{ overflowX: 'auto', border: '1px solid #e2e8f0', borderRadius: '8px' }}>
                      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
                        <thead>
                          <tr style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0', textAlign: 'left' }}>
                            <th style={{ padding: '0.75rem 1rem', color: '#475569', width: '25%' }}>Competency</th>
                            <th style={{ padding: '0.75rem 1rem', color: '#475569', width: '18%' }}>Requirement level</th>
                            <th style={{ padding: '0.75rem 1rem', color: '#475569', width: '32%' }}>Standard definition</th>
                            <th style={{ padding: '0.75rem 1rem', color: '#475569', width: '25%' }}>Source reference</th>
                          </tr>
                        </thead>
                        <tbody>
                          {liveAnalysisResult.competencies
                            .filter((c) => c.category !== 'soft_skill')
                            .map((comp) => (
                              <tr key={comp.id} style={{ borderBottom: '1px solid #e2e8f0', backgroundColor: '#ffffff' }}>
                                <td style={{ padding: '0.85rem 1rem', fontWeight: 600, color: '#0f172a' }}>
                                  {comp.name}
                                </td>
                                <td style={{ padding: '0.85rem 1rem' }}>
                                  <span
                                    style={{
                                      fontSize: '0.72rem',
                                      padding: '0.2rem 0.45rem',
                                      borderRadius: '4px',
                                      fontWeight: 600,
                                      backgroundColor: comp.qualificationType === 'mandatory' ? '#dbeafe' : '#fef3c7',
                                      color: comp.qualificationType === 'mandatory' ? '#1e40af' : '#92400e',
                                    }}
                                  >
                                    {comp.qualificationType === 'mandatory' ? 'Mandatory' : 'Preferred / Optional'}
                                  </span>
                                </td>
                                <td style={{ padding: '0.85rem 1rem', color: '#475569' }}>
                                  {comp.definition}
                                </td>
                                <td style={{ padding: '0.85rem 1rem', fontSize: '0.78rem' }}>
                                  {comp.sourceQuote ? (
                                    <div>
                                      <span style={{ fontStyle: 'italic', color: '#334155' }}>
                                        &ldquo;{comp.sourceQuote}&rdquo;
                                      </span>
                                      <div style={{ marginTop: '0.25rem' }}>
                                        <span
                                          style={{
                                            fontSize: '0.68rem',
                                            fontWeight: 600,
                                            color: comp.isQuoteVerified ? '#15803d' : '#64748b',
                                          }}
                                        >
                                          {comp.isQuoteVerified ? '✓ Source reference validated' : 'Paraphrased / Semantic summary'}
                                        </span>
                                        {comp.hasInterpretationMismatch && (
                                          <div style={{ marginTop: '0.2rem', color: '#b45309', fontSize: '0.68rem', fontWeight: 600 }}>
                                            ⚠️ {comp.mismatchReason}
                                          </div>
                                        )}
                                      </div>
                                    </div>
                                  ) : (
                                    <span style={{ color: '#94a3b8' }}>No excerpt provided</span>
                                  )}
                                </td>
                              </tr>
                            ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                {/* Sub-section 2: Soft Skills */}
                <div style={{ marginBottom: '1rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                    <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#9333ea', display: 'inline-block' }}></span>
                    <h3 style={{ fontSize: '0.95rem', fontWeight: 600, color: '#0f172a', margin: 0 }}>
                      Leadership &amp; Interpersonal Competencies (Soft Skills)
                    </h3>
                  </div>
                  {liveAnalysisResult.competencies.filter((c) => c.category === 'soft_skill').length === 0 ? (
                    <div style={{ padding: '1rem', backgroundColor: '#f8fafc', border: '1px dashed #cbd5e1', borderRadius: '8px', fontSize: '0.82rem', color: '#64748b' }}>
                      No soft skills parsed in this job description.
                    </div>
                  ) : (
                    <div style={{ overflowX: 'auto', border: '1px solid #e2e8f0', borderRadius: '8px' }}>
                      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
                        <thead>
                          <tr style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0', textAlign: 'left' }}>
                            <th style={{ padding: '0.75rem 1rem', color: '#475569', width: '25%' }}>Competency</th>
                            <th style={{ padding: '0.75rem 1rem', color: '#475569', width: '18%' }}>Requirement level</th>
                            <th style={{ padding: '0.75rem 1rem', color: '#475569', width: '32%' }}>Standard definition</th>
                            <th style={{ padding: '0.75rem 1rem', color: '#475569', width: '25%' }}>Source reference</th>
                          </tr>
                        </thead>
                        <tbody>
                          {liveAnalysisResult.competencies
                            .filter((c) => c.category === 'soft_skill')
                            .map((comp) => (
                              <tr key={comp.id} style={{ borderBottom: '1px solid #e2e8f0', backgroundColor: '#ffffff' }}>
                                <td style={{ padding: '0.85rem 1rem', fontWeight: 600, color: '#0f172a' }}>
                                  {comp.name}
                                </td>
                                <td style={{ padding: '0.85rem 1rem' }}>
                                  <span
                                    style={{
                                      fontSize: '0.72rem',
                                      padding: '0.2rem 0.45rem',
                                      borderRadius: '4px',
                                      fontWeight: 600,
                                      backgroundColor: comp.qualificationType === 'mandatory' ? '#dbeafe' : '#fef3c7',
                                      color: comp.qualificationType === 'mandatory' ? '#1e40af' : '#92400e',
                                    }}
                                  >
                                    {comp.qualificationType === 'mandatory' ? 'Mandatory' : 'Preferred / Optional'}
                                  </span>
                                </td>
                                <td style={{ padding: '0.85rem 1rem', color: '#475569' }}>
                                  {comp.definition}
                                </td>
                                <td style={{ padding: '0.85rem 1rem', fontSize: '0.78rem' }}>
                                  {comp.sourceQuote ? (
                                    <div>
                                      <span style={{ fontStyle: 'italic', color: '#334155' }}>
                                        &ldquo;{comp.sourceQuote}&rdquo;
                                      </span>
                                      <div style={{ marginTop: '0.25rem' }}>
                                        <span
                                          style={{
                                            fontSize: '0.68rem',
                                            fontWeight: 600,
                                            color: comp.isQuoteVerified ? '#15803d' : '#64748b',
                                          }}
                                        >
                                          {comp.isQuoteVerified ? '✓ Source reference validated' : 'Paraphrased / Semantic summary'}
                                        </span>
                                        {comp.hasInterpretationMismatch && (
                                          <div style={{ marginTop: '0.2rem', color: '#b45309', fontSize: '0.68rem', fontWeight: 600 }}>
                                            ⚠️ {comp.mismatchReason}
                                          </div>
                                        )}
                                      </div>
                                    </div>
                                  ) : (
                                    <span style={{ color: '#94a3b8' }}>No excerpt provided</span>
                                  )}
                                </td>
                              </tr>
                            ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                <details className="disclosure-details" style={{ marginTop: '0.4rem' }}>
                  <summary style={{ fontSize: '0.72rem' }}>Source reference methodology ▾</summary>
                  <div className="disclosure-details-content" style={{ fontSize: '0.72rem' }}>
                    Source reference validation verifies the excerpt exists in the submitted text; it does not eliminate semantic interpretation or model hallucination risk.
                  </div>
                </details>
              </div>

              {/* Ideal Candidate Positioning Narrative */}
              <div
                style={{
                  backgroundColor: '#eef2ff',
                  borderRadius: '10px',
                  border: '1px solid #c7d2fe',
                  padding: '1.5rem',
                  marginBottom: '1.5rem',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.4rem' }}>
                  <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#4338ca', letterSpacing: '0.04em' }}>
                    IDEAL-CANDIDATE NARRATIVE
                  </span>
                </div>
                <p style={{ fontSize: '0.9rem', color: '#1e1b4b', lineHeight: 1.55, margin: '0.35rem 0 0' }}>
                  {liveAnalysisResult.idealNarrative.summary}
                </p>
                {liveAnalysisResult.idealNarrative.keyFocusAreas.length > 0 && (
                  <div style={{ marginTop: '1rem' }}>
                    <strong style={{ fontSize: '0.78rem', color: '#4338ca', display: 'block', marginBottom: '0.35rem' }}>
                      Key Focus Areas:
                    </strong>
                    <ul style={{ margin: 0, paddingLeft: '1.25rem', fontSize: '0.82rem', color: '#312e81', lineHeight: 1.5 }}>
                      {liveAnalysisResult.idealNarrative.keyFocusAreas.map((area, idx) => (
                        <li key={idx}>{area}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* Deliverables Footer */}
              <footer
                style={{
                  marginTop: '2rem',
                  borderTop: '1px solid #e2e8f0',
                  paddingTop: '1rem',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setCurrentStep('step1_roles')}
                >
                  ◀ Back to edit job description
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  style={{ fontWeight: 600, padding: '0.625rem 1.25rem' }}
                  onClick={() => setCurrentStep('step1_intake')}
                >
                  Proceed to background intake (Preview) ➔
                </button>
              </footer>
            </div>
          ) : (
            /* ================= SAMPLE DEMO RESULTS (Preserved Intact) ================= */
            <>
              <header style={{ marginBottom: '1.75rem' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#4f46e5', letterSpacing: '0.05em' }}>
                  STEP 1.2: MARKET INTELLIGENCE
                </span>
                <h1 style={{ fontSize: '1.75rem', fontWeight: 700, color: '#0f172a', marginTop: '0.25rem' }}>
                  What Employers Want
                </h1>
                <p style={{ fontSize: '0.95rem', color: '#475569', marginTop: '0.25rem' }}>
                  Review the core competencies identified across your target roles.
                </p>
              </header>

              {/* Common Competency Matrix */}
              <div style={{ marginBottom: '2rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                  <h2 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#0f172a' }}>
                    Common competency matrix
                  </h2>
                  <span style={{ fontSize: '0.75rem', padding: '0.2rem 0.5rem', borderRadius: '4px', backgroundColor: '#eef2ff', color: '#4338ca', fontWeight: 600 }}>
                    3 sample JDs analyzed
                  </span>
                </div>

                <div style={{ overflowX: 'auto', border: '1px solid #e2e8f0', borderRadius: '8px' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
                    <thead>
                      <tr style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0', textAlign: 'left' }}>
                        <th style={{ padding: '0.75rem 1rem', color: '#475569' }}>Competency</th>
                        <th style={{ padding: '0.75rem 1rem', color: '#475569' }}>Data Analyst</th>
                        <th style={{ padding: '0.75rem 1rem', color: '#475569' }}>Marketing Specialist</th>
                        <th style={{ padding: '0.75rem 1rem', color: '#475569' }}>Project Manager</th>
                        <th style={{ padding: '0.75rem 1rem', color: '#4f46e5', fontWeight: 600 }}>Shared demand</th>
                      </tr>
                    </thead>
                    <tbody>
                      {scenario.commonCompetencies.map((row, idx) => (
                        <tr key={idx} style={{ borderBottom: '1px solid #e2e8f0', backgroundColor: '#ffffff' }}>
                          <td style={{ padding: '0.85rem 1rem', fontWeight: 600, color: '#0f172a' }}>
                            {row.competency}
                          </td>
                          <td style={{ padding: '0.85rem 1rem', color: '#475569' }}>{row.dataAnalyst}</td>
                          <td style={{ padding: '0.85rem 1rem', color: '#475569' }}>{row.marketingSpecialist}</td>
                          <td style={{ padding: '0.85rem 1rem', color: '#475569' }}>{row.projectManager}</td>
                          <td style={{ padding: '0.85rem 1rem', color: '#4f46e5', fontWeight: 600 }}>
                            {row.sharedDemand}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Archetype & Keywords 2-Column Grid */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
                {/* Ideal Candidate Archetype */}
                <div
                  style={{
                    backgroundColor: '#eef2ff',
                    borderRadius: '10px',
                    border: '1px solid #c7d2fe',
                    padding: '1.5rem',
                  }}
                >
                  <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#4338ca', letterSpacing: '0.04em' }}>
                    IDEAL-CANDIDATE ARCHETYPE
                  </span>
                  <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#1e1b4b', margin: '0.5rem 0' }}>
                    {scenario.idealArchetype.title}
                  </h3>
                  <p style={{ fontSize: '0.9rem', color: '#312e81', lineHeight: 1.5 }}>
                    {scenario.idealArchetype.description}
                  </p>
                  <div style={{ marginTop: '1rem', fontSize: '0.75rem', color: '#4338ca' }}>
                    {scenario.idealArchetype.note}
                  </div>
                </div>

                {/* Market-Demand Keywords */}
                <div
                  style={{
                    backgroundColor: '#ffffff',
                    borderRadius: '10px',
                    border: '1px solid #e2e8f0',
                    padding: '1.5rem',
                  }}
                >
                  <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#0f172a', marginBottom: '0.25rem' }}>
                    Market-demand keywords
                  </h3>
                  <p style={{ fontSize: '0.8rem', color: '#64748b', marginBottom: '1rem' }}>
                    12 phrases from the sample JDs—not synthetic search volumes or unverified claims.
                  </p>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                    {scenario.marketKeywords.map((kw, i) => (
                      <span
                        key={i}
                        style={{
                          fontSize: '0.8rem',
                          padding: '0.3rem 0.6rem',
                          borderRadius: '6px',
                          backgroundColor: '#f1f5f9',
                          color: '#0f172a',
                          border: '1px solid #e2e8f0',
                        }}
                      >
                        {kw}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Collapsible Source Drawer */}
              <div
                style={{
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                  padding: '0.85rem 1.25rem',
                  backgroundColor: '#f8fafc',
                  cursor: 'pointer',
                  marginBottom: '1rem',
                }}
                onClick={() => setShowPassages(!showPassages)}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#0f172a' }}>
                    View the JD passages behind these themes
                  </span>
                  <span style={{ fontSize: '0.8rem', color: '#4f46e5' }}>{showPassages ? 'Hide ▲' : 'Inspect ▼'}</span>
                </div>
                {showPassages && (
                  <p style={{ fontSize: '0.8rem', color: '#475569', marginTop: '0.5rem', lineHeight: 1.45 }}>
                    {scenario.sourcePassagesSummary}
                  </p>
                )}
              </div>

              <footer
                style={{
                  marginTop: '2rem',
                  borderTop: '1px solid #e2e8f0',
                  paddingTop: '1rem',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setCurrentStep('step1_roles')}
                >
                  ◀ Back to edit target roles
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  style={{ fontWeight: 600, padding: '0.625rem 1.25rem' }}
                  onClick={() => setCurrentStep('step1_intake')}
                >
                  Add my background ➔
                </button>
              </footer>
            </>
          )}
        </section>
      )}

      {/* =========================================================================
          STEP 1.2: Background Intake (Increment B1: Paste, TXT, DOCX)
          ========================================================================= */}
      {currentStep === 'step1_intake' && (
        <section aria-label="Step 1.2 Background Intake">
          <header style={{ marginBottom: '1.5rem' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#4f46e5', letterSpacing: '0.05em' }}>
              STEP 1.3: BACKGROUND INTAKE
            </span>
            <h1 style={{ fontSize: '1.75rem', fontWeight: 700, color: '#0f172a', marginTop: '0.25rem' }}>
              Background Intake
            </h1>
            <p style={{ fontSize: '0.95rem', color: '#475569', marginTop: '0.25rem' }}>
              Review the imported career history used for optimization.
            </p>
          </header>

          {/* Mode Switcher: Sample Baseline vs Personal Import */}
          <div
            style={{
              display: 'flex',
              gap: '0.75rem',
              marginBottom: '1.5rem',
              backgroundColor: '#f1f5f9',
              padding: '0.35rem',
              borderRadius: '8px',
              width: 'fit-content',
            }}
          >
            <button
              type="button"
              className="btn"
              style={{
                fontSize: '0.85rem',
                padding: '0.45rem 1rem',
                borderRadius: '6px',
                fontWeight: 600,
                backgroundColor: intakeMode === 'sample' ? '#ffffff' : 'transparent',
                color: intakeMode === 'sample' ? '#4f46e5' : '#475569',
                boxShadow: intakeMode === 'sample' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
                border: 'none',
                cursor: 'pointer',
              }}
              onClick={() => {
                setIntakeMode('sample');
                setIntakeValidationError(null);
              }}
            >
              Prepared sample ({scenario.candidateName})
            </button>
            <button
              type="button"
              className="btn"
              style={{
                fontSize: '0.85rem',
                padding: '0.45rem 1rem',
                borderRadius: '6px',
                fontWeight: 600,
                backgroundColor: intakeMode === 'personal' ? '#ffffff' : 'transparent',
                color: intakeMode === 'personal' ? '#4f46e5' : '#475569',
                boxShadow: intakeMode === 'personal' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
                border: 'none',
                cursor: 'pointer',
              }}
              onClick={() => {
                setIntakeMode('personal');
                setIntakeValidationError(null);
              }}
            >
              Personal import preview
            </button>
          </div>

          {/* 3 Source Selector Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem', marginBottom: '1.5rem' }}>
            <div
              style={{
                border: intakeSource === 'cv' ? '2px solid #4f46e5' : '1px solid #e2e8f0',
                borderRadius: '8px',
                padding: '1rem',
                backgroundColor: intakeSource === 'cv' ? '#f5f3ff' : '#ffffff',
                cursor: 'pointer',
              }}
              onClick={() => {
                setIntakeSource('cv');
                setIntakeValidationError(null);
              }}
            >
              <strong style={{ fontSize: '0.9rem', color: '#0f172a', display: 'block' }}>CV / Resume only</strong>
              <span style={{ fontSize: '0.78rem', color: '#64748b' }}>Achievements and role history</span>
            </div>

            <div
              style={{
                border: intakeSource === 'linkedin' ? '2px solid #4f46e5' : '1px solid #e2e8f0',
                borderRadius: '8px',
                padding: '1rem',
                backgroundColor: intakeSource === 'linkedin' ? '#f5f3ff' : '#ffffff',
                cursor: 'pointer',
              }}
              onClick={() => {
                setIntakeSource('linkedin');
                setIntakeValidationError(null);
              }}
            >
              <strong style={{ fontSize: '0.9rem', color: '#0f172a', display: 'block' }}>LinkedIn data only</strong>
              <span style={{ fontSize: '0.78rem', color: '#64748b' }}>Your broader career profile</span>
            </div>

            <div
              style={{
                border: intakeSource === 'both' ? '2px solid #4f46e5' : '1px solid #e2e8f0',
                borderRadius: '8px',
                padding: '1rem',
                backgroundColor: intakeSource === 'both' ? '#f5f3ff' : '#ffffff',
                cursor: 'pointer',
              }}
              onClick={() => {
                setIntakeSource('both');
                setIntakeValidationError(null);
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong style={{ fontSize: '0.9rem', color: '#0f172a' }}>Both (recommended)</strong>
                <span style={{ fontSize: '0.7rem', padding: '0.1rem 0.4rem', borderRadius: '4px', backgroundColor: '#eef2ff', color: '#4338ca', fontWeight: 600 }}>
                  Independent
                </span>
              </div>
              <span style={{ fontSize: '0.78rem', color: '#64748b' }}>Configure CV and LinkedIn independently</span>
            </div>
          </div>

          {/* =========================================================================
              VIEW 1: Prepared Sample Mode
              ========================================================================= */}
          {intakeMode === 'sample' ? (
            <div>
              <div
                style={{
                  padding: '0.75rem 1rem',
                  backgroundColor: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                  marginBottom: '1.25rem',
                  fontSize: '0.8rem',
                  color: '#475569',
                }}
              >
                <strong>Prepared Sample Baseline (Read-only):</strong> Exploring with {scenario.candidateName} sample data. Real AI analysis is disabled in this preview.
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: intakeSource === 'both' ? '1fr 1fr' : '1fr', gap: '1.25rem', marginBottom: '1.5rem' }}>
                {(intakeSource === 'both' || intakeSource === 'cv') && (
                  <div style={{ border: '1px solid #e2e8f0', borderRadius: '8px', padding: '1rem', backgroundColor: '#ffffff' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                      <label style={{ fontSize: '0.85rem', fontWeight: 600, color: '#0f172a' }}>
                        CV / Resume sample text
                      </label>
                      <span style={{ fontSize: '0.72rem', color: '#16a34a', fontWeight: 500 }}>
                        ✓ Sample loaded ({scenario.backgroundSources.cvText.length} chars)
                      </span>
                    </div>
                    <textarea
                      readOnly
                      rows={6}
                      value={scenario.backgroundSources.cvText}
                      style={{
                        width: '100%',
                        padding: '0.625rem',
                        borderRadius: '6px',
                        border: '1px solid #cbd5e1',
                        fontSize: '0.8rem',
                        backgroundColor: '#f8fafc',
                        fontFamily: 'monospace',
                        lineHeight: 1.4,
                      }}
                    />
                  </div>
                )}

                {(intakeSource === 'both' || intakeSource === 'linkedin') && (
                  <div style={{ border: '1px solid #e2e8f0', borderRadius: '8px', padding: '1rem', backgroundColor: '#ffffff' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                      <label style={{ fontSize: '0.85rem', fontWeight: 600, color: '#0f172a' }}>
                        LinkedIn sample profile text
                      </label>
                      <span style={{ fontSize: '0.72rem', color: '#16a34a', fontWeight: 500 }}>
                        ✓ Sample loaded ({scenario.backgroundSources.linkedInText.length} chars)
                      </span>
                    </div>
                    <textarea
                      readOnly
                      rows={6}
                      value={scenario.backgroundSources.linkedInText}
                      style={{
                        width: '100%',
                        padding: '0.625rem',
                        borderRadius: '6px',
                        border: '1px solid #cbd5e1',
                        fontSize: '0.8rem',
                        backgroundColor: '#f8fafc',
                        fontFamily: 'monospace',
                        lineHeight: 1.4,
                      }}
                    />
                  </div>
                )}
              </div>
            </div>
          ) : (
            /* =========================================================================
               VIEW 2: Personal Document Intake
               ========================================================================= */
            <div>
              <div
                style={{
                  padding: '0.75rem 1rem',
                  backgroundColor: '#eef2ff',
                  border: '1px solid #c7d2fe',
                  borderRadius: '8px',
                  marginBottom: '1.25rem',
                  fontSize: '0.8rem',
                  color: '#312e81',
                }}
              >
                <strong>Personal import preview · No AI processing:</strong> CV supports paste, TXT, and DOCX. LinkedIn supports paste and TXT. Each source chooses its method independently. ZIP and PDF imports remain unavailable until a future update.
              </div>

              {intakeValidationError && (
                <div
                  style={{
                    padding: '0.75rem 1rem',
                    backgroundColor: '#fef2f2',
                    border: '1px solid #fecaca',
                    borderRadius: '8px',
                    marginBottom: '1.25rem',
                    fontSize: '0.82rem',
                    color: '#991b1b',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                  }}
                >
                  <span>⚠️</span> {intakeValidationError}
                </div>
              )}

              <div style={{ display: 'grid', gridTemplateColumns: intakeSource === 'both' ? '1fr 1fr' : '1fr', gap: '1.25rem', marginBottom: '1.5rem' }}>
                {/* CV / Resume Box */}
                {(intakeSource === 'both' || intakeSource === 'cv') && (
                  <div style={{ border: '1px solid #e2e8f0', borderRadius: '10px', padding: '1.25rem', backgroundColor: '#ffffff' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                      <strong style={{ fontSize: '0.95rem', color: '#0f172a' }}>CV / Resume</strong>
                      {/* Independent Method Switcher for CV */}
                      <div style={{ display: 'flex', gap: '0.25rem', backgroundColor: '#f1f5f9', padding: '0.2rem', borderRadius: '6px' }}>
                        <button
                          type="button"
                          style={{
                            fontSize: '0.75rem',
                            padding: '0.25rem 0.6rem',
                            borderRadius: '4px',
                            border: 'none',
                            fontWeight: cvMethod === 'paste' ? 600 : 400,
                            backgroundColor: cvMethod === 'paste' ? '#ffffff' : 'transparent',
                            color: cvMethod === 'paste' ? '#4f46e5' : '#64748b',
                            cursor: 'pointer',
                          }}
                          onClick={() => {
                            if (cvMethod === 'upload' && cvFileText && !cvPastedText) {
                              setCvPastedText(cvFileText);
                            }
                            setCvMethod('paste');
                            setIntakeValidationError(null);
                          }}
                        >
                          Paste text
                        </button>
                        <button
                          type="button"
                          style={{
                            fontSize: '0.75rem',
                            padding: '0.25rem 0.6rem',
                            borderRadius: '4px',
                            border: 'none',
                            fontWeight: cvMethod === 'upload' ? 600 : 400,
                            backgroundColor: cvMethod === 'upload' ? '#ffffff' : 'transparent',
                            color: cvMethod === 'upload' ? '#4f46e5' : '#64748b',
                            cursor: 'pointer',
                          }}
                          onClick={() => {
                            setCvMethod('upload');
                            setIntakeValidationError(null);
                          }}
                        >
                          Upload (.txt, .docx)
                        </button>
                      </div>
                    </div>

                    {cvMethod === 'paste' ? (
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: '#64748b', marginBottom: '0.35rem' }}>
                          <span>Paste your resume text:</span>
                          <span>{cvPastedText.length} characters</span>
                        </div>
                        <textarea
                          rows={6}
                          value={cvPastedText}
                          onChange={(e) => {
                            setCvPastedText(e.target.value);
                            setIntakeValidationError(null);
                          }}
                          placeholder="Paste your CV / Resume text here..."
                          style={{
                            width: '100%',
                            padding: '0.625rem',
                            borderRadius: '6px',
                            border: '1px solid #cbd5e1',
                            fontSize: '0.8rem',
                            fontFamily: 'monospace',
                            lineHeight: 1.4,
                          }}
                        />
                        {cvPastedText && (
                          <button
                            type="button"
                            className="btn btn-ghost"
                            style={{ fontSize: '0.72rem', color: '#b91c1c', padding: '0.2rem 0', marginTop: '0.25rem' }}
                            onClick={() => setCvPastedText('')}
                          >
                            Clear pasted text
                          </button>
                        )}
                      </div>
                    ) : (
                      /* Upload CV File */
                      <div>
                        {cvFileText ? (
                          <div style={{ border: '1px solid #bbf7d0', borderRadius: '8px', padding: '0.85rem', backgroundColor: '#f0fdf4' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                              <strong style={{ fontSize: '0.82rem', color: '#166534' }}>
                                ✓ {cvFileName}
                              </strong>
                              <span style={{ fontSize: '0.75rem', color: '#15803d' }}>
                                {cvFileText.length} chars extracted
                              </span>
                            </div>

                            {cvWarning && (
                              <p style={{ fontSize: '0.72rem', color: '#92400e', marginTop: '0.35rem', margin: '0.35rem 0 0 0' }}>
                                ⓘ {cvWarning}
                              </p>
                            )}

                            {/* Inspection text preview */}
                            <div style={{ marginTop: '0.5rem', maxHeight: '90px', overflowY: 'auto', backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '4px', padding: '0.4rem', fontSize: '0.72rem', fontFamily: 'monospace', whiteSpace: 'pre-wrap', color: '#334155' }}>
                              {cvFileText.slice(0, 400)}
                              {cvFileText.length > 400 && '... [truncated preview]'}
                            </div>

                            {/* Links found list (DOCX relationship & text links) */}
                            {cvLinks.length > 0 && (
                              <div style={{ marginTop: '0.65rem', border: '1px solid #e2e8f0', borderRadius: '6px', backgroundColor: '#ffffff', padding: '0.6rem' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                                  <strong style={{ fontSize: '0.75rem', color: '#1e293b' }}>
                                    🔗 Links found in document ({cvLinks.length})
                                  </strong>
                                  <span style={{ fontSize: '0.68rem', color: '#64748b' }}>
                                    From: {cvFileName}
                                  </span>
                                </div>
                                <p style={{ fontSize: '0.68rem', color: '#64748b', margin: '0 0 0.4rem 0' }}>
                                  Links extracted from main body and tables. Headers, footers, and detached text boxes are not covered.
                                </p>
                                <div style={{ maxHeight: '110px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                                  {cvLinks.map((link) => (
                                    <div
                                      key={link.id}
                                      style={{
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'center',
                                        padding: '0.3rem 0.45rem',
                                        backgroundColor: '#f8fafc',
                                        borderRadius: '4px',
                                        border: '1px solid #f1f5f9',
                                        fontSize: '0.72rem',
                                      }}
                                    >
                                      <div style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden', marginRight: '0.5rem' }}>
                                        <span style={{ fontWeight: 600, color: '#1e293b' }}>
                                          {link.label} {link.occurrenceIndex > 1 && `(${link.occurrenceIndex})`}
                                        </span>
                                        <span style={{ fontSize: '0.68rem', color: '#64748b', fontFamily: 'monospace', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                                          {link.url || '[No target destination]'}
                                        </span>
                                      </div>
                                      <div style={{ flexShrink: 0, textAlign: 'right' }}>
                                        {link.isClickable ? (
                                          <a
                                            href={link.url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            style={{
                                              fontSize: '0.68rem',
                                              color: '#2563eb',
                                              textDecoration: 'underline',
                                              cursor: 'pointer',
                                            }}
                                          >
                                            Open link ↗
                                          </a>
                                        ) : (
                                          <span
                                            style={{
                                              fontSize: '0.65rem',
                                              padding: '0.15rem 0.35rem',
                                              borderRadius: '3px',
                                              backgroundColor:
                                                link.kind === 'unsafe_scheme'
                                                  ? '#fee2e2'
                                                  : link.kind === 'mailto' || link.kind === 'tel'
                                                  ? '#fef3c7'
                                                  : '#f1f5f9',
                                              color:
                                                link.kind === 'unsafe_scheme'
                                                  ? '#991b1b'
                                                  : link.kind === 'mailto' || link.kind === 'tel'
                                                  ? '#92400e'
                                                  : '#475569',
                                            }}
                                          >
                                            {link.kind === 'unsafe_scheme'
                                              ? 'Blocked: Unsafe scheme'
                                              : link.kind === 'mailto'
                                              ? 'Contact email'
                                              : link.kind === 'tel'
                                              ? 'Contact phone'
                                              : link.kind === 'internal_bookmark'
                                              ? 'Bookmark'
                                              : 'Non-clickable'}
                                          </span>
                                        )}
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}

                            <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.75rem' }}>
                              <label
                                style={{
                                  fontSize: '0.72rem',
                                  padding: '0.25rem 0.5rem',
                                  borderRadius: '4px',
                                  border: '1px solid #cbd5e1',
                                  backgroundColor: '#ffffff',
                                  color: '#0f172a',
                                  cursor: 'pointer',
                                }}
                              >
                                Replace file
                                <input
                                  type="file"
                                  accept=".txt,.text,.docx,.md"
                                  style={{ display: 'none' }}
                                  onChange={async (e) => {
                                    const file = e.target.files?.[0];
                                    if (file) {
                                      setCvFileLoading(true);
                                      const res = await validateAndParseFile(file, 'cv');
                                      setCvFileLoading(false);
                                      if (res.success && res.text) {
                                        setCvFileText(res.text);
                                        setCvFileName(res.fileName || file.name);
                                        setCvWarning(res.warning || null);
                                        setCvLinks(res.links || []);
                                        setCvError(null);
                                      } else {
                                        setCvError(res.error || 'Failed to read file.');
                                        setCvFileText('');
                                        setCvLinks([]);
                                        setCvFileName(file.name);
                                      }
                                    }
                                  }}
                                />
                              </label>
                              <button
                                type="button"
                                style={{
                                  fontSize: '0.72rem',
                                  padding: '0.25rem 0.5rem',
                                  borderRadius: '4px',
                                  border: '1px solid #fecaca',
                                  backgroundColor: '#fff',
                                  color: '#b91c1c',
                                  cursor: 'pointer',
                                }}
                                onClick={() => {
                                  setCvFileText('');
                                  setCvFileName('');
                                  setCvLinks([]);
                                  setCvWarning(null);
                                  setCvError(null);
                                }}
                              >
                                Remove file
                              </button>
                              <button
                                type="button"
                                style={{
                                  fontSize: '0.72rem',
                                  padding: '0.25rem 0.5rem',
                                  borderRadius: '4px',
                                  border: '1px solid #cbd5e1',
                                  backgroundColor: '#fff',
                                  color: '#4f46e5',
                                  cursor: 'pointer',
                                }}
                                onClick={() => {
                                  setCvPastedText(cvFileText);
                                  setCvMethod('paste');
                                  setCvLinks([]);
                                }}
                              >
                                Edit as pasted text ➔
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div>
                            <label
                              style={{
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                justifyContent: 'center',
                                border: cvError ? '2px dashed #fca5a5' : '2px dashed #cbd5e1',
                                borderRadius: '8px',
                                padding: '1.5rem 1rem',
                                textAlign: 'center',
                                cursor: 'pointer',
                                backgroundColor: cvError ? '#fef2f2' : '#f8fafc',
                              }}
                            >
                              <span style={{ fontSize: '1.5rem', marginBottom: '0.25rem' }}>📄</span>
                              <span style={{ fontSize: '0.82rem', fontWeight: 600, color: '#0f172a' }}>
                                {cvFileLoading ? 'Reading document in browser...' : 'Choose or drop CV file'}
                              </span>
                              <span style={{ fontSize: '0.72rem', color: '#64748b', marginTop: '0.2rem' }}>
                                Supports .txt, .docx (Max 5 MB)
                              </span>
                              <input
                                type="file"
                                accept=".txt,.text,.docx,.md"
                                style={{ display: 'none' }}
                                disabled={cvFileLoading}
                                onChange={async (e) => {
                                  const file = e.target.files?.[0];
                                  if (file) {
                                    setCvFileLoading(true);
                                    const res = await validateAndParseFile(file, 'cv');
                                    setCvFileLoading(false);
                                    if (res.success && res.text) {
                                      setCvFileText(res.text);
                                      setCvFileName(res.fileName || file.name);
                                      setCvWarning(res.warning || null);
                                      setCvLinks(res.links || []);
                                      setCvError(null);
                                      setIntakeValidationError(null);
                                    } else {
                                      setCvError(res.error || 'Failed to read file.');
                                      setCvFileText('');
                                      setCvLinks([]);
                                      setCvFileName(file.name);
                                    }
                                  }
                                }}
                              />
                            </label>

                            {cvError && (
                              <div style={{ marginTop: '0.5rem', padding: '0.5rem', backgroundColor: '#fef2f2', border: '1px solid #fecaca', borderRadius: '6px' }}>
                                <p style={{ fontSize: '0.75rem', color: '#b91c1c', margin: 0 }}>
                                  ⚠️ {cvError}
                                </p>
                                <button
                                  type="button"
                                  className="btn btn-ghost"
                                  style={{ fontSize: '0.72rem', color: '#4f46e5', padding: '0.2rem 0', marginTop: '0.2rem' }}
                                  onClick={() => setCvMethod('paste')}
                                >
                                  Switch to paste text ➔
                                </button>
                              </div>
                            )}

                            <span style={{ fontSize: '0.7rem', color: '#94a3b8', display: 'block', marginTop: '0.35rem' }}>
                              Note: PDF &amp; ZIP uploads are scheduled for later updates.
                            </span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* LinkedIn Source Box */}
                {(intakeSource === 'both' || intakeSource === 'linkedin') && (
                  <div style={{ border: '1px solid #e2e8f0', borderRadius: '10px', padding: '1.25rem', backgroundColor: '#ffffff' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                      <strong style={{ fontSize: '0.95rem', color: '#0f172a' }}>LinkedIn data</strong>
                      {/* Independent Method Switcher for LinkedIn */}
                      <div style={{ display: 'flex', gap: '0.25rem', backgroundColor: '#f1f5f9', padding: '0.2rem', borderRadius: '6px', flexWrap: 'wrap' }}>
                        <button
                          type="button"
                          id="btn-linkedin-paste"
                          style={{
                            fontSize: '0.72rem',
                            padding: '0.25rem 0.5rem',
                            borderRadius: '4px',
                            border: 'none',
                            fontWeight: linkedinMethod === 'paste' ? 600 : 400,
                            backgroundColor: linkedinMethod === 'paste' ? '#ffffff' : 'transparent',
                            color: linkedinMethod === 'paste' ? '#4f46e5' : '#64748b',
                            cursor: 'pointer',
                          }}
                          onClick={() => {
                            if (linkedinMethod !== 'paste' && linkedInFileText && !linkedinPastedText) {
                              setLinkedinPastedText(linkedInFileText);
                            }
                            setLinkedinMethod('paste');
                            setIntakeValidationError(null);
                          }}
                        >
                          Paste text
                        </button>
                        <button
                          type="button"
                          id="btn-linkedin-folder"
                          style={{
                            fontSize: '0.72rem',
                            padding: '0.25rem 0.5rem',
                            borderRadius: '4px',
                            border: 'none',
                            fontWeight: linkedinMethod === 'folder' ? 600 : 400,
                            backgroundColor: linkedinMethod === 'folder' ? '#ffffff' : 'transparent',
                            color: linkedinMethod === 'folder' ? '#4f46e5' : '#64748b',
                            cursor: 'pointer',
                          }}
                          onClick={() => {
                            setLinkedinMethod('folder');
                            setIntakeValidationError(null);
                          }}
                        >
                          Folder (Archive)
                        </button>
                        <button
                          type="button"
                          id="btn-linkedin-multicsv"
                          style={{
                            fontSize: '0.72rem',
                            padding: '0.25rem 0.5rem',
                            borderRadius: '4px',
                            border: 'none',
                            fontWeight: linkedinMethod === 'multi_csv' ? 600 : 400,
                            backgroundColor: linkedinMethod === 'multi_csv' ? '#ffffff' : 'transparent',
                            color: linkedinMethod === 'multi_csv' ? '#4f46e5' : '#64748b',
                            cursor: 'pointer',
                          }}
                          onClick={() => {
                            setLinkedinMethod('multi_csv');
                            setIntakeValidationError(null);
                          }}
                        >
                          Choose CSVs
                        </button>
                        <button
                          type="button"
                          id="btn-linkedin-upload-txt"
                          style={{
                            fontSize: '0.72rem',
                            padding: '0.25rem 0.5rem',
                            borderRadius: '4px',
                            border: 'none',
                            fontWeight: linkedinMethod === 'upload' ? 600 : 400,
                            backgroundColor: linkedinMethod === 'upload' ? '#ffffff' : 'transparent',
                            color: linkedinMethod === 'upload' ? '#4f46e5' : '#64748b',
                            cursor: 'pointer',
                          }}
                          onClick={() => {
                            setLinkedinMethod('upload');
                            setIntakeValidationError(null);
                          }}
                        >
                          Upload (.txt)
                        </button>
                        <button
                          type="button"
                          id="btn-linkedin-zip"
                          style={{
                            fontSize: '0.72rem',
                            padding: '0.25rem 0.5rem',
                            borderRadius: '4px',
                            border: 'none',
                            fontWeight: linkedinMethod === 'zip' ? 600 : 400,
                            backgroundColor: linkedinMethod === 'zip' ? '#ffffff' : 'transparent',
                            color: linkedinMethod === 'zip' ? '#4f46e5' : '#94a3b8',
                            cursor: 'pointer',
                          }}
                          onClick={() => {
                            setLinkedinMethod('zip');
                            setIntakeValidationError(null);
                          }}
                        >
                          ZIP (.zip) <span style={{ fontSize: '0.62rem', padding: '0.1rem 0.3rem', borderRadius: '3px', backgroundColor: '#e2e8f0', color: '#475569' }}>B2.2</span>
                        </button>
                      </div>
                    </div>

                    {linkedinMethod === 'paste' ? (
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: '#64748b', marginBottom: '0.35rem' }}>
                          <span>Paste your LinkedIn profile text:</span>
                          <span>{linkedinPastedText.length} characters</span>
                        </div>
                        <textarea
                          rows={6}
                          value={linkedinPastedText}
                          onChange={(e) => {
                            setLinkedinPastedText(e.target.value);
                            setIntakeValidationError(null);
                          }}
                          placeholder="Paste your LinkedIn profile text here..."
                          style={{
                            width: '100%',
                            padding: '0.625rem',
                            borderRadius: '6px',
                            border: '1px solid #cbd5e1',
                            fontSize: '0.8rem',
                            fontFamily: 'monospace',
                            lineHeight: 1.4,
                          }}
                        />
                        {linkedinPastedText && (
                          <button
                            type="button"
                            className="btn btn-ghost"
                            style={{ fontSize: '0.72rem', color: '#b91c1c', padding: '0.2rem 0', marginTop: '0.25rem' }}
                            onClick={() => setLinkedinPastedText('')}
                          >
                            Clear pasted text
                          </button>
                        )}
                      </div>
                    ) : linkedinMethod === 'zip' ? (
                      <div style={{ border: '1px dashed #cbd5e1', borderRadius: '8px', padding: '1.25rem', backgroundColor: '#f8fafc', textAlign: 'center' }}>
                        <span style={{ fontSize: '1.5rem', display: 'block', marginBottom: '0.35rem' }}>📦</span>
                        <strong style={{ fontSize: '0.85rem', color: '#1e293b', display: 'block' }}>
                          Direct ZIP Archive Upload (Scheduled for a future update)
                        </strong>
                        <p style={{ fontSize: '0.75rem', color: '#64748b', maxWidth: '440px', margin: '0.5rem auto 0 auto', lineHeight: 1.4 }}>
                          Streaming ZIP extraction with memory and decompression safeguards will arrive in a future update.
                          To import your LinkedIn data now, please unzip your export folder and choose <strong>Folder (Archive)</strong> or <strong>Choose CSVs</strong> above.
                        </p>
                      </div>
                    ) : linkedinMethod === 'upload' ? (
                      /* Upload LinkedIn TXT File */
                      <div>
                        {linkedInFileText ? (
                          <div style={{ border: '1px solid #bbf7d0', borderRadius: '8px', padding: '0.85rem', backgroundColor: '#f0fdf4' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                              <strong style={{ fontSize: '0.82rem', color: '#166534' }}>
                                ✓ {linkedinFileName}
                              </strong>
                              <span style={{ fontSize: '0.75rem', color: '#15803d' }}>
                                {linkedInFileText.length} chars extracted
                              </span>
                            </div>

                            {linkedInWarning && (
                              <p style={{ fontSize: '0.72rem', color: '#92400e', marginTop: '0.35rem', margin: '0.35rem 0 0 0' }}>
                                ⓘ {linkedInWarning}
                              </p>
                            )}

                            {/* Inspection text preview */}
                            <div style={{ marginTop: '0.5rem', maxHeight: '90px', overflowY: 'auto', backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '4px', padding: '0.4rem', fontSize: '0.72rem', fontFamily: 'monospace', whiteSpace: 'pre-wrap', color: '#334155' }}>
                              {linkedInFileText.slice(0, 400)}
                              {linkedInFileText.length > 400 && '... [truncated preview]'}
                            </div>

                            <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.75rem' }}>
                              <label
                                style={{
                                  fontSize: '0.72rem',
                                  padding: '0.25rem 0.5rem',
                                  borderRadius: '4px',
                                  border: '1px solid #cbd5e1',
                                  backgroundColor: '#ffffff',
                                  color: '#0f172a',
                                  cursor: 'pointer',
                                }}
                              >
                                Replace file
                                <input
                                  type="file"
                                  accept=".txt,.text"
                                  style={{ display: 'none' }}
                                  onChange={async (e) => {
                                    const file = e.target.files?.[0];
                                    if (file) {
                                      setLinkedinFileLoading(true);
                                      const res = await validateAndParseFile(file, 'linkedin');
                                      setLinkedinFileLoading(false);
                                      if (res.success && res.text) {
                                        setLinkedinFileText(res.text);
                                        setLinkedinFileName(res.fileName || file.name);
                                        setLinkedinWarning(res.warning || null);
                                        setLinkedinError(null);
                                      } else {
                                        setLinkedinError(res.error || 'Failed to read file.');
                                        setLinkedinFileText('');
                                        setLinkedinFileName(file.name);
                                      }
                                    }
                                  }}
                                />
                              </label>
                              <button
                                type="button"
                                style={{
                                  fontSize: '0.72rem',
                                  padding: '0.25rem 0.5rem',
                                  borderRadius: '4px',
                                  border: '1px solid #fecaca',
                                  backgroundColor: '#fff',
                                  color: '#b91c1c',
                                  cursor: 'pointer',
                                }}
                                onClick={() => {
                                  setLinkedinFileText('');
                                  setLinkedinFileName('');
                                  setLinkedinWarning(null);
                                  setLinkedinError(null);
                                }}
                              >
                                Remove file
                              </button>
                              <button
                                type="button"
                                style={{
                                  fontSize: '0.72rem',
                                  padding: '0.25rem 0.5rem',
                                  borderRadius: '4px',
                                  border: '1px solid #cbd5e1',
                                  backgroundColor: '#fff',
                                  color: '#4f46e5',
                                  cursor: 'pointer',
                                }}
                                onClick={() => {
                                  setLinkedinPastedText(linkedInFileText);
                                  setLinkedinMethod('paste');
                                }}
                              >
                                Edit as pasted text ➔
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div>
                            <label
                              style={{
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                justifyContent: 'center',
                                border: linkedinError ? '2px dashed #fca5a5' : '2px dashed #cbd5e1',
                                borderRadius: '8px',
                                padding: '1.5rem 1rem',
                                textAlign: 'center',
                                cursor: 'pointer',
                                backgroundColor: linkedinError ? '#fef2f2' : '#f8fafc',
                              }}
                            >
                              <span style={{ fontSize: '1.5rem', marginBottom: '0.25rem' }}>📄</span>
                              <span style={{ fontSize: '0.82rem', fontWeight: 600, color: '#0f172a' }}>
                                {linkedinFileLoading ? 'Reading document in browser...' : 'Choose or drop LinkedIn text file'}
                              </span>
                              <span style={{ fontSize: '0.72rem', color: '#64748b', marginTop: '0.2rem' }}>
                                Supports .txt (Max 5 MB)
                              </span>
                              <input
                                type="file"
                                accept=".txt,.text"
                                style={{ display: 'none' }}
                                disabled={linkedinFileLoading}
                                onChange={async (e) => {
                                  const file = e.target.files?.[0];
                                  if (file) {
                                    setLinkedinFileLoading(true);
                                    const res = await validateAndParseFile(file, 'linkedin');
                                    setLinkedinFileLoading(false);
                                    if (res.success && res.text) {
                                      setLinkedinFileText(res.text);
                                      setLinkedinFileName(res.fileName || file.name);
                                      setLinkedinWarning(res.warning || null);
                                      setLinkedinError(null);
                                      setIntakeValidationError(null);
                                    } else {
                                      setLinkedinError(res.error || 'Failed to read file.');
                                      setLinkedinFileText('');
                                      setLinkedinFileName(file.name);
                                    }
                                  }
                                }}
                              />
                            </label>

                            {linkedinError && (
                              <div style={{ marginTop: '0.5rem', padding: '0.5rem', backgroundColor: '#fef2f2', border: '1px solid #fecaca', borderRadius: '6px' }}>
                                <p style={{ fontSize: '0.75rem', color: '#b91c1c', margin: 0 }}>
                                  ⚠️ {linkedinError}
                                </p>
                                <button
                                  type="button"
                                  className="btn btn-ghost"
                                  style={{ fontSize: '0.72rem', color: '#4f46e5', padding: '0.2rem 0', marginTop: '0.2rem' }}
                                  onClick={() => setLinkedinMethod('paste')}
                                >
                                  Switch to paste text ➔
                                </button>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    ) : (
                      /* Folder or Multiple-CSV Mode (Increment B2.1) */
                      <div>
                        {linkedinFileLoading ? (
                          <div style={{ border: '1px solid #bfdbfe', borderRadius: '8px', padding: '1.25rem', backgroundColor: '#eff6ff', textAlign: 'center' }}>
                            <span style={{ fontSize: '1.5rem', display: 'block', marginBottom: '0.35rem' }}>⏳</span>
                            <strong style={{ fontSize: '0.85rem', color: '#1e40af', display: 'block' }}>
                              {linkedInProgressText || 'Evaluating export files in browser...'}
                            </strong>
                            <p style={{ fontSize: '0.72rem', color: '#3b82f6', margin: '0.25rem 0 0.75rem 0' }}>
                              Transactional import: cancelling leaves your active career records and CV completely intact.
                            </p>
                            <button
                              type="button"
                              className="btn btn-secondary"
                              style={{ fontSize: '0.75rem', padding: '0.3rem 0.75rem', color: '#1e3a8a' }}
                              onClick={cancelLinkedInImport}
                            >
                              Cancel import
                            </button>
                          </div>
                        ) : linkedInConflicts && linkedInConflicts.length > 0 ? (
                          /* Disambiguation Choice for Differing Duplicates */
                          <div style={{ padding: '1rem', backgroundColor: '#fffbeb', border: '1px solid #fde68a', borderRadius: '8px' }}>
                            <strong style={{ fontSize: '0.85rem', color: '#92400e', display: 'block', marginBottom: '0.35rem' }}>
                              ⚠️ Differing Duplicate Files Detected
                            </strong>
                            <p style={{ fontSize: '0.75rem', color: '#78350f', margin: '0 0 0.75rem 0' }}>
                              Multiple differing files with the same recognized name were found. Please select which file to import for each section:
                            </p>
                            {linkedInConflicts.map((c) => (
                              <div key={c.canonicalTarget} style={{ marginBottom: '0.75rem', padding: '0.5rem', backgroundColor: '#ffffff', borderRadius: '6px', border: '1px solid #fef3c7' }}>
                                <strong style={{ fontSize: '0.75rem', color: '#1e293b' }}>Section: {c.filename}</strong>
                                <div style={{ marginTop: '0.35rem', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                                  {c.options.map((opt) => (
                                    <label key={opt.path} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.75rem', cursor: 'pointer' }}>
                                      <input
                                        type="radio"
                                        name={`conflict_${c.canonicalTarget}`}
                                        checked={(chosenConflictPaths[c.canonicalTarget] || c.options[0].path) === opt.path}
                                        onChange={() => setChosenConflictPaths((prev) => ({ ...prev, [c.canonicalTarget]: opt.path }))}
                                      />
                                      <span style={{ fontFamily: 'monospace', color: '#334155' }}>{opt.path}</span>
                                      <span style={{ color: '#64748b' }}>({(opt.size / 1024).toFixed(1)} KB)</span>
                                    </label>
                                  ))}
                                </div>
                              </div>
                            ))}
                            <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.75rem' }}>
                              <button
                                type="button"
                                className="btn btn-primary"
                                style={{ fontSize: '0.75rem', padding: '0.35rem 0.75rem' }}
                                onClick={() => {
                                  if (pendingConflictFiles) {
                                    const effectiveChoices: Record<string, string> = {};
                                    for (const c of linkedInConflicts) {
                                      effectiveChoices[c.canonicalTarget] = chosenConflictPaths[c.canonicalTarget] || c.options[0].path;
                                    }
                                    handleLinkedInFilesSelected(pendingConflictFiles, effectiveChoices);
                                  }
                                }}
                              >
                                Proceed with chosen files
                              </button>
                              <button
                                type="button"
                                className="btn btn-ghost"
                                style={{ fontSize: '0.75rem', padding: '0.35rem 0.75rem' }}
                                onClick={cancelLinkedInImport}
                              >
                                Cancel import
                              </button>
                            </div>
                          </div>
                        ) : linkedInFileText ? (
                          /* Extracted Result View */
                          <div style={{ border: linkedInWarning ? '1px solid #fde68a' : '1px solid #bbf7d0', borderRadius: '8px', padding: '0.85rem', backgroundColor: linkedInWarning ? '#fffbeb' : '#f0fdf4' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <span style={{ fontSize: '0.85rem' }}>{linkedInWarning ? '⚠️' : '✓'}</span>
                                <strong style={{ fontSize: '0.82rem', color: linkedInWarning ? '#92400e' : '#166534' }}>
                                  {linkedinFileName}
                                </strong>
                              </div>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <span style={{ fontSize: '0.68rem', padding: '0.15rem 0.45rem', borderRadius: '4px', backgroundColor: linkedInWarning ? '#fef3c7' : '#dcfce7', color: linkedInWarning ? '#92400e' : '#15803d', fontWeight: 600 }}>
                                  {linkedInWarning ? 'Imported with warnings' : 'Complete import'}
                                </span>
                                <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
                                  {linkedInFileText.length} chars
                                </span>
                              </div>
                            </div>

                            {linkedInWarning && (
                              <p style={{ fontSize: '0.72rem', color: '#92400e', margin: '0.35rem 0 0 0' }}>
                                {linkedInWarning}
                              </p>
                            )}

                            {/* Collapsible Import Notices */}
                            {linkedInNotices.length > 0 && (
                              <details style={{ marginTop: '0.5rem', backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '6px', padding: '0.4rem 0.6rem' }}>
                                <summary style={{ fontSize: '0.72rem', fontWeight: 600, color: '#334155', cursor: 'pointer' }}>
                                  📋 Import Notices ({linkedInNotices.length})
                                </summary>
                                <div style={{ marginTop: '0.35rem', display: 'flex', flexDirection: 'column', gap: '0.3rem', maxHeight: '120px', overflowY: 'auto' }}>
                                  {linkedInNotices.map((n, idx) => (
                                    <div
                                      key={idx}
                                      style={{
                                        fontSize: '0.7rem',
                                        padding: '0.25rem 0.45rem',
                                        borderRadius: '4px',
                                        backgroundColor: n.severity === 'warning' ? '#fef3c7' : n.severity === 'error' ? '#fee2e2' : '#f8fafc',
                                        color: n.severity === 'warning' ? '#92400e' : n.severity === 'error' ? '#b91c1c' : '#334155',
                                        borderLeft: `3px solid ${n.severity === 'warning' ? '#f59e0b' : n.severity === 'error' ? '#ef4444' : '#94a3b8'}`,
                                      }}
                                    >
                                      <span style={{ fontWeight: 600 }}>{n.file}{n.line ? ` (line ${n.line})` : ''}: </span>
                                      {n.message}
                                    </div>
                                  ))}
                                </div>
                              </details>
                            )}

                            {/* Inspection text preview */}
                            <div style={{ marginTop: '0.5rem', maxHeight: '90px', overflowY: 'auto', backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '4px', padding: '0.4rem', fontSize: '0.72rem', fontFamily: 'monospace', whiteSpace: 'pre-wrap', color: '#334155' }}>
                              {linkedInFileText.slice(0, 400)}
                              {linkedInFileText.length > 400 && '... [truncated preview]'}
                            </div>

                            {/* Profile & Portfolio Links */}
                            {linkedInLinks.length > 0 && (
                              <div style={{ marginTop: '0.5rem', border: '1px solid #e2e8f0', borderRadius: '4px', backgroundColor: '#ffffff', padding: '0.5rem' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.25rem' }}>
                                  <strong style={{ fontSize: '0.72rem', color: '#1e293b' }}>
                                    🔗 Profile, Project &amp; Credential Links ({linkedInLinks.length})
                                  </strong>
                                  <span style={{ fontSize: '0.65rem', color: '#64748b' }}>
                                    From Profile, Projects &amp; Certifications
                                  </span>
                                </div>
                                <div style={{ maxHeight: '90px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
                                  {linkedInLinks.map((link) => (
                                    <div
                                      key={link.id}
                                      style={{
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'center',
                                        padding: '0.25rem 0.4rem',
                                        backgroundColor: '#f8fafc',
                                        borderRadius: '4px',
                                        fontSize: '0.7rem',
                                      }}
                                    >
                                      <span style={{ fontWeight: 500, color: '#334155' }}>
                                        {link.label}:{' '}
                                        <span style={{ color: '#64748b', fontFamily: 'monospace' }}>
                                          {link.url}
                                        </span>
                                      </span>
                                      <span>
                                        {link.isClickable ? (
                                          <a
                                            href={link.url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            style={{ color: '#2563eb', textDecoration: 'underline' }}
                                          >
                                            Open ↗
                                          </a>
                                        ) : (
                                          <span style={{ color: '#94a3b8' }}>
                                            ({link.notice || 'Non-clickable'})
                                          </span>
                                        )}
                                      </span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}

                            <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.75rem', flexWrap: 'wrap' }}>
                              <label
                                style={{
                                  fontSize: '0.72rem',
                                  padding: '0.25rem 0.5rem',
                                  borderRadius: '4px',
                                  border: '1px solid #cbd5e1',
                                  backgroundColor: '#ffffff',
                                  color: '#0f172a',
                                  cursor: 'pointer',
                                }}
                              >
                                {linkedinMethod === 'folder' ? 'Replace folder' : 'Replace CSV files'}
                                {linkedinMethod === 'folder' ? (
                                  <input
                                    type="file"
                                    multiple
                                    {...({ webkitdirectory: '', directory: '' } as any)}
                                    style={{ display: 'none' }}
                                    onChange={(e) => {
                                      if (e.target.files && e.target.files.length > 0) {
                                        handleLinkedInFilesSelected(Array.from(e.target.files));
                                      }
                                    }}
                                  />
                                ) : (
                                  <input
                                    type="file"
                                    multiple
                                    accept=".csv,text/csv"
                                    style={{ display: 'none' }}
                                    onChange={(e) => {
                                      if (e.target.files && e.target.files.length > 0) {
                                        handleLinkedInFilesSelected(Array.from(e.target.files));
                                      }
                                    }}
                                  />
                                )}
                              </label>
                              <button
                                type="button"
                                style={{
                                  fontSize: '0.72rem',
                                  padding: '0.25rem 0.5rem',
                                  borderRadius: '4px',
                                  border: '1px solid #fecaca',
                                  backgroundColor: '#fff',
                                  color: '#b91c1c',
                                  cursor: 'pointer',
                                }}
                                onClick={() => {
                                  setLinkedinFileText('');
                                  setLinkedinFileName('');
                                  setLinkedInNotices([]);
                                  setLinkedInLinks([]);
                                  setLinkedinWarning(null);
                                  setLinkedinError(null);
                                }}
                              >
                                Remove import
                              </button>
                              <button
                                type="button"
                                style={{
                                  fontSize: '0.72rem',
                                  padding: '0.25rem 0.5rem',
                                  borderRadius: '4px',
                                  border: '1px solid #cbd5e1',
                                  backgroundColor: '#fff',
                                  color: '#4f46e5',
                                  cursor: 'pointer',
                                }}
                                onClick={() => {
                                  setLinkedinPastedText(linkedInFileText);
                                  setLinkedinMethod('paste');
                                }}
                              >
                                Edit as pasted text ➔
                              </button>
                            </div>
                          </div>
                        ) : (
                          /* Empty Pick Target for Folder / Multi-CSV */
                          <div>
                            <label
                              id={linkedinMethod === 'folder' ? 'label-linkedin-folder' : 'label-linkedin-multicsv'}
                              style={{
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                justifyContent: 'center',
                                border: linkedinError ? '2px dashed #fca5a5' : '2px dashed #cbd5e1',
                                borderRadius: '8px',
                                padding: '1.5rem 1rem',
                                textAlign: 'center',
                                cursor: 'pointer',
                                backgroundColor: linkedinError ? '#fef2f2' : '#f8fafc',
                              }}
                            >
                              <span style={{ fontSize: '1.5rem', marginBottom: '0.25rem' }}>
                                {linkedinMethod === 'folder' ? '📁' : '📑'}
                              </span>
                              <span style={{ fontSize: '0.82rem', fontWeight: 600, color: '#0f172a' }}>
                                {linkedinMethod === 'folder'
                                  ? 'Choose or drop extracted LinkedIn folder'
                                  : 'Choose or drop LinkedIn CSV files'}
                              </span>
                              <span style={{ fontSize: '0.72rem', color: '#64748b', marginTop: '0.2rem' }}>
                                {linkedinMethod === 'folder'
                                  ? 'Select unzipped folder with Positions.csv, Skills.csv, etc. (Max 10 MB total)'
                                  : 'Select Positions.csv, Skills.csv, Profile.csv, Education.csv (Max 10 MB total)'}
                              </span>

                              {linkedinMethod === 'folder' ? (
                                <input
                                  type="file"
                                  id="input-linkedin-folder"
                                  multiple
                                  {...({ webkitdirectory: '', directory: '' } as any)}
                                  style={{ display: 'none' }}
                                  onChange={(e) => {
                                    if (e.target.files && e.target.files.length > 0) {
                                      handleLinkedInFilesSelected(Array.from(e.target.files));
                                    }
                                  }}
                                />
                              ) : (
                                <input
                                  type="file"
                                  id="input-linkedin-multicsv"
                                  multiple
                                  accept=".csv,text/csv"
                                  style={{ display: 'none' }}
                                  onChange={(e) => {
                                    if (e.target.files && e.target.files.length > 0) {
                                      handleLinkedInFilesSelected(Array.from(e.target.files));
                                    }
                                  }}
                                />
                              )}
                            </label>

                            {linkedinError && (
                              <div style={{ marginTop: '0.5rem', padding: '0.5rem', backgroundColor: '#fef2f2', border: '1px solid #fecaca', borderRadius: '6px' }}>
                                <p style={{ fontSize: '0.75rem', color: '#b91c1c', margin: 0 }}>
                                  ⚠️ {linkedinError}
                                </p>
                                <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.25rem' }}>
                                  <button
                                    type="button"
                                    className="btn btn-ghost"
                                    style={{ fontSize: '0.72rem', color: '#4f46e5', padding: '0.2rem 0' }}
                                    onClick={() => setLinkedinMethod('paste')}
                                  >
                                    Switch to paste text ➔
                                  </button>
                                </div>
                              </div>
                            )}

                            <span style={{ fontSize: '0.7rem', color: '#94a3b8', display: 'block', marginTop: '0.35rem' }}>
                              🔒 Safe local intake: Only career files are parsed. Non-career files (Messages, Connections) are ignored in local memory and never transmitted.
                            </span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Reset & Status Bar */}
              <div
                style={{
                  padding: '0.85rem 1.25rem',
                  backgroundColor: '#f8fafc',
                  borderRadius: '8px',
                  border: '1px solid #e2e8f0',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '1rem',
                  flexWrap: 'wrap',
                  gap: '0.75rem',
                }}
              >
                <div>
                  <strong style={{ fontSize: '0.85rem', color: '#0f172a', display: 'block' }}>
                    Local Extraction Status (Active application memory · Not transmitted · No AI processing)
                  </strong>
                  <span style={{ fontSize: '0.75rem', color: '#475569' }}>
                    {(intakeSource === 'both' || intakeSource === 'cv') &&
                      `CV: ${cvMethod === 'upload' ? (cvFileText ? `${cvFileText.length} chars` : '0 chars') : `${cvPastedText.length} chars`}`}
                    {intakeSource === 'both' && ' · '}
                    {(intakeSource === 'both' || intakeSource === 'linkedin') &&
                      `LinkedIn: ${linkedinMethod !== 'paste' ? (linkedInFileText ? `${linkedInFileText.length} chars` : '0 chars') : `${linkedinPastedText.length} chars`}`}
                  </span>
                </div>

                <button
                  type="button"
                  className="btn btn-secondary"
                  style={{ fontSize: '0.75rem', padding: '0.35rem 0.75rem' }}
                  onClick={() => {
                    setCvPastedText('');
                    setCvFileText('');
                    setCvFileName('');
                    setCvLinks([]);
                    setCvError(null);
                    setCvWarning(null);
                    setLinkedinPastedText('');
                    setLinkedinFileText('');
                    setLinkedinFileName('');
                    setLinkedInNotices([]);
                    setLinkedInLinks([]);
                    setLinkedInConflicts(null);
                    setPendingConflictFiles(null);
                    setChosenConflictPaths({});
                    setLinkedinError(null);
                    setLinkedinWarning(null);
                    setIntakeValidationError(null);
                  }}
                >
                  Clear all personal inputs
                </button>
              </div>
            </div>
          )}

          {/* Deduplication Guarantee Card */}
          <div
            style={{
              padding: '1rem 1.25rem',
              backgroundColor: '#f8fafc',
              borderRadius: '8px',
              border: '1px solid #e2e8f0',
              display: 'flex',
              gap: '1rem',
              alignItems: 'center',
            }}
          >
            <div style={{ fontSize: '1.5rem' }}>🔀</div>
            <div>
              <strong style={{ fontSize: '0.9rem', color: '#0f172a', display: 'block' }}>
                Two sources. One factual record.
              </strong>
              <p style={{ fontSize: '0.8rem', color: '#475569', marginTop: '0.2rem' }}>
                Match employers and dates, combine CV metrics with broader LinkedIn records and remove duplicates. Source facts stay intact; missing metrics and conflicts are flagged, not filled in.
              </p>
            </div>
          </div>

          <footer
            style={{
              marginTop: '2rem',
              borderTop: '1px solid #e2e8f0',
              paddingTop: '1rem',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setCurrentStep('step1_market_intel')}
            >
              ◀ Back to market intelligence
            </button>
            <button
              type="button"
              className="btn btn-primary"
              style={{ fontWeight: 600, padding: '0.625rem 1.25rem' }}
              onClick={() => {
                if (intakeMode === 'personal') {
                  const activeCv = cvMethod === 'paste' ? cvPastedText : cvFileText;
                  const activeLi = linkedinMethod === 'paste' ? linkedinPastedText : linkedInFileText;
                  if (intakeSource === 'cv' && !activeCv.trim()) {
                    setIntakeValidationError('Please provide CV text or upload a valid file before proceeding.');
                    return;
                  }
                  if (intakeSource === 'linkedin' && !activeLi.trim()) {
                    setIntakeValidationError('Please provide LinkedIn text or upload a valid file before proceeding.');
                    return;
                  }
                  if (intakeSource === 'both' && !activeCv.trim() && !activeLi.trim()) {
                    setIntakeValidationError('Please provide at least one source (CV or LinkedIn) before proceeding.');
                    return;
                  }
                }
                setIntakeValidationError(null);
                setCurrentStep('step1_verify');
              }}
            >
              {intakeMode === 'personal' ? 'Inspect extracted background ➔' : 'Build my career record ➔'}
            </button>
          </footer>
        </section>
      )}

      {/* =========================================================================
          STEP 1.3: Optional Factual Verification Fork
          ========================================================================= */}
      {currentStep === 'step1_verify' && (
        <section aria-label="Step 1.3 Optional Factual Verification">
          <header style={{ marginBottom: '1.75rem' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#4f46e5', letterSpacing: '0.05em' }}>
              STEP 1.4: REVIEW YOUR DETAILS
            </span>
            <h1 style={{ fontSize: '1.75rem', fontWeight: 700, color: '#0f172a', marginTop: '0.25rem' }}>
              Review Your Details
            </h1>
            <p style={{ fontSize: '0.95rem', color: '#475569', marginTop: '0.25rem' }}>
              Check your dates, employers, and unconfirmed notes.
            </p>
          </header>

          {/* Extracted Record Card (Separated Personal Preview vs Sample Baseline) */}
          {intakeMode === 'personal' ? (
            <div
              style={{
                border: '1px solid #e2e8f0',
                borderRadius: '10px',
                padding: '1.25rem',
                backgroundColor: '#ffffff',
                marginBottom: '1.5rem',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <strong style={{ fontSize: '1.05rem', color: '#0f172a', display: 'block' }}>
                    Personal Document Extraction (Local Preview)
                  </strong>
                  <div style={{ fontSize: '0.85rem', color: '#475569', marginTop: '0.25rem' }}>
                    Source: {intakeSource === 'both' ? 'CV + LinkedIn (Both)' : intakeSource === 'cv' ? 'CV / Resume only' : 'LinkedIn data only'}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.15rem' }}>
                    {(intakeSource === 'both' || intakeSource === 'cv') &&
                      `CV: ${cvMethod === 'upload' ? cvFileName : 'Pasted text'} (${(cvMethod === 'upload' ? cvFileText : cvPastedText).length} chars)`}
                    {intakeSource === 'both' && ' · '}
                    {(intakeSource === 'both' || intakeSource === 'linkedin') &&
                      `LinkedIn: ${linkedinMethod !== 'paste' ? linkedinFileName : 'Pasted text'} (${(linkedinMethod !== 'paste' ? linkedInFileText : linkedinPastedText).length} chars)`}
                  </div>
                </div>

                <span style={{ fontSize: '0.75rem', padding: '0.25rem 0.6rem', borderRadius: '4px', backgroundColor: '#f1f5f9', color: '#475569' }}>
                  Local Preview · AI Analysis Disabled
                </span>
              </div>

              {/* Extracted Document Text Preview */}
              <div style={{ marginTop: '1rem', padding: '0.75rem', backgroundColor: '#f8fafc', borderRadius: '6px', border: '1px solid #e2e8f0' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '0.35rem' }}>
                  Extracted Raw Text Preview:
                </span>
                <p style={{ fontSize: '0.8rem', color: '#475569', whiteSpace: 'pre-wrap', maxHeight: '140px', overflowY: 'auto', margin: 0, fontFamily: 'monospace' }}>
                  {(intakeSource === 'both' || intakeSource === 'cv') && (cvMethod === 'upload' ? cvFileText : cvPastedText)}
                  {intakeSource === 'both' && '\n\n--- [LinkedIn Text Content] ---\n\n'}
                  {(intakeSource === 'both' || intakeSource === 'linkedin') && (linkedinMethod !== 'paste' ? linkedInFileText : linkedinPastedText)}
                </p>
              </div>

              {/* Separate Career Links Found Inventory */}
              {(cvLinks.length > 0 || linkedInLinks.length > 0) && (
                <div style={{ marginTop: '0.75rem', padding: '0.65rem', backgroundColor: '#ffffff', borderRadius: '6px', border: '1px solid #e2e8f0' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                    <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#1e293b' }}>
                      🔗 Career Links Inventory ({cvLinks.length + linkedInLinks.length})
                    </span>
                    <span style={{ fontSize: '0.68rem', color: '#64748b' }}>
                      {cvLinks.length > 0 && `CV: ${cvFileName}${linkedInLinks.length > 0 ? ' · ' : ''}`}
                      {linkedInLinks.length > 0 && `LinkedIn: Profile, Projects & Certifications`}
                    </span>
                  </div>
                  <p style={{ fontSize: '0.68rem', color: '#64748b', margin: '0 0 0.35rem 0' }}>
                    Destinations kept in separate inventory. Valid http/https links are user-clickable only; non-http or malformed links remain non-clickable. Links are never fetched automatically.
                  </p>
                  <div style={{ maxHeight: '110px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                    {[...cvLinks, ...linkedInLinks].map((link) => (
                      <div
                        key={link.id}
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          padding: '0.25rem 0.4rem',
                          backgroundColor: '#f8fafc',
                          borderRadius: '4px',
                          fontSize: '0.7rem',
                        }}
                      >
                        <span style={{ fontWeight: 500, color: '#334155', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginRight: '0.5rem' }}>
                          {link.label} {link.occurrenceIndex > 1 && `(${link.occurrenceIndex})`}:{' '}
                          <span style={{ color: '#64748b', fontFamily: 'monospace' }}>
                            {link.url || '[No target]'}
                          </span>
                          <span style={{ color: '#94a3b8', fontSize: '0.65rem', marginLeft: '0.4rem' }}>
                            ({link.provenance || (link.source === 'linkedin' ? 'LinkedIn Websites' : 'CV')})
                          </span>
                        </span>
                        <span style={{ flexShrink: 0 }}>
                          {link.isClickable ? (
                            <a
                              href={link.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              style={{ color: '#2563eb', textDecoration: 'underline' }}
                            >
                              Open ↗
                            </a>
                          ) : (
                            <span style={{ color: '#94a3b8' }}>
                              ({link.kind === 'unsafe_scheme' ? 'Blocked' : link.kind === 'mailto' ? 'Email' : link.kind === 'tel' ? 'Phone' : link.kind === 'internal_bookmark' ? 'Bookmark' : link.notice || 'Non-clickable'})
                            </span>
                          )}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div style={{ marginTop: '0.75rem', fontSize: '0.75rem', color: '#92400e', backgroundColor: '#fffbeb', padding: '0.5rem', borderRadius: '4px', border: '1px solid #fef3c7' }}>
                ⓘ Raw plain text extracted locally in browser memory. Structured role analysis, XYZ metric scoring, and skills parsing require approved AI integration.
              </div>
            </div>
          ) : (
            <div
              style={{
                border: '1px solid #e2e8f0',
                borderRadius: '10px',
                padding: '1.25rem',
                backgroundColor: '#ffffff',
                marginBottom: '1.5rem',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                  <div
                    style={{
                      width: '42px',
                      height: '42px',
                      borderRadius: '8px',
                      backgroundColor: '#e0e7ff',
                      color: '#3730a3',
                      fontWeight: 700,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '1rem',
                    }}
                  >
                    MC
                  </div>
                  <div>
                    <strong style={{ fontSize: '1.1rem', color: '#0f172a' }}>{scenario.candidateName}</strong>
                    <div style={{ fontSize: '0.85rem', color: '#475569' }}>
                      {scenario.backgroundSources.roleTitle} · {scenario.backgroundSources.company}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                      {scenario.backgroundSources.tenure} · Sample CV + LinkedIn export
                    </div>
                  </div>
                </div>

                <span style={{ fontSize: '0.75rem', padding: '0.2rem 0.5rem', borderRadius: '4px', backgroundColor: '#f1f5f9', color: '#64748b' }}>
                  Not user-reviewed
                </span>
              </div>

              <div style={{ marginTop: '1rem', display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                {scenario.backgroundSources.skills.map((s, idx) => (
                  <span
                    key={idx}
                    style={{
                      fontSize: '0.75rem',
                      padding: '0.2rem 0.5rem',
                      borderRadius: '4px',
                      backgroundColor: '#f8fafc',
                      color: '#334155',
                      border: '1px solid #e2e8f0',
                    }}
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Choice Fork: Separated Personal Preview vs Sample Verification */}
          {intakeMode === 'personal' ? (
            isByokAvailable ? (
              <LiveFactBankSection
                byokApiKey={byokApiKey!}
                discoveredModels={discoveredModels}
                cvText={cvMethod === 'paste' ? cvPastedText : cvFileText}
                cvSourceLabel={cvMethod === 'paste' ? 'Pasted CV text' : (cvFileName || 'Uploaded CV')}
                cvLinks={cvLinks}
                linkedInParsed={linkedInParsedResult}
                linkedInPastedText={linkedinMethod === 'paste' ? linkedinPastedText : ''}
                linkedInSourceLabel={linkedinMethod === 'paste' ? 'Pasted LinkedIn text' : (linkedinFileName || 'LinkedIn Export')}
                linkedInLinks={linkedInLinks}
                onBackToIntake={() => setCurrentStep('step1_intake')}
                onExploreSample={() => {
                  setIntakeMode('sample');
                  setCurrentStep('step1_verify');
                }}
                onContinue={(factBank) => handleContinueFromFactBank(factBank)}
              />
            ) : (
              <div
                style={{
                  backgroundColor: '#f8fafc',
                  border: '1px solid #cbd5e1',
                  borderRadius: '10px',
                  padding: '1.5rem',
                  marginBottom: '1.5rem',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
                  <span style={{ fontSize: '1.5rem', lineHeight: 1 }}>🛑</span>
                  <div>
                    <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#0f172a', margin: '0 0 0.35rem 0' }}>
                      Personal Import Preview Complete (BYOK Key Needed)
                    </h3>
                    <p style={{ fontSize: '0.85rem', color: '#475569', lineHeight: 1.5, margin: 0 }}>
                      Your documents were extracted locally in browser memory. To organize your structured career fact bank directly with Google Gemini, connect an API key via Setup. Personal documents are never mixed into the sample profile diagnosis.
                    </p>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.25rem', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    style={{ fontSize: '0.85rem' }}
                    onClick={() => setCurrentStep('step1_intake')}
                  >
                    ◀ Edit intake documents
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    style={{ fontSize: '0.85rem', color: '#4f46e5', borderColor: '#c7d2fe' }}
                    onClick={() => {
                      setIntakeMode('sample');
                      setCurrentStep('step1_verify');
                    }}
                  >
                    Explore sample profile instead ({scenario.candidateName}) ➔
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost"
                    style={{ fontSize: '0.85rem', color: '#b91c1c' }}
                    onClick={() => {
                      setCvPastedText('');
                      setCvFileText('');
                      setCvFileName('');
                      setCvLinks([]);
                      setLinkedinPastedText('');
                      setLinkedinFileText('');
                      setLinkedinFileName('');
                      setLinkedInNotices([]);
                      setLinkedInLinks([]);
                      setLinkedInConflicts(null);
                      setPendingConflictFiles(null);
                      setChosenConflictPaths({});
                      setLinkedInParsedResult(null);
                      onExitDemo();
                    }}
                  >
                    Clear session &amp; Exit
                  </button>
                </div>
              </div>
            )
          ) : (
            <>
              {/* 2-Column Choice Fork matching wirecard */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
                {/* Fast-Track Card */}
                <div
                  style={{
                    backgroundColor: '#eef2ff',
                    borderRadius: '10px',
                    border: '1px solid #c7d2fe',
                    padding: '1.5rem',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                  }}
                >
                  <div>
                    <span style={{ fontSize: '1.25rem' }}>➔</span>
                    <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#1e1b4b', margin: '0.5rem 0' }}>
                      Keep moving
                    </h3>
                    <p style={{ fontSize: '0.85rem', color: '#312e81', lineHeight: 1.45 }}>
                      Use the current extracted facts for your diagnosis. You can inspect them later. Skipping review does not mean you’ve verified the extraction. No missing facts will be invented.
                    </p>
                  </div>

                  <button
                    type="button"
                    className="btn btn-primary"
                    style={{ marginTop: '1.25rem', width: '100%', fontSize: '0.85rem' }}
                    onClick={() => setCurrentStep('step1_diagnosis')}
                  >
                    Fast-track to diagnosis ➔
                  </button>
                </div>

                {/* Inspect Extracted Facts Accordion */}
                <div
                  style={{
                    backgroundColor: '#ffffff',
                    borderRadius: '10px',
                    border: '1px solid #e2e8f0',
                    padding: '1.25rem',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                    <strong style={{ fontSize: '0.95rem', color: '#0f172a' }}>Inspect extracted facts</strong>
                    <span style={{ fontSize: '0.75rem', color: '#64748b' }}>Optional</span>
                  </div>

                  {/* Employer & dates item */}
                  <div style={{ border: '1px solid #e2e8f0', borderRadius: '6px', padding: '0.75rem', marginBottom: '0.75rem' }}>
                    <strong style={{ fontSize: '0.85rem', color: '#0f172a', display: 'block' }}>Employers &amp; dates</strong>
                    <p style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '0.2rem' }}>
                      {scenario.factualVerification.employer} · {scenario.factualVerification.dates} · {scenario.factualVerification.sourcesNote}
                    </p>
                  </div>

                  {/* Achievements & metrics item */}
                  <div
                    style={{
                      border: '1px solid #e2e8f0',
                      borderRadius: '6px',
                      padding: '0.75rem',
                      backgroundColor: '#f8fafc',
                    }}
                  >
                    <div
                      style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}
                      onClick={() => setShowFactDetails(!showFactDetails)}
                    >
                      <strong style={{ fontSize: '0.85rem', color: '#0f172a' }}>Achievements &amp; metrics</strong>
                      <span style={{ fontSize: '0.75rem', color: '#4f46e5' }}>{showFactDetails ? '▲' : '▼'}</span>
                    </div>

                    {showFactDetails && (
                      <div style={{ marginTop: '0.75rem', borderTop: '1px solid #e2e8f0', paddingTop: '0.5rem' }}>
                        <p style={{ fontSize: '0.85rem', color: '#0f172a', fontWeight: 500 }}>
                          {scenario.factualVerification.unverifiedBullet.text}
                        </p>
                        <div style={{ marginTop: '0.4rem', display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                          <span style={{ fontSize: '0.7rem', padding: '0.1rem 0.4rem', borderRadius: '4px', backgroundColor: '#e2e8f0', color: '#334155' }}>
                            {scenario.factualVerification.unverifiedBullet.source}
                          </span>
                          <span style={{ fontSize: '0.7rem', padding: '0.1rem 0.4rem', borderRadius: '4px', backgroundColor: '#fee2e2', color: '#b91c1c', fontWeight: 600 }}>
                            {scenario.factualVerification.unverifiedBullet.missingTag}
                          </span>
                        </div>
                        <p style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.35rem' }}>
                          {scenario.factualVerification.unverifiedBullet.note}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <footer
                style={{
                  marginTop: '2rem',
                  borderTop: '1px solid #e2e8f0',
                  paddingTop: '1rem',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setCurrentStep('step1_intake')}
                >
                  ◀ Back to background intake
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  style={{ fontWeight: 600, padding: '0.625rem 1.25rem' }}
                  onClick={() => setCurrentStep('step1_diagnosis')}
                >
                  Continue to my diagnosis ➔
                </button>
              </footer>
            </>
          )}
        </section>
      )}

      {/* =========================================================================
          STEP 1.4: Competency Diagnosis
          ========================================================================= */}
      {currentStep === 'step1_diagnosis' && (
        <section aria-label="Step 1.4 Competency Diagnosis">
          <header style={{ marginBottom: '1.75rem' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#4f46e5', letterSpacing: '0.05em' }}>
              STEP 1.5: COMPETENCY DIAGNOSIS · {intakeMode === 'personal' ? 'YOUR PROFILE' : scenario.candidateName.toUpperCase()}
            </span>
            <h1 style={{ fontSize: '1.75rem', fontWeight: 700, color: '#0f172a', marginTop: '0.25rem' }}>
              Competency Diagnosis
            </h1>
            <p style={{ fontSize: '0.95rem', color: '#475569', marginTop: '0.25rem' }}>
              {intakeMode === 'personal'
                ? `Evaluating your career facts against target role: ${liveTargetRole || liveAnalysisResult?.targetRole || 'Selected Target'}.`
                : 'Compare your background against market demand.'}
            </p>
          </header>

          {intakeMode === 'personal' ? (
            isDiagnosing ? (
              <div
                style={{
                  backgroundColor: '#ffffff',
                  border: '1px solid #c7d2fe',
                  borderRadius: '12px',
                  padding: '2.5rem 1.5rem',
                  textAlign: 'center',
                  marginBottom: '1.5rem',
                }}
              >
                <div
                  style={{
                    display: 'inline-block',
                    width: '32px',
                    height: '32px',
                    border: '3px solid #e0e7ff',
                    borderTopColor: '#4f46e5',
                    borderRadius: '50%',
                    animation: 'spin 0.8s linear infinite',
                    marginBottom: '1rem',
                  }}
                />
                <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#1e1b4b', marginBottom: '0.35rem' }}>
                  Diagnosing Career Fact Bank with Gemini Flash
                </h3>
                <p style={{ fontSize: '0.85rem', color: '#4338ca', maxWidth: '480px', margin: '0 auto 1.25rem', lineHeight: 1.5 }}>
                  Comparing your verified career accomplishments against required competencies, evaluating Google XYZ metric sufficiency, and formulating laser-focused clarification probes.
                </p>
                <button
                  type="button"
                  className="btn btn-secondary"
                  style={{ fontSize: '0.8rem', color: '#64748b' }}
                  onClick={cancelDiagnosis}
                >
                  Cancel diagnosis
                </button>
              </div>
            ) : diagnosticError ? (
              <div
                style={{
                  backgroundColor: '#fef2f2',
                  border: '1px solid #fecaca',
                  borderRadius: '10px',
                  padding: '1.5rem',
                  marginBottom: '1.5rem',
                }}
              >
                <strong style={{ fontSize: '0.95rem', color: '#991b1b', display: 'block', marginBottom: '0.35rem' }}>
                  Diagnosis Failed
                </strong>
                <p style={{ fontSize: '0.85rem', color: '#7f1d1d', marginBottom: '1rem' }}>
                  {diagnosticError}
                </p>
                <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                  <button
                    type="button"
                    className="btn btn-primary"
                    style={{ fontSize: '0.85rem' }}
                    onClick={() => handleRunDiagnosis()}
                  >
                    Retry diagnosis
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    style={{ fontSize: '0.85rem' }}
                    onClick={() => setCurrentStep('step1_verify')}
                  >
                    ◀ Back to factual review
                  </button>
                </div>
              </div>
            ) : liveDiagnostic ? (
              <>
                {/* Sufficiency & Status Banner */}
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    backgroundColor: '#f8fafc',
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px',
                    padding: '0.75rem 1rem',
                    marginBottom: '1.25rem',
                    flexWrap: 'wrap',
                    gap: '0.5rem',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <span style={{ fontWeight: 600, fontSize: '0.85rem', color: '#0f172a' }}>
                      Google XYZ Metric Sufficiency:
                    </span>
                    <span
                      style={{
                        fontSize: '0.85rem',
                        fontWeight: 700,
                        color: liveDiagnostic.isXyzSufficient ? '#16a34a' : '#d97706',
                        padding: '0.15rem 0.5rem',
                        borderRadius: '4px',
                        backgroundColor: liveDiagnostic.isXyzSufficient ? '#dcfce7' : '#fef3c7',
                      }}
                    >
                      {liveDiagnostic.xyzSufficiencyScore} / 100 · {liveDiagnostic.isXyzSufficient ? 'Sufficient metrics' : 'Metrics need sharpening'}
                    </span>
                  </div>
                  <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
                    Gemini 2.5 Flash · In-Memory Volatile
                  </span>
                </div>

                {/* 3 Matched Strengths Cards */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem', marginBottom: '1.5rem' }}>
                  {liveDiagnostic.matchedStrengths.map((s, idx) => (
                    <div
                      key={idx}
                      style={{
                        border: '1px solid #e2e8f0',
                        borderRadius: '8px',
                        padding: '1.25rem',
                        backgroundColor: '#ffffff',
                      }}
                    >
                      <div style={{ color: '#16a34a', fontWeight: 700, marginBottom: '0.35rem' }}>
                        ✓ {s.competencyName}
                      </div>
                      <strong style={{ fontSize: '0.85rem', color: '#0f172a', display: 'block', marginBottom: '0.25rem' }}>
                        {s.evidenceSummary}
                      </strong>
                      {s.sourceRole && (
                        <p style={{ fontSize: '0.75rem', color: '#64748b', marginBottom: '0.5rem' }}>
                          Role: {s.sourceRole}
                        </p>
                      )}
                      <span style={{ fontSize: '0.7rem', padding: '0.15rem 0.4rem', borderRadius: '4px', backgroundColor: '#f1f5f9', color: '#475569' }}>
                        {s.category === 'hard_skill' ? 'Technical Competency' : 'Strategic / Soft Skill'}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Primary Recruiter Skepticism Box */}
                <div
                  style={{
                    border: '1px solid #cbd5e1',
                    borderRadius: '10px',
                    padding: '1.5rem',
                    backgroundColor: '#ffffff',
                    marginBottom: '1.5rem',
                  }}
                >
                  <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginBottom: '0.5rem' }}>
                    <span style={{ color: '#4f46e5', fontSize: '1.1rem' }}>?</span>
                    <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#4f46e5', letterSpacing: '0.04em' }}>
                      PRIMARY RECRUITER SKEPTICISM
                    </span>
                  </div>

                  <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#0f172a', marginBottom: '0.75rem' }}>
                    {liveDiagnostic.primaryRecruiterDoubt}
                  </h3>
                  <p style={{ fontSize: '0.85rem', color: '#475569', margin: 0, lineHeight: 1.45 }}>
                    This doubt will be strategically framed and resolved by your selected Positioning Archetype in Step 1.6.
                  </p>
                </div>

                {/* Critical Gaps If Any */}
                {liveDiagnostic.criticalGaps && liveDiagnostic.criticalGaps.length > 0 && (
                  <div
                    style={{
                      border: '1px solid #fed7aa',
                      borderRadius: '10px',
                      padding: '1.25rem',
                      backgroundColor: '#fff7ed',
                      marginBottom: '1.5rem',
                    }}
                  >
                    <strong style={{ fontSize: '0.85rem', color: '#9a3412', display: 'block', marginBottom: '0.5rem' }}>
                      Potential Competency Gaps Identified
                    </strong>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                      {liveDiagnostic.criticalGaps.map((gap, idx) => (
                        <div
                          key={idx}
                          style={{
                            fontSize: '0.8rem',
                            color: '#7c2d12',
                            padding: '0.4rem 0.6rem',
                            backgroundColor: '#ffedd5',
                            borderRadius: '6px',
                          }}
                        >
                          <strong>{gap.competencyName} ({gap.severity}):</strong> {gap.doubtDescription}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <footer
                  style={{
                    marginTop: '2rem',
                    borderTop: '1px solid #e2e8f0',
                    paddingTop: '1rem',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setCurrentStep('step1_verify')}
                  >
                    ◀ Back to factual review
                  </button>
                  <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                    <button
                      type="button"
                      className="btn btn-ghost"
                      onClick={() => {
                        setSkippedClarification(true);
                        setSelectedClarificationOpt('opt-skip');
                        setClarificationAnswer('');
                        setCurrentStep('step1_positioning');
                        handleRunArchetypesSynthesis([]);
                      }}
                    >
                      Continue with current facts (Skip interview)
                    </button>
                    <button
                      type="button"
                      className="btn btn-primary"
                      style={{ fontWeight: 600, padding: '0.625rem 1.25rem' }}
                      onClick={() => {
                        setSkippedClarification(false);
                        setCurrentStep('step1_clarify');
                      }}
                    >
                      Sharpen my profile ➔
                    </button>
                  </div>
                </footer>
              </>
            ) : (
              <div
                style={{
                  padding: '2.5rem 1.5rem',
                  textAlign: 'center',
                  backgroundColor: '#f8fafc',
                  borderRadius: '10px',
                  border: '1px solid #e2e8f0',
                  marginBottom: '1.5rem',
                }}
              >
                <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#0f172a', marginBottom: '0.5rem' }}>
                  Ready to Run Live Competency Diagnosis
                </h3>
                <p style={{ fontSize: '0.85rem', color: '#475569', maxWidth: '480px', margin: '0 auto 1.25rem' }}>
                  Analyze your career facts against {liveTargetRole || liveAnalysisResult?.targetRole || 'target role'} using Gemini Flash.
                </p>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => handleRunDiagnosis()}
                >
                  Run live competency diagnosis ➔
                </button>
              </div>
            )
          ) : (
            <>
              {/* 3 Foundation Cards */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem', marginBottom: '1.5rem' }}>
                {scenario.competencyDiagnosis.strengths.map((s, idx) => (
                  <div
                    key={idx}
                    style={{
                      border: '1px solid #e2e8f0',
                      borderRadius: '8px',
                      padding: '1.25rem',
                      backgroundColor: '#ffffff',
                    }}
                  >
                    <div style={{ color: '#16a34a', fontWeight: 700, marginBottom: '0.35rem' }}>
                      ✓ {s.title}
                    </div>
                    <strong style={{ fontSize: '0.85rem', color: '#0f172a', display: 'block', marginBottom: '0.25rem' }}>
                      {s.evidence}
                    </strong>
                    <p style={{ fontSize: '0.75rem', color: '#64748b', marginBottom: '0.75rem' }}>
                      {s.demandMatch}
                    </p>
                    <span style={{ fontSize: '0.7rem', padding: '0.15rem 0.4rem', borderRadius: '4px', backgroundColor: '#f1f5f9', color: '#475569' }}>
                      {s.tag}
                    </span>
                  </div>
                ))}
              </div>

              {/* Recruiter Skepticism Box */}
              <div
                style={{
                  border: '1px solid #cbd5e1',
                  borderRadius: '10px',
                  padding: '1.5rem',
                  backgroundColor: '#ffffff',
                  marginBottom: '1.5rem',
                }}
              >
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginBottom: '0.5rem' }}>
                  <span style={{ color: '#4f46e5', fontSize: '1.1rem' }}>?</span>
                  <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#4f46e5', letterSpacing: '0.04em' }}>
                    MAIN RECRUITER SKEPTICISM
                  </span>
                </div>

                <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#0f172a', marginBottom: '0.75rem' }}>
                  {scenario.competencyDiagnosis.skepticism.question}
                </h3>

                <div
                  style={{
                    backgroundColor: '#f8fafc',
                    border: '1px solid #e2e8f0',
                    borderRadius: '6px',
                    padding: '0.75rem 1rem',
                    marginBottom: '1.25rem',
                    fontSize: '0.85rem',
                    color: '#334155',
                  }}
                >
                  Sample CV: {scenario.competencyDiagnosis.skepticism.cvQuote}
                </div>

                {/* Google XYZ Breakdown */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem' }}>
                  <div style={{ border: '1px solid #e2e8f0', borderRadius: '6px', padding: '0.75rem', backgroundColor: '#ffffff' }}>
                    <span style={{ fontSize: '0.75rem', color: '#64748b', display: 'block' }}>X · Action / scope</span>
                    <strong style={{ fontSize: '0.85rem', color: '#0f172a', display: 'block', marginTop: '0.2rem' }}>
                      Reporting &amp; data checks
                    </strong>
                    <span style={{ fontSize: '0.7rem', color: '#16a34a' }}>Present in sample CV</span>
                  </div>

                  <div style={{ border: '1px solid #fca5a5', borderRadius: '6px', padding: '0.75rem', backgroundColor: '#fef2f2' }}>
                    <span style={{ fontSize: '0.75rem', color: '#b91c1c', display: 'block' }}>Y · Quantified metric</span>
                    <strong style={{ fontSize: '0.85rem', color: '#b91c1c', display: 'block', marginTop: '0.2rem' }}>
                      [Metric missing in source]
                    </strong>
                    <span style={{ fontSize: '0.7rem', color: '#991b1b' }}>Reporting time or impact not stated</span>
                  </div>

                  <div style={{ border: '1px solid #e2e8f0', borderRadius: '6px', padding: '0.75rem', backgroundColor: '#ffffff' }}>
                    <span style={{ fontSize: '0.75rem', color: '#64748b', display: 'block' }}>Z · Method / tool</span>
                    <strong style={{ fontSize: '0.85rem', color: '#0f172a', display: 'block', marginTop: '0.2rem' }}>
                      Excel
                    </strong>
                    <span style={{ fontSize: '0.7rem', color: '#16a34a' }}>Present in sample CV</span>
                  </div>
                </div>
              </div>

              <footer
                style={{
                  marginTop: '2rem',
                  borderTop: '1px solid #e2e8f0',
                  paddingTop: '1rem',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setCurrentStep('step1_verify')}
                >
                  ◀ Back to factual review
                </button>
                <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                  <button
                    type="button"
                    className="btn btn-ghost"
                    onClick={() => {
                      setSkippedClarification(true);
                      setSelectedClarificationOpt('opt-skip');
                      setClarificationAnswer('');
                      setCurrentStep('step1_positioning');
                    }}
                  >
                    Continue with current facts (Skip interview)
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary"
                    style={{ fontWeight: 600, padding: '0.625rem 1.25rem' }}
                    onClick={() => {
                      setSkippedClarification(false);
                      setCurrentStep('step1_clarify');
                    }}
                  >
                    Sharpen my profile ➔
                  </button>
                </div>
              </footer>
            </>
          )}
        </section>
      )}

      {/* =========================================================================
          STEP 1.5: Optional Clarification (Question 1 of at most 2)
          ========================================================================= */}
      {currentStep === 'step1_clarify' && (
        <section aria-label="Step 1.5 Optional Clarification">
          <header style={{ marginBottom: '1.75rem' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#4f46e5', letterSpacing: '0.05em' }}>
              STEP 1.6: CLARIFY KEY IMPACT · OPTIONAL
            </span>
            <h1 style={{ fontSize: '1.75rem', fontWeight: 700, color: '#0f172a', marginTop: '0.25rem' }}>
              Clarify Key Impact
            </h1>
            <p style={{ fontSize: '0.95rem', color: '#475569', marginTop: '0.25rem' }}>
              Optionally add context for high-impact achievements.
            </p>
          </header>

          {intakeMode === 'personal' ? (
            liveDiagnostic?.clarificationQuestions && liveDiagnostic.clarificationQuestions.length > 0 ? (
              <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.75rem', marginBottom: '1.5rem' }}>
                {/* Left Column: Adaptive Question */}
                <div
                  style={{
                    border: '1px solid #e2e8f0',
                    borderRadius: '10px',
                    padding: '1.5rem',
                    backgroundColor: '#ffffff',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                    <span style={{ fontSize: '0.75rem', padding: '0.2rem 0.5rem', borderRadius: '4px', backgroundColor: '#eef2ff', color: '#4338ca', fontWeight: 600 }}>
                      Question 1 of {liveDiagnostic.clarificationQuestions.length} · Adaptive Probe
                    </span>
                    <span style={{ fontSize: '0.75rem', color: '#64748b' }}>Only ask what’s missing</span>
                  </div>

                  <h2 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#0f172a', marginBottom: '0.5rem' }}>
                    {liveDiagnostic.clarificationQuestions[0].questionText}
                  </h2>
                  <p style={{ fontSize: '0.85rem', color: '#475569', marginBottom: '1.25rem', lineHeight: 1.45 }}>
                    Target bullet: {liveDiagnostic.clarificationQuestions[0].targetAccomplishment}
                  </p>

                  {/* Multiple Choice Options */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem', marginBottom: '1.25rem' }}>
                    {liveDiagnostic.clarificationQuestions[0].options.map((opt, idx) => {
                      const isSelected = clarificationAnswer === opt;
                      return (
                        <label
                          key={idx}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.75rem',
                            padding: '0.75rem 1rem',
                            borderRadius: '8px',
                            border: isSelected ? '2px solid #4f46e5' : '1px solid #e2e8f0',
                            backgroundColor: isSelected ? '#f5f3ff' : '#ffffff',
                            cursor: 'pointer',
                          }}
                        >
                          <input
                            type="radio"
                            name="live-clarification-choice"
                            checked={isSelected}
                            onChange={() => {
                              setClarificationAnswer(opt);
                              setSelectedClarificationOpt(`opt-live-${idx}`);
                            }}
                          />
                          <span style={{ fontSize: '0.9rem', color: '#0f172a', fontWeight: isSelected ? 600 : 400 }}>
                            {opt}
                          </span>
                        </label>
                      );
                    })}
                  </div>

                  {/* Factual Answer Box */}
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#0f172a', marginBottom: '0.35rem' }}>
                      Your factual answer / refinement:
                    </label>
                    <textarea
                      rows={3}
                      value={clarificationAnswer}
                      onChange={(e) => setClarificationAnswer(e.target.value)}
                      placeholder="Type or refine your factual answer..."
                      style={{
                        width: '100%',
                        padding: '0.625rem',
                        borderRadius: '6px',
                        border: '1px solid #cbd5e1',
                        fontSize: '0.85rem',
                        color: '#0f172a',
                      }}
                    />
                    <span style={{ fontSize: '0.72rem', color: '#64748b', display: 'block', marginTop: '0.35rem' }}>
                      ⓘ Saving records this as user-confirmed fact, framing your positioning without guessing.
                    </span>
                  </div>
                </div>

                {/* Right Column: Guidance */}
                <aside
                  style={{
                    backgroundColor: '#f8fafc',
                    border: '1px solid #e2e8f0',
                    borderRadius: '10px',
                    padding: '1.25rem',
                  }}
                >
                  <div style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>💬</div>
                  <h3 style={{ fontSize: '0.95rem', fontWeight: 600, color: '#0f172a', marginBottom: '0.35rem' }}>
                    Your facts, in your words
                  </h3>
                  <p style={{ fontSize: '0.82rem', color: '#475569', lineHeight: 1.45 }}>
                    Name what changed and how you know. Use numbers only if you can stand behind them—never guess to fill a gap.
                  </p>
                  <p style={{ fontSize: '0.78rem', color: '#64748b', marginTop: '0.5rem' }}>
                    No number? Describe the outcome, or skip. The missing metric stays flagged honestly.
                  </p>
                </aside>
              </div>
            ) : (
              <div
                style={{
                  padding: '2.5rem 1.5rem',
                  textAlign: 'center',
                  backgroundColor: '#f0fdf4',
                  borderRadius: '10px',
                  border: '1px solid #bbf7d0',
                  marginBottom: '1.5rem',
                }}
              >
                <span style={{ fontSize: '2rem' }}>🎉</span>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#166534', margin: '0.5rem 0' }}>
                  High Google XYZ Metric Sufficiency
                </h3>
                <p style={{ fontSize: '0.85rem', color: '#15803d', maxWidth: '500px', margin: '0 auto 1.25rem' }}>
                  Your career fact bank already contains sufficiently quantified accomplishments and clear methodology. No critical clarification probes are needed.
                </p>
              </div>
            )
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.75rem', marginBottom: '1.5rem' }}>
              {/* Left Column: Adaptive Question */}
              <div
                style={{
                  border: '1px solid #e2e8f0',
                  borderRadius: '10px',
                  padding: '1.5rem',
                  backgroundColor: '#ffffff',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                  <span style={{ fontSize: '0.75rem', padding: '0.2rem 0.5rem', borderRadius: '4px', backgroundColor: '#eef2ff', color: '#4338ca', fontWeight: 600 }}>
                    {scenario.clarification.questionNumber}
                  </span>
                  <span style={{ fontSize: '0.75rem', color: '#64748b' }}>Only ask what’s missing</span>
                </div>

                <h2 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#0f172a', marginBottom: '0.5rem' }}>
                  {scenario.clarification.questionText}
                </h2>
                <p style={{ fontSize: '0.85rem', color: '#475569', marginBottom: '1.25rem', lineHeight: 1.45 }}>
                  {scenario.clarification.context}
                </p>

                {/* Prepared Multiple Choice Options */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem', marginBottom: '1.25rem' }}>
                  {scenario.clarification.preparedOptions.map((opt) => {
                    const isSelected = selectedClarificationOpt === opt.id;
                    return (
                      <label
                        key={opt.id}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.75rem',
                          padding: '0.75rem 1rem',
                          borderRadius: '8px',
                          border: isSelected ? '2px solid #4f46e5' : '1px solid #e2e8f0',
                          backgroundColor: isSelected ? '#f5f3ff' : '#ffffff',
                          cursor: 'pointer',
                        }}
                      >
                        <input
                          type="radio"
                          name="clarification-choice"
                          checked={isSelected}
                          onChange={() => {
                            setSelectedClarificationOpt(opt.id);
                            setClarificationAnswer(opt.userAnswer);
                          }}
                        />
                        <span style={{ fontSize: '0.9rem', color: '#0f172a', fontWeight: isSelected ? 600 : 400 }}>
                          {opt.label}
                        </span>
                      </label>
                    );
                  })}
                </div>

                {/* Factual Answer Box (Editable within prepared choices) */}
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#0f172a', marginBottom: '0.35rem' }}>
                    Your factual answer:
                  </label>
                  <textarea
                    rows={3}
                    value={clarificationAnswer}
                    onChange={(e) => setClarificationAnswer(e.target.value)}
                    placeholder={
                      selectedClarificationOpt === 'opt-skip'
                        ? 'No answer added · missing metric preserved'
                        : 'Type your factual answer...'
                    }
                    disabled={selectedClarificationOpt === 'opt-skip'}
                    style={{
                      width: '100%',
                      padding: '0.625rem',
                      borderRadius: '6px',
                      border: '1px solid #cbd5e1',
                      fontSize: '0.85rem',
                      backgroundColor: selectedClarificationOpt === 'opt-skip' ? '#f1f5f9' : '#ffffff',
                      color: '#0f172a',
                    }}
                  />
                  <span style={{ fontSize: '0.72rem', color: '#64748b', display: 'block', marginTop: '0.35rem' }}>
                    {activeOptObj.preservesMissingMetric
                      ? 'ⓘ Skipping preserves missing metric without guessing.'
                      : 'ⓘ Saving records this as user-confirmed fact, not found in original documents.'}
                  </span>
                </div>
              </div>

              {/* Right Column: Guidance */}
              <aside
                style={{
                  backgroundColor: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  borderRadius: '10px',
                  padding: '1.25rem',
                }}
              >
                <div style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>💬</div>
                <h3 style={{ fontSize: '0.95rem', fontWeight: 600, color: '#0f172a', marginBottom: '0.35rem' }}>
                  Your facts, in your words
                </h3>
                <p style={{ fontSize: '0.82rem', color: '#475569', lineHeight: 1.45 }}>
                  Name what changed and how you know. Use numbers only if you can stand behind them—never guess to fill a gap.
                </p>
                <p style={{ fontSize: '0.78rem', color: '#64748b', marginTop: '0.5rem' }}>
                  No number? Describe the outcome, or skip. The missing metric stays flagged honestly.
                </p>
              </aside>
            </div>
          )}

          <footer
            style={{
              marginTop: '2rem',
              borderTop: '1px solid #e2e8f0',
              paddingTop: '1rem',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setCurrentStep('step1_diagnosis')}
            >
              ◀ Back to diagnosis
            </button>
            <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => {
                  setSelectedClarificationOpt('opt-skip');
                  setSkippedClarification(true);
                  setClarificationAnswer('');
                  setCurrentStep('step1_positioning');
                  if (intakeMode === 'personal') {
                    handleRunArchetypesSynthesis([]);
                  }
                }}
              >
                Skip to positioning
              </button>
              <button
                type="button"
                className="btn btn-primary"
                style={{ fontWeight: 600, padding: '0.625rem 1.25rem' }}
                onClick={() => {
                  if (intakeMode === 'personal') {
                    const hasAnswer = Boolean(clarificationAnswer && clarificationAnswer.trim());
                    setSkippedClarification(!hasAnswer);
                    const answers: ClarificationAnswer[] = hasAnswer && liveDiagnostic?.clarificationQuestions?.[0]
                      ? [{
                          questionId: liveDiagnostic.clarificationQuestions[0].id,
                          selectedOption: clarificationAnswer,
                          writeInText: clarificationAnswer,
                        }]
                      : [];
                    setLiveClarificationAnswers(answers);
                    setCurrentStep('step1_positioning');
                    handleRunArchetypesSynthesis(answers);
                  } else {
                    if (selectedClarificationOpt === 'opt-skip') {
                      setSkippedClarification(true);
                      setClarificationAnswer('');
                    } else {
                      setSkippedClarification(false);
                    }
                    setCurrentStep('step1_positioning');
                  }
                }}
              >
                Save answer &amp; continue ➔
              </button>
            </div>
          </footer>
        </section>
      )}

      {/* =========================================================================
          STEP 1.6: Strategic Positioning Selection
          ========================================================================= */}
      {currentStep === 'step1_positioning' && (
        <section aria-label="Step 1.6 Strategic Positioning Selection">
          <header style={{ marginBottom: '1.75rem' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#4f46e5', letterSpacing: '0.05em' }}>
              STEP 1.7: STRATEGIC POSITIONING
            </span>
            <h1 style={{ fontSize: '1.75rem', fontWeight: 700, color: '#0f172a', marginTop: '0.25rem' }}>
              Strategic Positioning
            </h1>
            <p style={{ fontSize: '0.95rem', color: '#475569', marginTop: '0.25rem' }}>
              Choose the positioning angle that frames your background.
            </p>
          </header>

          {intakeMode === 'personal' ? (
            isSynthesizingArchetypes ? (
              <div
                style={{
                  backgroundColor: '#ffffff',
                  border: '1px solid #c7d2fe',
                  borderRadius: '12px',
                  padding: '2.5rem 1.5rem',
                  textAlign: 'center',
                  marginBottom: '1.5rem',
                }}
              >
                <div
                  style={{
                    display: 'inline-block',
                    width: '32px',
                    height: '32px',
                    border: '3px solid #e0e7ff',
                    borderTopColor: '#4f46e5',
                    borderRadius: '50%',
                    animation: 'spin 0.8s linear infinite',
                    marginBottom: '1rem',
                  }}
                />
                <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#1e1b4b', marginBottom: '0.35rem' }}>
                  Synthesizing 3 Tailored Positioning Archetypes
                </h3>
                <p style={{ fontSize: '0.85rem', color: '#4338ca', maxWidth: '480px', margin: '0 auto 1.25rem', lineHeight: 1.5 }}>
                  Framing your verified accomplishments into Deep Domain Authority, Operational Excellence, and Strategic Translator angles.
                </p>
                <button
                  type="button"
                  className="btn btn-secondary"
                  style={{ fontSize: '0.8rem', color: '#64748b' }}
                  onClick={cancelArchetypesSynthesis}
                >
                  Cancel synthesis
                </button>
              </div>
            ) : archetypesError ? (
              <div
                style={{
                  backgroundColor: '#fef2f2',
                  border: '1px solid #fecaca',
                  borderRadius: '10px',
                  padding: '1.5rem',
                  marginBottom: '1.5rem',
                }}
              >
                <strong style={{ fontSize: '0.95rem', color: '#991b1b', display: 'block', marginBottom: '0.35rem' }}>
                  Archetype Synthesis Failed
                </strong>
                <p style={{ fontSize: '0.85rem', color: '#7f1d1d', marginBottom: '1rem' }}>
                  {archetypesError}
                </p>
                <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                  <button
                    type="button"
                    className="btn btn-primary"
                    style={{ fontSize: '0.85rem' }}
                    onClick={() => handleRunArchetypesSynthesis()}
                  >
                    Retry positioning synthesis
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    style={{ fontSize: '0.85rem' }}
                    onClick={() => setCurrentStep('step1_diagnosis')}
                  >
                    ◀ Back to diagnosis
                  </button>
                </div>
              </div>
            ) : liveArchetypes ? (
              <>
                {/* Context Banner */}
                <div
                  style={{
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px',
                    padding: '0.75rem 1.25rem',
                    backgroundColor: '#f8fafc',
                    marginBottom: '1.5rem',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '0.5rem',
                  }}
                >
                  <div>
                    <span style={{ fontSize: '0.72rem', color: '#64748b', fontWeight: 600, display: 'block' }}>
                      TARGET ROLE
                    </span>
                    <strong style={{ fontSize: '0.85rem', color: '#0f172a' }}>
                      {liveTargetRole || liveAnalysisResult?.targetRole || 'Target Professional'}
                    </strong>
                  </div>

                  <div>
                    <span style={{ fontSize: '0.72rem', color: '#64748b', fontWeight: 600, display: 'block' }}>
                      {(!skippedClarification && Boolean(clarificationAnswer))
                        ? 'USER-CONFIRMED ANSWER'
                        : 'CLARIFICATION STATUS'}
                    </span>
                    <strong
                      style={{
                        fontSize: '0.85rem',
                        color: (!skippedClarification && Boolean(clarificationAnswer)) ? '#15803d' : '#b91c1c',
                      }}
                    >
                      {(!skippedClarification && Boolean(clarificationAnswer))
                        ? clarificationAnswer
                        : 'Metric unconfirmed · [Missing in source]'}
                    </strong>
                  </div>
                </div>

                {/* 3 Archetype Cards */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.25rem', marginBottom: '1.5rem' }}>
                  {liveArchetypes.archetypes.map((arch) => {
                    const isSelected = selectedLiveArchetypeId === arch.id;
                    const badgeLabel = arch.id === 'specialist_a' ? 'DEEP DOMAIN AUTHORITY' : arch.id === 'specialist_b' ? 'OPERATIONAL EXCELLENCE' : 'STRATEGIC TRANSLATOR';
                    const iconEmoji = arch.id === 'specialist_a' ? '⚡' : arch.id === 'specialist_b' ? '📈' : '🧭';

                    return (
                      <div
                        key={arch.id}
                        style={{
                          border: isSelected ? '2px solid #4f46e5' : '1px solid #e2e8f0',
                          borderRadius: '10px',
                          padding: '1.5rem',
                          backgroundColor: '#ffffff',
                          boxShadow: isSelected ? '0 4px 12px rgba(79, 70, 229, 0.12)' : 'none',
                          display: 'flex',
                          flexDirection: 'column',
                          justifyContent: 'space-between',
                          cursor: 'pointer',
                          transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
                        }}
                        onClick={() => setSelectedLiveArchetypeId(arch.id)}
                      >
                        <div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                            <span style={{ fontSize: '0.75rem', fontWeight: 600, color: isSelected ? '#4f46e5' : '#64748b' }}>
                              {badgeLabel}
                            </span>
                            <input type="radio" checked={isSelected} readOnly />
                          </div>

                          <div style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>{iconEmoji}</div>

                          <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#0f172a', marginBottom: '0.35rem' }}>
                            {arch.title}
                          </h3>
                          <p style={{ fontSize: '0.82rem', color: '#475569', marginBottom: '1rem', lineHeight: 1.4 }}>
                            {arch.elevatorHook}
                          </p>

                          <div style={{ fontSize: '0.75rem', color: '#64748b', marginBottom: '0.75rem' }}>
                            <strong>STRATEGIC THESIS:</strong>
                            <p style={{ marginTop: '0.2rem', color: '#334155', lineHeight: 1.4 }}>
                              {arch.strategicThesis}
                            </p>
                          </div>

                          <div style={{ fontSize: '0.75rem', color: '#64748b', marginBottom: '0.5rem' }}>
                            <strong>TARGET RECRUITER FOCUS:</strong>
                            <p style={{ marginTop: '0.2rem', color: '#4338ca', fontWeight: 500 }}>
                              {arch.targetRecruiterFocus}
                            </p>
                          </div>
                        </div>

                        {arch.tradeOffs && (
                          <div
                            style={{
                              marginTop: '1rem',
                              padding: '0.5rem 0.75rem',
                              borderRadius: '6px',
                              backgroundColor: '#f1f5f9',
                              fontSize: '0.75rem',
                              color: '#475569',
                            }}
                          >
                            <strong>Trade-off:</strong> {arch.tradeOffs.cons?.[0] || 'Requires sharp alignment to target role.'}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Selected Summary Banner */}
                <div
                  style={{
                    padding: '0.85rem 1.25rem',
                    backgroundColor: '#eef2ff',
                    border: '1px solid #c7d2fe',
                    borderRadius: '8px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.75rem',
                    marginBottom: '1rem',
                  }}
                >
                  <span style={{ color: '#4f46e5', fontWeight: 700 }}>✓</span>
                  <span style={{ fontSize: '0.85rem', color: '#312e81' }}>
                    <strong>Selected Angle:</strong>{' '}
                    {liveArchetypes.archetypes.find((a) => a.id === selectedLiveArchetypeId)?.title || 'Specialist'}. Stage 1 ready to complete.
                  </span>
                </div>

                <footer
                  style={{
                    marginTop: '2rem',
                    borderTop: '1px solid #e2e8f0',
                    paddingTop: '1rem',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => {
                      if (skippedClarification) {
                        setCurrentStep('step1_diagnosis');
                      } else {
                        setCurrentStep('step1_clarify');
                      }
                    }}
                  >
                    ◀ Back to previous step
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary"
                    style={{ fontWeight: 600, padding: '0.625rem 1.25rem' }}
                    onClick={() => {
                      setCurrentStep('step1_summary');
                    }}
                  >
                    Use this positioning (Complete Stage 1) ➔
                  </button>
                </footer>
              </>
            ) : (
              <div
                style={{
                  padding: '2.5rem 1.5rem',
                  textAlign: 'center',
                  backgroundColor: '#f8fafc',
                  borderRadius: '10px',
                  border: '1px solid #e2e8f0',
                  marginBottom: '1.5rem',
                }}
              >
                <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#0f172a', marginBottom: '0.5rem' }}>
                  Positioning Archetypes Not Yet Synthesized
                </h3>
                <p style={{ fontSize: '0.85rem', color: '#475569', maxWidth: '480px', margin: '0 auto 1.25rem' }}>
                  Click below to synthesize 3 tailored positioning archetypes from your career facts.
                </p>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => handleRunArchetypesSynthesis()}
                >
                  Synthesize positioning archetypes ➔
                </button>
              </div>
            )
          ) : (
            <>
              {/* Context Banner */}
              <div
                style={{
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                  padding: '0.75rem 1.25rem',
                  backgroundColor: '#f8fafc',
                  marginBottom: '1.5rem',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '0.5rem',
                }}
              >
                <div>
                  <span style={{ fontSize: '0.72rem', color: '#64748b', fontWeight: 600, display: 'block' }}>
                    SAMPLE TARGET ROLES
                  </span>
                  <strong style={{ fontSize: '0.85rem', color: '#0f172a' }}>
                    Data Analyst · Marketing Specialist · Project Manager
                  </strong>
                </div>

                <div>
                  <span style={{ fontSize: '0.72rem', color: '#64748b', fontWeight: 600, display: 'block' }}>
                    {(!skippedClarification && Boolean(clarificationAnswer))
                      ? 'USER-CONFIRMED ANSWER'
                      : 'CLARIFICATION STATUS'}
                  </span>
                  <strong
                    style={{
                      fontSize: '0.85rem',
                      color: (!skippedClarification && Boolean(clarificationAnswer)) ? '#15803d' : '#b91c1c',
                    }}
                  >
                    {(!skippedClarification && Boolean(clarificationAnswer))
                      ? clarificationAnswer
                      : 'Metric unconfirmed · [Missing in source]'}
                  </strong>
                </div>
              </div>

              {/* 3 Archetype Cards matching wirecard */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.25rem', marginBottom: '1.5rem' }}>
                {scenario.positioningArchetypes.map((arch) => {
                  const isSelected = selectedArchetypeId === arch.id;
                  return (
                    <div
                      key={arch.id}
                      style={{
                        border: isSelected ? '2px solid #4f46e5' : '1px solid #e2e8f0',
                        borderRadius: '10px',
                        padding: '1.5rem',
                        backgroundColor: isSelected ? '#ffffff' : '#ffffff',
                        boxShadow: isSelected ? '0 4px 12px rgba(79, 70, 229, 0.12)' : 'none',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        cursor: 'pointer',
                      }}
                      onClick={() => setSelectedArchetypeId(arch.id)}
                    >
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                          <span style={{ fontSize: '0.75rem', fontWeight: 600, color: isSelected ? '#4f46e5' : '#64748b' }}>
                            {arch.badge}
                          </span>
                          <input type="radio" checked={isSelected} readOnly />
                        </div>

                        <div style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>{arch.icon}</div>

                        <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#0f172a', marginBottom: '0.35rem' }}>
                          {arch.title}
                        </h3>
                        <p style={{ fontSize: '0.82rem', color: '#475569', marginBottom: '1rem', lineHeight: 1.4 }}>
                          {arch.subtitle}
                        </p>

                        <div style={{ fontSize: '0.75rem', color: '#64748b', marginBottom: '0.5rem' }}>
                          <strong>EVIDENCE BEHIND THIS LENS:</strong>
                          <p style={{ marginTop: '0.2rem', color: '#334155' }}>
                            {arch.id === 'arch-a'
                              ? (!skippedClarification && Boolean(clarificationAnswer))
                                ? `CV: reports + record checks. User-confirmed: ${clarificationAnswer}.`
                                : 'CV: reports + record checks. Metric unconfirmed (missing in source).'
                              : arch.evidence}
                          </p>
                        </div>
                      </div>

                      <div
                        style={{
                          marginTop: '1rem',
                          padding: '0.5rem 0.75rem',
                          borderRadius: '6px',
                          backgroundColor: '#f1f5f9',
                          fontSize: '0.75rem',
                          color: '#475569',
                        }}
                      >
                        {arch.tradeOff}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Selected Summary Banner */}
              <div
                style={{
                  padding: '0.85rem 1.25rem',
                  backgroundColor: '#eef2ff',
                  border: '1px solid #c7d2fe',
                  borderRadius: '8px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                  marginBottom: '1rem',
                }}
              >
                <span style={{ color: '#4f46e5', fontWeight: 700 }}>✓</span>
                <span style={{ fontSize: '0.85rem', color: '#312e81' }}>
                  <strong>Selected:</strong>{' '}
                  {scenario.positioningArchetypes.find((a) => a.id === selectedArchetypeId)?.badge} —{' '}
                  {scenario.positioningArchetypes.find((a) => a.id === selectedArchetypeId)?.title}. Stage 1 complete.
                </span>
              </div>

              <footer
                style={{
                  marginTop: '2rem',
                  borderTop: '1px solid #e2e8f0',
                  paddingTop: '1rem',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => {
                    if (skippedClarification) {
                      setCurrentStep('step1_diagnosis');
                    } else {
                      setCurrentStep('step1_clarify');
                    }
                  }}
                >
                  ◀ Back to previous step
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  style={{ fontWeight: 600, padding: '0.625rem 1.25rem' }}
                  onClick={() => {
                    setCurrentStep('step1_summary');
                  }}
                >
                  Use this positioning (Complete Stage 1) ➔
                </button>
              </footer>
            </>
          )}
        </section>
      )}

      {/* =========================================================================
          STAGE 1 COMPLETE: Locked Baseline Summary & Increment Gate
          ========================================================================= */}
      {currentStep === 'step1_summary' && (
        <section aria-label="Stage 1 Completion Summary">
          <header style={{ marginBottom: '1.75rem' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#16a34a', letterSpacing: '0.05em' }}>
              ✓ STAGE 1 COMPLETE · {intakeMode === 'personal' ? 'YOUR PROFILE' : scenario.candidateName.toUpperCase()}
            </span>
            <h1 style={{ fontSize: '1.75rem', fontWeight: 700, color: '#0f172a', marginTop: '0.25rem' }}>
              Stage 1 Complete
            </h1>
            <p style={{ fontSize: '0.95rem', color: '#475569', marginTop: '0.25rem' }}>
              Review your verified baseline before generating your profile blueprint.
            </p>
          </header>

          {/* Locked Baseline Summary Grid */}
          {intakeMode === 'personal' ? (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(2, 1fr)',
                gap: '1.25rem',
                marginBottom: '1.5rem',
              }}
            >
              {/* Card 1: Target Roles & Grounding */}
              <div
                style={{
                  border: '1px solid #e2e8f0',
                  borderRadius: '10px',
                  padding: '1.25rem',
                  backgroundColor: '#ffffff',
                }}
              >
                <h3 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#0f172a', marginBottom: '0.75rem' }}>
                  🎯 Target Role &amp; Fact Bank
                </h3>
                <p style={{ fontSize: '0.85rem', color: '#334155', marginBottom: '0.5rem' }}>
                  <strong>Target Role:</strong> {liveTargetRole || liveAnalysisResult?.targetRole || 'Data & Analytics Specialist'}
                </p>
                <div style={{ fontSize: '0.8rem', color: '#64748b', lineHeight: 1.5 }}>
                  Verified Positions: {liveFactBank?.positions.length || 0} · Accomplishments: {liveFactBank?.positions.reduce((acc, p) => acc + p.bullets.length, 0) || 0} · Skills: {liveFactBank?.skills.length || 0}
                </div>
                <div
                  style={{
                    marginTop: '1rem',
                    padding: '0.5rem 0.75rem',
                    backgroundColor: '#f8fafc',
                    borderRadius: '6px',
                    fontSize: '0.75rem',
                    color: '#64748b',
                  }}
                >
                  Intake source: {intakeSource === 'both' ? 'CV + LinkedIn (Both)' : intakeSource === 'cv' ? 'Resume text only' : 'LinkedIn text only'} · Candidate: Your Profile
                </div>
              </div>

              {/* Card 2: Strategic Positioning & Metric Status */}
              <div
                style={{
                  border: '1px solid #e2e8f0',
                  borderRadius: '10px',
                  padding: '1.25rem',
                  backgroundColor: '#ffffff',
                }}
              >
                <h3 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#0f172a', marginBottom: '0.75rem' }}>
                  🧭 Positioning Lens &amp; Evidence
                </h3>
                <div style={{ marginBottom: '0.75rem' }}>
                  <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#4f46e5' }}>
                    {selectedLiveArchetypeId === 'specialist_a' ? 'DEEP DOMAIN AUTHORITY' : selectedLiveArchetypeId === 'specialist_b' ? 'OPERATIONAL EXCELLENCE' : 'STRATEGIC TRANSLATOR'}
                  </span>
                  <strong style={{ display: 'block', fontSize: '0.95rem', color: '#0f172a' }}>
                    {liveArchetypes?.archetypes.find((a) => a.id === selectedLiveArchetypeId)?.title || 'Specialist'}
                  </strong>
                  <p style={{ fontSize: '0.82rem', color: '#475569', marginTop: '0.25rem', lineHeight: 1.4 }}>
                    {liveArchetypes?.archetypes.find((a) => a.id === selectedLiveArchetypeId)?.elevatorHook || ''}
                  </p>
                </div>

                <div
                  style={{
                    padding: '0.625rem 0.75rem',
                    borderRadius: '6px',
                    backgroundColor: (!skippedClarification && Boolean(clarificationAnswer)) ? '#f0fdf4' : '#fef2f2',
                    border: (!skippedClarification && Boolean(clarificationAnswer)) ? '1px solid #bbf7d0' : '1px solid #fecaca',
                    fontSize: '0.78rem',
                    color: (!skippedClarification && Boolean(clarificationAnswer)) ? '#166534' : '#991b1b',
                  }}
                >
                  <strong>Clarification Evidence:</strong>{' '}
                  {(!skippedClarification && Boolean(clarificationAnswer))
                    ? `Confirmed: "${clarificationAnswer}"`
                    : 'Metric unconfirmed · [Missing in source] preserved honestly'}
                </div>
              </div>
            </div>
          ) : (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(2, 1fr)',
                gap: '1.25rem',
                marginBottom: '1.5rem',
              }}
            >
              {/* Card 1: Target Roles & Grounding */}
              <div
                style={{
                  border: '1px solid #e2e8f0',
                  borderRadius: '10px',
                  padding: '1.25rem',
                  backgroundColor: '#ffffff',
                }}
              >
                <h3 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#0f172a', marginBottom: '0.75rem' }}>
                  🎯 Selected Target Roles
                </h3>
                <ul style={{ fontSize: '0.85rem', color: '#334155', paddingLeft: '1.25rem', lineHeight: 1.6, margin: 0 }}>
                  <li><strong>Primary:</strong> Data Analyst (62% shared skills, 5 top matches)</li>
                  <li><strong>Secondary:</strong> Marketing Specialist (48% shared skills)</li>
                  <li><strong>Tertiary:</strong> Project Manager (35% shared skills)</li>
                </ul>
                <div
                  style={{
                    marginTop: '1rem',
                    padding: '0.5rem 0.75rem',
                    backgroundColor: '#f8fafc',
                    borderRadius: '6px',
                    fontSize: '0.75rem',
                    color: '#64748b',
                  }}
                >
                  Intake source: {intakeSource === 'both' ? 'CV + LinkedIn (Both)' : intakeSource === 'cv' ? 'Resume text only' : 'LinkedIn text only'} · 7 facts extracted from source
                </div>
              </div>

              {/* Card 2: Strategic Positioning & Metric Status */}
              <div
                style={{
                  border: '1px solid #e2e8f0',
                  borderRadius: '10px',
                  padding: '1.25rem',
                  backgroundColor: '#ffffff',
                }}
              >
                <h3 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#0f172a', marginBottom: '0.75rem' }}>
                  🧭 Positioning Lens &amp; Evidence
                </h3>
                <div style={{ marginBottom: '0.75rem' }}>
                  <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#4f46e5' }}>
                    {scenario.positioningArchetypes.find((a) => a.id === selectedArchetypeId)?.badge}
                  </span>
                  <strong style={{ display: 'block', fontSize: '0.95rem', color: '#0f172a' }}>
                    {scenario.positioningArchetypes.find((a) => a.id === selectedArchetypeId)?.title}
                  </strong>
                  <p style={{ fontSize: '0.82rem', color: '#475569', marginTop: '0.25rem', lineHeight: 1.4 }}>
                    {scenario.positioningArchetypes.find((a) => a.id === selectedArchetypeId)?.subtitle}
                  </p>
                </div>

                <div
                  style={{
                    padding: '0.625rem 0.75rem',
                    borderRadius: '6px',
                    backgroundColor: (!skippedClarification && Boolean(clarificationAnswer)) ? '#f0fdf4' : '#fef2f2',
                    border: (!skippedClarification && Boolean(clarificationAnswer)) ? '1px solid #bbf7d0' : '1px solid #fecaca',
                    fontSize: '0.78rem',
                    color: (!skippedClarification && Boolean(clarificationAnswer)) ? '#166534' : '#991b1b',
                  }}
                >
                  <strong>Clarification Evidence:</strong>{' '}
                  {(!skippedClarification && Boolean(clarificationAnswer))
                    ? `Confirmed: "${clarificationAnswer}"`
                    : 'Metric unconfirmed · [Missing in source] preserved honestly'}
                </div>
              </div>
            </div>
          )}

          {/* Increment Notice Card */}
          <div
            style={{
              border: '1px solid #c7d2fe',
              backgroundColor: '#eef2ff',
              borderRadius: '10px',
              padding: '1.25rem 1.5rem',
              marginBottom: '2rem',
              display: 'flex',
              alignItems: 'flex-start',
              gap: '1rem',
            }}
          >
            <div style={{ fontSize: '1.5rem', lineHeight: 1 }}>🚀</div>
            <div>
              <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#1e1b4b', marginBottom: '0.25rem' }}>
                Stage 2 (Recruiter SEO Blueprint) opens next
              </h4>
              <p style={{ fontSize: '0.85rem', color: '#312e81', lineHeight: 1.5, margin: 0 }}>
                In Stage 2, this locked positioning lens will guide the recruiter title lineage and keyword architecture. (Headline generation with 2–3 options and section rewrites follow in Stage 3). Live AI processing remains subject to separate review and approval.
              </p>
            </div>
          </div>

          {/* Action Footer */}
          <footer
            style={{
              borderTop: '1px solid #e2e8f0',
              paddingTop: '1.25rem',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '0.75rem',
            }}
          >
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setCurrentStep('step1_positioning')}
            >
              ◀ Review positioning (Step 1.6)
            </button>
            <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={onRestartDemo}
              >
                Restart demo (Back to Step 1.1)
              </button>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={onExitDemo}
              >
                Exit demo
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() =>
                  onProceedToStage2?.({
                    archetypeId: intakeMode === 'personal' ? selectedLiveArchetypeId : selectedArchetypeId,
                    clarificationId: intakeMode === 'personal' ? (liveClarificationAnswers[0]?.questionId || 'opt-live') : selectedClarificationOpt,
                    clarificationAnswer: clarificationAnswer,
                  })
                }
              >
                Plan your positioning (Stage 2) ▶
              </button>
            </div>
          </footer>
        </section>
      )}
    </div>
  );
};

export default Stage1Flow;

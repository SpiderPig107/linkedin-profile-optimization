import { useState } from 'react';
import DemoBanner from './components/DemoBanner';
import LandingGateModal from './components/LandingGateModal';
import SecurityPrivacyPage from './components/SecurityPrivacyPage';
import Stage1Flow from './components/Stage1Flow';
import Stage2Flow from './components/Stage2Flow';
import { Stage3Flow } from './components/Stage3Flow';
import { Stage4Flow } from './components/Stage4Flow';
import { generateAlexStage4Payload, generateAlexUnapprovedStage4Payload } from './fixtures/alexRiveraScenario';
import type { Stage4Payload, Stage3StepKey } from './types/profileProduction';
import type { KeywordFitItem } from './types/seoBlueprint';
import './styles/tokens.css';
import './styles/components.css';

export default function App(): JSX.Element {
  const searchParams = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
  const urlView = searchParams?.get('view');
  const initialView =
    urlView === 'stage4'
      ? 'stage4'
      : urlView === 'stage3'
      ? 'stage3'
      : urlView === 'stage2'
      ? 'stage2'
      : urlView === 'stage1'
      ? 'stage1'
      : urlView === 'security'
      ? 'security'
      : 'welcome';
  const initialModalOpen = initialView === 'welcome';

  // Environment-gated development fixture access (Correction #3):
  // URL parameter alone is not an environment restriction. Preapproved fixtures are strictly unavailable in production.
  const isDev = import.meta.env.DEV;
  const isDevFixture = Boolean(isDev && (searchParams?.get('dev') === 'fixture' || searchParams?.get('fixture') === 'approved'));

  // Views: 'welcome' (modal open) | 'security' | 'stage1' | 'stage2' | 'stage3' | 'stage4'
  const [activeView, setActiveView] = useState<'welcome' | 'security' | 'stage1' | 'stage2' | 'stage3' | 'stage4'>(initialView);
  const [isDemoMode, setIsDemoMode] = useState<boolean>(true);
  const [welcomeModalOpen, setWelcomeModalOpen] = useState<boolean>(initialModalOpen);
  const [demoSessionKey, setDemoSessionKey] = useState<number>(0);
  const [intakeMode, setIntakeMode] = useState<'sample' | 'personal'>('sample');

  // Milestone 2: Transient BYOK state in volatile React state
  const [byokApiKey, setByokApiKey] = useState<string | null>(null);
  const [byokDiscoveredModels, setByokDiscoveredModels] = useState<import('./services/geminiClient').DiscoveredModel[]>([]);
  const [stage4Payload, setStage4Payload] = useState<Stage4Payload | null>(() => {
    if (initialView === 'stage4') {
      return isDevFixture ? generateAlexStage4Payload() : generateAlexUnapprovedStage4Payload();
    }
    return null;
  });
  const [stage3TargetStep, setStage3TargetStep] = useState<Stage3StepKey | undefined>(undefined);

  // Stage 1 -> Stage 2 State Transfer (ADR-34)
  const [selectedArchetypeId, setSelectedArchetypeId] = useState<string>('arch-a');
  const [clarificationAnswerId, setClarificationAnswerId] = useState<string>('opt-confirmed');
  const [clarificationUserAnswer, setClarificationUserAnswer] = useState<string | undefined>(
    'Weekly report preparation went from 2 hours to 45 minutes after I standardized the Excel template.'
  );

  // Stage 2 -> Stage 3 State Transfer (ADR-35 & ADR-37)
  const [sampleScenarioId, setSampleScenarioId] = useState<'maya' | 'alex'>('alex');
  const [stage2AnchorTitle, setStage2AnchorTitle] = useState<string>('Senior Data Analyst');
  const [stage2KeywordItems, setStage2KeywordItems] = useState<KeywordFitItem[]>([]);
  const [stage2PinnedSkills, setStage2PinnedSkills] = useState<KeywordFitItem[]>([]);
  const [isBlueprintApproved, setIsBlueprintApproved] = useState<boolean>(false);

  // Handler: Start Demo from Card 1 (Alex Rivera as sole public demo per ADR-37)
  const handleStartDemo = (_scenarioId: 'maya' | 'alex' = 'alex') => {
    setIsDemoMode(true);
    setIntakeMode('sample');
    setSampleScenarioId('alex');
    setWelcomeModalOpen(false);
    setIsBlueprintApproved(false);
    setStage2AnchorTitle('Senior Data Analyst');
    setActiveView('stage1');
  };


  // Handler: Restart Demo (resets demo to Step 1.1)
  const handleRestartDemo = () => {
    // Incrementing demoSessionKey unmounts and resets Stage state to Step 1.1
    setDemoSessionKey((prev) => prev + 1);
    setIsDemoMode(true);
    setIntakeMode('sample');
    setByokApiKey(null);
    setByokDiscoveredModels([]);
    setIsBlueprintApproved(false);
    setStage4Payload(null);
    setStage3TargetStep(undefined);
    setActiveView('stage1');
  };

  // Handler: Exit Demo (clears demo state and returns to Welcome screen)
  const handleExitDemo = () => {
    setIsDemoMode(false);
    setIntakeMode('sample');
    setByokApiKey(null);
    setByokDiscoveredModels([]);
    setIsBlueprintApproved(false);
    setStage4Payload(null);
    setStage3TargetStep(undefined);
    setActiveView('welcome');
    setWelcomeModalOpen(true);
  };

  // Handler: Switch to BYOK (clears sample data, opens welcome with BYOK tab)
  const handleSwitchToByok = () => {
    setIsDemoMode(false);
    setIntakeMode('sample');
    setByokApiKey(null);
    setByokDiscoveredModels([]);
    setIsBlueprintApproved(false);
    setStage4Payload(null);
    setStage3TargetStep(undefined);
    setActiveView('welcome');
    setWelcomeModalOpen(true);
  };

  // Handler: Open Security & Privacy supporting page
  const handleOpenSecurityPage = () => {
    setWelcomeModalOpen(false);
    setActiveView('security');
  };

  // Handler: Back from Security page
  const handleBackFromSecurity = () => {
    setActiveView('welcome');
    setWelcomeModalOpen(true);
  };

  // Handler: Disconnect & Clear Session from Security page
  const handleClearSession = () => {
    setIsDemoMode(false);
    setIntakeMode('sample');
    setByokApiKey(null);
    setByokDiscoveredModels([]);
    setIsBlueprintApproved(false);
    setStage4Payload(null);
    setStage3TargetStep(undefined);
    setActiveView('welcome');
    setWelcomeModalOpen(true);
  };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)' }}>
      {/* Persistent Demo Indicator Banner (Rule 5 & ADR-28) */}
      {isDemoMode && (activeView === 'stage1' || activeView === 'stage2' || activeView === 'stage3' || activeView === 'stage4') && (
        <DemoBanner
          onRestartDemo={handleRestartDemo}
          onExitDemo={handleExitDemo}
          onSwitchToByok={handleSwitchToByok}
          isPersonalMode={intakeMode === 'personal'}
        />
      )}

      {/* Main Container */}
      <main style={{ padding: '1.5rem', maxWidth: '1120px', margin: '0 auto' }}>
        {/* Welcome Modal (Stage 0.0) */}
        <LandingGateModal
          isOpen={welcomeModalOpen}
          onClose={() => setWelcomeModalOpen(false)}
          onStartDemo={handleStartDemo}
          onOpenSecurityPage={handleOpenSecurityPage}
          onProceedToPersonalAnalysis={(key, models) => {
            setByokApiKey(key);
            setByokDiscoveredModels(models);
            setIsDemoMode(false);
            setIntakeMode('personal');
            setWelcomeModalOpen(false);
            setActiveView('stage1');
          }}
        />

        {/* Security & Privacy Supporting Screen (Stage 0.0-Sec) */}
        {activeView === 'security' && (
          <SecurityPrivacyPage
            onBack={handleBackFromSecurity}
            onClearSession={handleClearSession}
          />
        )}

        {/* Stage 1 Workflow (Screens 1.1 – 1.7) */}
        {activeView === 'stage1' && (
          <Stage1Flow
            key={demoSessionKey}
            scenarioId={sampleScenarioId}
            byokApiKey={byokApiKey}
            discoveredModels={byokDiscoveredModels}
            onRestartDemo={handleRestartDemo}
            onExitDemo={handleExitDemo}
            onSwitchToByok={handleSwitchToByok}
            onIntakeModeChange={setIntakeMode}
            onProceedToStage2={(params) => {
              setSelectedArchetypeId(params.archetypeId);
              setClarificationAnswerId(params.clarificationId);
              setClarificationUserAnswer(params.clarificationAnswer);
              setActiveView('stage2');
            }}
          />
        )}

        {/* Stage 2 Workflow (Screens 2.1 – 2.4) */}
        {activeView === 'stage2' && (
          <Stage2Flow
            scenarioId={sampleScenarioId}
            selectedArchetypeId={selectedArchetypeId}
            clarificationAnswerId={clarificationAnswerId}
            clarificationUserAnswer={clarificationUserAnswer}
            isPersonalMode={intakeMode === 'personal'}
            onBackToStage1={() => setActiveView('stage1')}
            onRestartDemo={handleRestartDemo}
            onExitDemo={handleExitDemo}
            onBlueprintApprovedChange={setIsBlueprintApproved}
            onProceedToStage3={(data) => {
              setStage2AnchorTitle(data.targetTitle);
              setStage2KeywordItems(data.keywordItems);
              setStage2PinnedSkills(data.pinnedSkills);
              setIsBlueprintApproved(data.isBlueprintApproved);
              setActiveView('stage3');
            }}
          />
        )}

        {/* Stage 3 Workflow (Screens 3.1 – 3.7) - Kept mounted to preserve custom drafts and approvals across edits */}
        <div style={{ display: activeView === 'stage3' ? 'block' : 'none' }}>
          {(activeView === 'stage3' || activeView === 'stage4') && (
            <Stage3Flow
              scenarioId={sampleScenarioId}
              anchorTitle={stage2AnchorTitle}
              keywordItems={stage2KeywordItems}
              pinnedSkills={stage2PinnedSkills}
              isBlueprintApproved={isBlueprintApproved}
              clarificationAnswerId={clarificationAnswerId}
              clarificationUserAnswer={clarificationUserAnswer}
              isPersonalMode={intakeMode === 'personal'}
              initialStep={stage3TargetStep}
              onBackToBlueprint={() => setActiveView('stage2')}
              onRestartDemo={handleRestartDemo}
              onExitDemo={handleExitDemo}
              onProceedToStage4={(payload) => {
                setStage4Payload(payload);
                setActiveView('stage4');
              }}
            />
          )}
        </div>

        {/* Stage 4 Workflow (Screen 4.1 / Screen 22: Profile Review & Copy) */}
        {activeView === 'stage4' && (
          <Stage4Flow
            payload={stage4Payload || (isDevFixture ? generateAlexStage4Payload() : generateAlexUnapprovedStage4Payload())}
            isDevFixture={isDevFixture}
            onBackToStage3={(targetStep) => {
              setStage3TargetStep(targetStep);
              setActiveView('stage3');
            }}
            onBackToBlueprint={() => setActiveView('stage2')}
            onRestartDemo={handleRestartDemo}
            onExitDemo={handleExitDemo}
          />
        )}

        {/* Empty state when modal is closed without starting */}
        {activeView === 'welcome' && !welcomeModalOpen && (
          <div style={{ textAlign: 'center', padding: '4rem 1rem' }}>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '0.75rem' }}>
              LinkedIn Profile Optimizer
            </h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
              Choose a mode to begin exploring.
            </p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setWelcomeModalOpen(true)}
            >
              Open Welcome Screen
            </button>
          </div>
        )}
      </main>
    </div>
  );
}

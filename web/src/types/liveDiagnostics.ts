// Type definitions for Stage 1 Live Diagnostics, Clarification & Strategic Positioning (ADR-47)

export interface LiveStrengthItem {
  competencyName: string;
  category: 'hard_skill' | 'soft_skill';
  evidenceSummary: string;
  sourceRole?: string;
}

export interface LiveGapItem {
  competencyName: string;
  category: 'hard_skill' | 'soft_skill';
  doubtDescription: string;
  severity: 'critical' | 'moderate' | 'minor';
}

export interface LiveClarificationQuestion {
  id: string;
  targetAccomplishment: string;
  questionText: string;
  options: string[];
  missingAspect: 'metric' | 'tool' | 'scope';
}

export interface LiveDiagnosticResult {
  matchedStrengths: LiveStrengthItem[];
  criticalGaps: LiveGapItem[];
  primaryRecruiterDoubt: string;
  xyzSufficiencyScore: number; // 0 to 100
  isXyzSufficient: boolean; // true if core bullets have complete Action + Context + Tool + Metric
  clarificationQuestions: LiveClarificationQuestion[];
  diagnosedAt: string;
}

export interface LivePositioningArchetype {
  id: 'specialist_a' | 'specialist_b' | 'balanced_hybrid';
  title: string;
  elevatorHook: string;
  strategicThesis: string;
  targetRecruiterFocus: string;
  tradeOffs: {
    pros: string[];
    cons: string[];
  };
}

export interface LiveArchetypesResult {
  archetypes: LivePositioningArchetype[];
  synthesizedAt: string;
}

export interface ClarificationAnswer {
  questionId: string;
  selectedOption?: string;
  writeInText?: string;
}

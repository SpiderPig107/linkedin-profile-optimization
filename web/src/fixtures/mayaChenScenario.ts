// Ground-Truth Prepared Sample Fixture: Maya Chen (Data Analyst / Coordinator Baseline)
// Exactly matches Figma Wirecards for Stage 0, Stage 1, Stage 2, and Stage 3

import type { TargetTitleOption, KeywordFitItem } from '../types/seoBlueprint';
import type {
  RoleExperienceDraft,
  SkillCategoryGroup,
  AboutAngleOption,
  AboutLengthBracket,
  AboutSectionDraft,
  HeadlineOptionDraft,
} from '../types/profileProduction';

export interface CompetencyRow {
  competency: string;
  dataAnalyst: string;
  marketingSpecialist: string;
  projectManager: string;
  sharedDemand: string;
}

export interface MayaChenScenario {
  candidateName: string;
  targetRoles: Array<{
    id: string;
    title: string;
    jdText: string;
    sourceUrl?: string;
    summary: string;
    needsJd?: boolean;
  }>;
  commonCompetencies: CompetencyRow[];
  idealArchetype: {
    title: string;
    description: string;
    note: string;
  };
  marketKeywords: string[];
  sourcePassagesSummary: string;
  backgroundSources: {
    cvText: string;
    linkedInText: string;
    roleTitle: string;
    company: string;
    tenure: string;
    skills: string[];
  };
  factualVerification: {
    employer: string;
    dates: string;
    sourcesNote: string;
    unverifiedBullet: {
      text: string;
      source: string;
      missingTag: string;
      note: string;
    };
  };
  competencyDiagnosis: {
    headline: string;
    subtitle: string;
    strengths: Array<{
      title: string;
      evidence: string;
      demandMatch: string;
      tag: string;
    }>;
    skepticism: {
      question: string;
      cvQuote: string;
      xAction: string;
      yMetric: string;
      zTool: string;
    };
  };
  clarification: {
    questionNumber: string;
    questionText: string;
    context: string;
    preparedOptions: Array<{
      id: string;
      label: string;
      userAnswer: string;
      preservesMissingMetric: boolean;
    }>;
  };
  positioningArchetypes: Array<{
    id: string;
    badge: string;
    icon: string;
    title: string;
    subtitle: string;
    evidence: string;
    tradeOff: string;
  }>;
  stage2?: {
    targetTitles: TargetTitleOption[];
    keywordFitItems: KeywordFitItem[];
    singleRoleNotice: string;
  };
}

export const mayaChenScenario: MayaChenScenario = {
  candidateName: 'Maya Chen',
  targetRoles: [
    {
      id: 'role-1',
      title: 'Data Analyst',
      jdText: 'Responsible for maintaining weekly Excel operational reports, validating customer record integrity, and performing weekly data quality checks.',
      sourceUrl: 'https://example.com/jobs/data-analyst (Reference only)',
      summary: 'Excel reports & data checks',
      needsJd: false,
    },
    {
      id: 'role-2',
      title: 'Marketing Specialist',
      jdText: 'Lead campaign planning, Excel tracking schedules, audience segmentation analysis, and cross-team performance reviews.',
      sourceUrl: 'https://example.com/jobs/marketing-specialist (Reference only)',
      summary: 'Campaign planning, Excel tracking & segmentation',
      needsJd: false,
    },
    {
      id: 'role-3',
      title: 'Project Manager',
      jdText: 'Manage delivery planning, task tracking schedules, cross-functional risk logs, and weekly status reporting across teams.',
      sourceUrl: 'https://example.com/jobs/project-manager (Reference only)',
      summary: 'Delivery planning, task tracking & risk logs',
      needsJd: false,
    },
  ],
  commonCompetencies: [
    {
      competency: 'Hard / quantitative skills',
      dataAnalyst: 'Excel reports, Data validation',
      marketingSpecialist: 'Excel tracking, Audience segmentation',
      projectManager: 'Task tracking, Status reporting',
      sharedDemand: 'Reliable tracking & reporting',
    },
    {
      competency: 'Domain methodologies',
      dataAnalyst: 'Clean customer data, Document processes',
      marketingSpecialist: 'Plan campaigns, Review performance',
      projectManager: 'Delivery planning, Manage dependencies',
      sharedDemand: 'Structured planning & review',
    },
    {
      competency: 'Leadership / stakeholder impact',
      dataAnalyst: 'Clarify needs, Explain findings',
      marketingSpecialist: 'Coordinate creative and sales teams',
      projectManager: 'Align stakeholders, Communicate risks',
      sharedDemand: 'Cross-functional communication',
    },
  ],
  idealArchetype: {
    title: 'A data-aware coordinator',
    description:
      'Turns messy information into clear updates and coordinated action. Tracks outcomes, follows structured processes and keeps teams aligned.',
    note: 'Analysis, campaigns or delivery: the emphasis changes by role. This describes demand, not you.',
  },
  marketKeywords: [
    'Excel',
    'Reporting',
    'Data quality',
    'Data analysis',
    'Campaign planning',
    'Campaign tracking',
    'Audience segmentation',
    'Project planning',
    'Task tracking',
    'Risk logs',
    'Stakeholder communication',
    'Cross-functional coordination',
  ],
  sourcePassagesSummary:
    'Data Analyst: Excel reports & data checks · Marketing: campaigns & segmentation · Project: task tracking & risk logs',
  backgroundSources: {
    roleTitle: 'Customer Operations Coordinator',
    company: 'Northline Services',
    tenure: '2021–present',
    skills: [
      'Excel reporting',
      'Customer-record checks',
      'Campaign schedules',
      'Task tracking',
      'Weekly team updates',
    ],
    cvText: `Maya Chen
Customer Operations Coordinator — Northline Services (2021 - Present)
- Maintain Excel reports and validate customer records.
- Coordinate campaign schedules and track operational task fulfillment.
- Prepare weekly status updates for sales and support leads.`,
    linkedInText: `Maya Chen | Customer Operations Coordinator at Northline Services
Tenure: 2021 - Present
Skills: Excel reporting, Customer-record checks, Task tracking, Cross-functional communication.`,
  },
  factualVerification: {
    employer: 'Northline Services',
    dates: '2021–present',
    sourcesNote: 'Both sample sources agree. Open to correct.',
    unverifiedBullet: {
      text: '“Maintain Excel reports and validate customer records.”',
      source: 'Source: sample CV',
      missingTag: '[Metric missing in source]',
      note: 'Reporting time or impact isn’t documented.',
    },
  },
  competencyDiagnosis: {
    headline: 'You have the foundation. Show the impact.',
    subtitle:
      'Your source-backed experience fits the coordinator archetype; measurable outcomes are the main gap.',
    strengths: [
      {
        title: 'Reliable reporting',
        evidence: 'Excel reports & customer-record checks',
        demandMatch: 'Matches data quality and tracking demand',
        tag: 'Sample CV',
      },
      {
        title: 'Coordinated delivery',
        evidence: 'Email schedules & project task tracking',
        demandMatch: 'Matches structured planning demand',
        tag: 'Sample CV + LinkedIn',
      },
      {
        title: 'Cross-team communication',
        evidence: 'Weekly updates to sales and support',
        demandMatch: 'Matches stakeholder communication demand',
        tag: 'Sample LinkedIn',
      },
    ],
    skepticism: {
      question: '“Did the reporting work make a measurable difference?”',
      cvQuote: '“Maintain Excel reports and validate customer records.”',
      xAction: 'Reporting & data checks (Present in sample CV)',
      yMetric: '[Metric missing in source] (Reporting time or impact not stated)',
      zTool: 'Excel (Present in sample CV)',
    },
  },
  clarification: {
    questionNumber: 'Question 1 · at most 2',
    questionText: 'Can you confirm a before-and-after result for the Excel reporting work?',
    context:
      'Sample CV describes the work and the tool, but doesn’t document time saved or another measurable outcome.',
    preparedOptions: [
      {
        id: 'opt-confirmed',
        label: 'Yes—I can confirm a result',
        userAnswer:
          'Weekly report preparation went from 2 hours to 45 minutes after I standardized the Excel template.',
        preservesMissingMetric: false,
      },
      {
        id: 'opt-qualitative',
        label: 'I can describe the change, but not quantify it',
        userAnswer:
          'Standardized the Excel reporting workflow to eliminate duplicate customer entries across regional teams.',
        preservesMissingMetric: true,
      },
      {
        id: 'opt-skip',
        label: 'I don’t know / skip',
        userAnswer: '',
        preservesMissingMetric: true,
      },
    ],
  },
  positioningArchetypes: [
    {
      id: 'arch-a',
      badge: 'Specialist Focus A',
      icon: '📊',
      title: 'Reporting & data quality',
      subtitle: 'Lead with Excel reporting and reliable customer data. Target: Data Analyst.',
      evidence:
        'CV: reports + record checks. User-confirmed: weekly prep from 2 hours to 45 minutes.',
      tradeOff: 'SQL and statistical modelling are not supported.',
    },
    {
      id: 'arch-b',
      badge: 'Specialist Focus B',
      icon: '📢',
      title: 'Campaign operations',
      subtitle: 'Lead with campaign schedules and tracking. Target: Marketing Specialist.',
      evidence:
        'CV: email campaign coordination. LinkedIn: tracking reports and cross-team updates.',
      tradeOff: 'Revenue impact and audience segmentation experience are not documented.',
    },
    {
      id: 'arch-hybrid',
      badge: 'Balanced Hybrid / Translator',
      icon: '🔗',
      title: 'From data to team action',
      subtitle:
        'Bridge reporting depth with commercial and operational delivery across all three roles.',
      evidence:
        'CV + LinkedIn: Excel, campaigns, task tracking and sales/support updates.',
      tradeOff: 'A broader story may be less focused for specialist vacancies.',
    },
  ],
  stage2: {
    targetTitles: [
      {
        id: 'title-data-analyst',
        title: 'Data Analyst',
        tag: 'Exact title · Target job 1',
        subtitle: 'Keeps your reporting and data-quality story focused.',
        fromStage1: 'Excel reports · Data validation · Clean customer data',
        sourceRationale:
          'Matches the exact job title from Target Job 1 (Data Analyst JD). Focuses candidate positioning on reporting and data validation depth.',
      },
      {
        id: 'title-marketing-specialist',
        title: 'Marketing Specialist',
        tag: 'Exact title · Target job 2',
        subtitle: 'Shifts the emphasis toward campaign operations.',
        fromStage1: 'Excel tracking · Plan campaigns · Audience segmentation',
        sourceRationale:
          'Matches the exact job title from Target Job 2 (Marketing Specialist JD). Directs recruiter search focus toward campaign scheduling and cross-team delivery.',
      },
      {
        id: 'title-hybrid',
        title: 'Data Analyst / Marketing Specialist',
        tag: 'Combined from both target jobs',
        subtitle: 'Synthesized hybrid · A broader target, not a verbatim JD title.',
        fromStage1: 'Combines the two exact titles; adds no seniority or new role.',
        sourceRationale:
          'Combines both target job titles without introducing unverified seniority (e.g. Lead, Senior, Manager). Useful for hybrid roles spanning operations and analytics.',
        isHybrid: true,
      },
    ],
    keywordFitItems: [
      {
        id: 'kw-excel',
        keyword: 'Excel',
        category: 'direct_proof',
        provenance: 'Source-backed',
        sourceEvidence: 'CV · Maintain Excel reports',
        employerAssociation: 'Northline Services',
        roleAssociation: 'Customer Operations Coordinator',
        isIncluded: true,
        priority: 'lead',
        isPinned: true,
      },
      {
        id: 'kw-reporting',
        keyword: 'Reporting',
        category: 'direct_proof',
        provenance: 'Source-backed',
        sourceEvidence: 'CV · Maintain reports',
        employerAssociation: 'Northline Services',
        roleAssociation: 'Customer Operations Coordinator',
        isIncluded: true,
        priority: 'lead',
        isPinned: true,
      },
      {
        id: 'kw-campaign-tracking',
        keyword: 'Campaign tracking',
        category: 'direct_proof',
        provenance: 'Source-backed',
        sourceEvidence: 'CV + LinkedIn · Campaign schedules & tracking reports',
        employerAssociation: 'Northline Services',
        roleAssociation: 'Customer Operations Coordinator',
        isIncluded: true,
        priority: 'support',
        isPinned: false,
      },
      {
        id: 'kw-task-tracking',
        keyword: 'Task tracking',
        category: 'direct_proof',
        provenance: 'Source-backed',
        sourceEvidence: 'CV + LinkedIn · Project task tracking',
        employerAssociation: 'Northline Services',
        roleAssociation: 'Customer Operations Coordinator',
        isIncluded: true,
        priority: 'support',
        isPinned: true,
      },
      {
        id: 'kw-cross-functional',
        keyword: 'Cross-functional coordination',
        category: 'direct_proof',
        provenance: 'Source-backed',
        sourceEvidence: 'LinkedIn · Updates to sales and support',
        employerAssociation: 'Northline Services',
        roleAssociation: 'Customer Operations Coordinator',
        isIncluded: true,
        priority: 'support',
        isPinned: false,
      },
      {
        id: 'kw-data-quality',
        keyword: 'Data quality',
        category: 'transferable',
        provenance: 'Source-backed (Aligned)',
        sourceEvidence: 'Validate customer records',
        alignedFrom: 'CV: “validate customer records” → Data quality · record checks',
        employerAssociation: 'Northline Services',
        roleAssociation: 'Customer Operations Coordinator',
        isIncluded: true,
        priority: 'lead',
        isPinned: true,
      },
      {
        id: 'kw-stakeholder-comm',
        keyword: 'Stakeholder communication',
        category: 'transferable',
        provenance: 'Source-backed (Aligned)',
        sourceEvidence: 'Weekly updates to sales and support',
        alignedFrom: 'LinkedIn: weekly updates to sales and support → Stakeholder communication',
        employerAssociation: 'Northline Services',
        roleAssociation: 'Customer Operations Coordinator',
        isIncluded: true,
        priority: 'support',
        isPinned: true,
      },
      {
        id: 'kw-audience-seg',
        keyword: 'Audience segmentation',
        category: 'needs_confirmation',
        provenance: 'Excluded because it is unsupported',
        sourceEvidence: 'Grouping an audience by shared traits to tailor campaigns. Campaign schedules alone don’t show this.',
        promptQuestion: 'Target role mentions Audience segmentation. Have you worked with this?',
        promptExplanation: 'Grouping an audience by shared traits to tailor campaigns. Campaign schedules alone don’t show this.',
        targetRoleHint: 'Marketing Specialist · View JD passage ↗',
        isIncluded: false,
        priority: 'support',
        isPinned: false,
      },
      {
        id: 'kw-data-analysis',
        keyword: 'Data analysis',
        category: 'needs_confirmation',
        provenance: 'Excluded because it is unsupported',
        sourceEvidence: 'Record checks are not data analysis.',
        promptQuestion: 'Target role mentions Data analysis. Have you worked with this?',
        promptExplanation: 'Deriving strategic hypotheses or statistical insights from raw datasets. Weekly record checks alone don’t show this.',
        targetRoleHint: 'Data Analyst · View JD passage ↗',
        isIncluded: false,
        priority: 'support',
        isPinned: false,
      },
      {
        id: 'kw-campaign-planning',
        keyword: 'Campaign planning',
        category: 'needs_confirmation',
        provenance: 'Excluded because it is unsupported',
        sourceEvidence: 'Scheduling is not planning ownership.',
        promptQuestion: 'Target role mentions Campaign planning. Have you worked with this?',
        promptExplanation: 'Setting end-to-end campaign objectives and creative milestones. Operational email schedule coordination alone doesn’t show planning ownership.',
        targetRoleHint: 'Marketing Specialist · View JD passage ↗',
        isIncluded: false,
        priority: 'support',
        isPinned: false,
      },
      {
        id: 'kw-project-planning',
        keyword: 'Project planning',
        category: 'needs_confirmation',
        provenance: 'Excluded because it is unsupported',
        sourceEvidence: 'Task tracking is not delivery planning.',
        promptQuestion: 'Target role mentions Project planning. Have you worked with this?',
        promptExplanation: 'Defining critical paths, scope constraints, and milestone timelines. Fulfilling task logs alone does not establish project planning.',
        targetRoleHint: 'Project Manager · View JD passage ↗',
        isIncluded: false,
        priority: 'support',
        isPinned: false,
      },
      {
        id: 'kw-risk-logs',
        keyword: 'Risk logs',
        category: 'needs_confirmation',
        provenance: 'Excluded because it is unsupported',
        sourceEvidence: 'Maintaining risk logs is not documented.',
        promptQuestion: 'Target role mentions Risk logs. Have you worked with this?',
        promptExplanation: 'Maintaining formal RAID logs, mitigation strategies, and risk escalation paths.',
        targetRoleHint: 'Project Manager · View JD passage ↗',
        isIncluded: false,
        priority: 'support',
        isPinned: false,
      },
    ],
    singleRoleNotice: 'This sample contains one role. Supported keywords are allocated to Northline Services.',
  },
};

// =============================================================================
// STAGE 3 PROFILE PRODUCTION GENERATORS & METADATA (ADR-35)
// =============================================================================

export const stage3StaticMeta = {
  educationEmptyNotice: 'No education or certifications in this sample background.',
  projectsEmptyNotice: 'No standalone projects in this sample background.',
  aboutAngles: [
    {
      key: 'operational_depth' as const,
      label: 'Operational Depth & Data Clarity',
      description: 'Focuses on structured template consistency, data validation depth, and reliable reporting pipelines.',
    },
    {
      key: 'cross_functional' as const,
      label: 'Cross-Functional Collaboration',
      description: 'Focuses on cross-team coordination, campaign schedules, and proactive stakeholder communication.',
    },
    {
      key: 'hybrid_bridge' as const,
      label: 'Hybrid Operations & Analytics',
      description: 'Bridges daily customer operations with reporting automation, record checks, and delivery tracking.',
    },
    {
      key: 'custom_thesis' as const,
      label: 'Custom Angle / Thesis',
      description: 'Supply your own professional narrative focus while strictly preserving source-backed evidence.',
    },
  ],
  aboutLengthBrackets: [
    {
      key: 'concise' as const,
      label: 'Concise',
      charRange: '1,100–1,400 chars',
      minChars: 1100,
      maxChars: 1400,
    },
    {
      key: 'balanced' as const,
      label: 'Balanced (Standard)',
      charRange: '1,500–1,800 chars',
      minChars: 1500,
      maxChars: 1800,
    },
    {
      key: 'deep' as const,
      label: 'Deep / Detailed',
      charRange: '1,900–2,200 chars',
      minChars: 1900,
      maxChars: 2200,
    },
  ],
};

/**
 * Generate blueprint-responsive Experience draft for Northline Services (Step 3.1)
 */
export function generateStage3Experience(options: {
  clarificationAnswerId?: string;
  clarificationUserAnswer?: string;
  keywordItems: KeywordFitItem[];
}): RoleExperienceDraft {
  const { clarificationAnswerId, keywordItems } = options;

  // Filter only keywords that are included AND explicitly associated with Northline Services
  const northlineSupported = keywordItems.filter(
    (k) => k.isIncluded && k.employerAssociation === 'Northline Services'
  );

  // Atomic skill tags: strictly up to 5 terms (prioritizing pinned and lead skills)
  const prioritizedSkills = [...northlineSupported].sort((a, b) => {
    if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
    if (a.priority !== b.priority) return a.priority === 'lead' ? -1 : 1;
    return 0;
  });
  const atomicSkillTags = prioritizedSkills.slice(0, 5).map((k) => k.keyword);

  // Bullet 1: Reporting & Record Validation (Clarification conditioned)
  let bullet1Text =
    'Maintained weekly Excel reports and validated customer records across regional sales and support teams.';
  if (clarificationAnswerId === 'opt-confirmed') {
    bullet1Text =
      'Maintained weekly Excel reports and validated customer records, reducing weekly report preparation from 2 hours to 45 minutes after standardizing the template.';
  } else if (clarificationAnswerId === 'opt-qualitative') {
    bullet1Text =
      'Maintained weekly Excel reports and validated customer records, standardizing the spreadsheet reporting workflow to eliminate duplicate entries across regional teams.';
  }

  const bullets = [
    {
      id: 'bullet-reporting',
      originalEvidence: 'CV: “Maintain Excel reports and validate customer records.”',
      draftText: bullet1Text,
      allocatedKeywords: northlineSupported
        .filter((k) => ['Excel', 'Reporting', 'Data quality'].includes(k.keyword))
        .map((k) => k.keyword),
      isEdited: false,
    },
    {
      id: 'bullet-campaigns',
      originalEvidence: 'CV: “Coordinate campaign schedules and track operational task fulfillment.”',
      draftText:
        'Coordinated operational campaign schedules and tracked project task fulfillment, ensuring alignment across delivery milestones.',
      allocatedKeywords: northlineSupported
        .filter((k) => ['Task tracking', 'Campaign tracking'].includes(k.keyword))
        .map((k) => k.keyword),
      isEdited: false,
    },
    {
      id: 'bullet-stakeholders',
      originalEvidence: 'LinkedIn: “weekly updates to sales and support leads.”',
      draftText:
        'Delivered weekly status updates and record check summaries to sales and support leadership to maintain cross-team visibility.',
      allocatedKeywords: northlineSupported
        .filter((k) => ['Stakeholder communication', 'Cross-functional coordination'].includes(k.keyword))
        .map((k) => k.keyword),
      isEdited: false,
    },
  ];

  return {
    roleId: 'role-northline',
    company: 'Northline Services',
    title: 'Customer Operations Coordinator',
    tenure: '2021–Present',
    bullets,
    atomicSkillTags,
    isApproved: false,
  };
}

/**
 * Generate genuine categorized Skills Bank (Step 3.4)
 */
export function generateStage3SkillsBank(
  pinnedSkills: KeywordFitItem[],
  keywordItems: KeywordFitItem[]
): SkillCategoryGroup[] {
  const pinnedIds = new Set(pinnedSkills.map((p) => p.id));

  const allSkills = [
    // Category 1: Industry Knowledge
    {
      id: 'sk-cust-ops',
      name: 'Customer Operations',
      category: 'industry_knowledge' as const,
      source: 'CV · Northline coordinator role',
      isPinned: pinnedIds.has('kw-task-tracking'),
      isIncluded: true,
    },
    {
      id: 'sk-campaign-sched',
      name: 'Campaign Scheduling',
      category: 'industry_knowledge' as const,
      source: 'CV · Campaign schedules',
      isPinned: pinnedIds.has('kw-campaign-tracking'),
      isIncluded: true,
    },
    {
      id: 'sk-record-checks',
      name: 'Customer Record Checks',
      category: 'industry_knowledge' as const,
      source: 'CV · Validate customer records',
      isPinned: pinnedIds.has('kw-data-quality'),
      isIncluded: true,
    },
    {
      id: 'sk-task-tracking',
      name: 'Task Tracking',
      category: 'industry_knowledge' as const,
      source: 'CV + LinkedIn · Task fulfillment',
      isPinned: pinnedIds.has('kw-task-tracking'),
      isIncluded: true,
    },
    {
      id: 'sk-op-reporting',
      name: 'Operational Reporting',
      category: 'industry_knowledge' as const,
      source: 'CV · Maintain Excel reports',
      isPinned: pinnedIds.has('kw-reporting'),
      isIncluded: true,
    },

    // Category 2: Tools & Technologies
    {
      id: 'sk-excel',
      name: 'Excel',
      category: 'tools_technologies' as const,
      source: 'CV · Maintain Excel reports',
      isPinned: pinnedIds.has('kw-excel'),
      isIncluded: true,
    },
    {
      id: 'sk-template-std',
      name: 'Spreadsheet Template Standardization',
      category: 'tools_technologies' as const,
      source: 'CV + Stage 1 Clarification · Reporting templates',
      isPinned: false,
      isIncluded: true,
    },
    {
      id: 'sk-crm-validation',
      name: 'CRM Data Validation',
      category: 'tools_technologies' as const,
      source: 'CV · Validate customer records',
      isPinned: false,
      isIncluded: true,
    },

    // Category 3: Interpersonal Skills
    {
      id: 'sk-stakeholder-comm',
      name: 'Stakeholder Communication',
      category: 'interpersonal' as const,
      source: 'LinkedIn · Weekly updates to sales and support',
      isPinned: pinnedIds.has('kw-stakeholder-comm'),
      isIncluded: true,
    },
    {
      id: 'sk-cross-func',
      name: 'Cross-Functional Coordination',
      category: 'interpersonal' as const,
      source: 'LinkedIn · Cross-team status alignment',
      isPinned: pinnedIds.has('kw-cross-functional'),
      isIncluded: true,
    },
    {
      id: 'sk-status-reporting',
      name: 'Status Reporting',
      category: 'interpersonal' as const,
      source: 'CV · Weekly team status updates',
      isPinned: false,
      isIncluded: true,
    },
  ];

  // If Audience Segmentation was confirmed via prepared confirmation or unassociated, include it traceably
  const audSeg = keywordItems.find((k) => k.id === 'kw-audience-seg' && k.isIncluded);
  if (audSeg) {
    allSkills.push({
      id: 'sk-audience-seg',
      name: 'Audience Segmentation',
      category: 'industry_knowledge',
      source: audSeg.employerAssociation
        ? 'User-confirmed · Prepared Northline confirmation'
        : 'User-confirmed · Candidate self-report (No employer association)',
      isPinned: false,
      isIncluded: true,
    });
  }

  return [
    {
      id: 'cat-industry',
      label: 'Industry Knowledge',
      skills: allSkills.filter((s) => s.category === 'industry_knowledge'),
    },
    {
      id: 'cat-tools',
      label: 'Tools & Technologies',
      skills: allSkills.filter((s) => s.category === 'tools_technologies'),
    },
    {
      id: 'cat-interpersonal',
      label: 'Interpersonal Skills',
      skills: allSkills.filter((s) => s.category === 'interpersonal'),
    },
  ];
}

/**
 * Generate grounded About section draft matching angle, bracket, and active clarification outcome (Step 3.5)
 */
export function generateStage3AboutDraft(options: {
  angle: AboutAngleOption['key'];
  customThesis?: string;
  lengthBracket: AboutLengthBracket['key'];
  anchorTitle: string;
  clarificationAnswerId?: string;
}): AboutSectionDraft {
  const { angle, customThesis, lengthBracket, anchorTitle, clarificationAnswerId } = options;

  let hook = '';
  let narrative = '';
  let impactSentence = '';
  let closing = '';

  // 1. Hook (~270-300 characters, desktop fold)
  if (angle === 'operational_depth') {
    hook = `Operations and reporting specialist focused on turning fragmented customer data into structured, decision-ready intelligence. Experienced in building standardized Excel reporting templates, verifying multi-source records, and delivering consistent updates across cross-functional teams.`;
  } else if (angle === 'cross_functional') {
    hook = `Customer operations coordinator specializing in bridging cross-team delivery through structured reporting and disciplined communication. Proven record coordinating operational campaign schedules, validating customer records, and aligning sales and support stakeholders on weekly progress.`;
  } else if (angle === 'custom_thesis' && customThesis?.trim()) {
    hook = `${customThesis.trim()} Rooted in verified operational reporting, multi-source customer record validation, and cross-team delivery coordination.`;
  } else {
    // Hybrid bridge
    hook = `Data-aware operations coordinator dedicated to combining daily delivery tracking with rigorous reporting and record checks. Experienced in standardizing spreadsheet templates, validating customer records, and translating operational tasks into clear weekly visibility.`;
  }

  // 2. Body narrative connecting Northline Services
  narrative = ` Throughout my tenure at Northline Services, I have maintained core reporting workflows that sales and support teams depend on to make decisions. My approach centers on precision and consistency: auditing customer records to prevent downstream errors and structuring task schedules so delivery milestones are met without friction.`;

  // 3. Clarification impact carryover
  if (clarificationAnswerId === 'opt-confirmed') {
    impactSentence = ` When reporting turnaround was identified as a bottleneck, I audited our tracking processes and standardized the Excel reporting template, cutting preparation time from 2 hours to 45 minutes while improving data accuracy.`;
  } else if (clarificationAnswerId === 'opt-qualitative') {
    impactSentence = ` When regional data discrepancies created friction, I standardized our reporting workflow to eliminate duplicate customer entries across regional teams, ensuring leadership received consistent metrics.`;
  } else {
    impactSentence = ` My reporting workflows provided predictable visibility into operational task tracking and customer record health across all regional departments.`;
  }

  // 4. Closing sentence targeting the exact approved target title
  closing = ` Currently targeting opportunities as a ${anchorTitle} where disciplined data validation, structured coordination, and clear communication solve operational bottlenecks.`;

  let fullText = `${hook}\n\n${narrative}${impactSentence}\n\n${closing}`;

  // Length Bracket adjustment without fake padding or silent sentence truncation
  if (lengthBracket === 'deep') {
    const deepContext = `\n\nCore competencies grounded in verified experience:\n• Reporting & Analytics: Standardized Excel templates, regional reporting pipelines, and structured summaries.\n• Data Quality: Multi-source customer record checks, duplicate detection, and verification discipline.\n• Delivery Coordination: Operational campaign tracking, cross-functional status alignment, and stakeholder visibility.`;
    fullText = `${hook}\n\n${narrative}${impactSentence}${deepContext}\n\n${closing}`;
  } else if (lengthBracket === 'concise') {
    // Concise: tightly edited hook and core narrative
    fullText = `${hook}\n\n${narrative.trim()} ${impactSentence.trim()}\n\n${closing}`;
  }

  return {
    angle,
    customThesis,
    lengthBracket,
    draftText: fullText,
    charCount: fullText.length,
    isEdited: false,
    isApproved: false,
  };
}

/**
 * Generate Headline options strictly starting with the exact approved anchor title (Step 3.6)
 */
export function generateStage3Headlines(anchorTitle: string): HeadlineOptionDraft[] {
  const options: HeadlineOptionDraft[] = [
    {
      id: 'hl-1',
      anchorTitle,
      supportingWording: 'Reporting & Data Quality | Excel Workflow Optimization, Record Validation & Team Delivery',
      headlineText: `${anchorTitle} | Reporting & Data Quality | Excel Workflow Optimization, Record Validation & Team Delivery`,
      charCount: `${anchorTitle} | Reporting & Data Quality | Excel Workflow Optimization, Record Validation & Team Delivery`.length,
    },
    {
      id: 'hl-2',
      anchorTitle,
      supportingWording: 'Operational Reporting & Cross-Team Delivery | Data Verification & Stakeholder Updates',
      headlineText: `${anchorTitle} | Operational Reporting & Cross-Team Delivery | Data Verification & Stakeholder Updates`,
      charCount: `${anchorTitle} | Operational Reporting & Cross-Team Delivery | Data Verification & Stakeholder Updates`.length,
    },
    {
      id: 'hl-3',
      anchorTitle,
      supportingWording: 'Data Quality & Task Fulfillment | Reporting Standardization & Cross-Functional Alignment',
      headlineText: `${anchorTitle} | Data Quality & Task Fulfillment | Reporting Standardization & Cross-Functional Alignment`,
      charCount: `${anchorTitle} | Data Quality & Task Fulfillment | Reporting Standardization & Cross-Functional Alignment`.length,
    },
  ];

  return options;
}


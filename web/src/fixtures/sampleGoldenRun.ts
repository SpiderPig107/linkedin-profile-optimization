// Offline Golden Dataset Fixtures for LinkedIn Profile Optimizer MVP
// Contains certified benchmark ground-truth for DS-01 (Salute EMEA BDM) and DS-07 (Google LCS Consultant)
// Enables 100% offline, zero-token ($0.00 cost) interactive exploration matching intent/PROCESS_FLOW.md

export interface MarketIntelligenceData {
  targetRoles: string[];
  commonCompetencies: {
    hardSkills: string[];
    domainMethodologies: string[];
    executiveImpact: string[];
  };
  idealArchetype: string;
  marketDemandKeywords: string[];
}

export interface ParsedFact {
  category: string;
  item: string;
  verifiedSource: string;
  status: 'verified' | 'unverified_metric';
}

export interface ClarificationQuestion {
  id: string;
  role: string;
  question: string;
  options: string[];
}

export interface StrategicArchetype {
  id: string;
  title: string;
  badge: string;
  description: string;
  recommendedFor: string;
}

export interface TitleOption {
  id: string;
  title: string;
  lineage: string;
}

export interface KeywordVerificationItem {
  id: string;
  keyword: string;
  type: 'satisfied' | 'transferable' | 'stretch';
  evidenceOrNote: string;
  userDecision?: boolean;
}

export interface RoleBullet {
  id: string;
  text: string;
  isHonestOmission?: boolean;
  honestOmissionReason?: string;
  skills: string[];
}

export interface GoldenExperienceRole {
  id: string;
  roleTitle: string;
  companyName: string;
  tenure: string;
  location: string;
  isZeroBlueprint?: boolean;
  bullets: RoleBullet[];
  roleSkills: string[];
}

export interface CredentialItem {
  id: string;
  title: string;
  institution: string;
  year: string;
  details: string;
  skills: string[];
}

export interface ProjectItem {
  id: string;
  title: string;
  context: string;
  architecture: string;
  impact: string;
  skills: string[];
}

export interface HeadlineVariation {
  id: string;
  text: string;
  focus: string;
}

export interface FeaturedItem {
  id: string;
  title: string;
  type: 'deck_carousel' | 'article' | 'framework';
  description: string;
  ctaText: string;
}

export interface GoldenScenario {
  id: string;
  scenarioName: string;
  candidateName: string;
  targetRoleSummary: string;
  targetJdRaw: string;
  candidateCvRaw: string;
  marketIntel: MarketIntelligenceData;
  parsedFacts: ParsedFact[];
  xyzSufficiencyStatus: 'sufficient' | 'deficient';
  xyzScoreExplanation: string;
  clarificationQuestions: ClarificationQuestion[];
  archetypes: StrategicArchetype[];
  selectedArchetypeId: string;
  titleOptions: TitleOption[];
  selectedTitleId: string;
  keywords: KeywordVerificationItem[];
  experienceRoles: GoldenExperienceRole[];
  credentials: CredentialItem[];
  projects: ProjectItem[];
  skillsBank: {
    top5Pinned: string[];
    industryKnowledge: string[];
    toolsAndTech: string[];
    leadership: string[];
  };
  aboutDrafts: {
    angle: string;
    length: string;
    text: string;
  }[];
  headlines: HeadlineVariation[];
  featuredCards: FeaturedItem[];
}

export const SALUTE_BDM_SCENARIO: GoldenScenario = {
  id: 'salute-bdm',
  scenarioName: 'Salute EMEA Business Development Manager (Energy & Sustainability)',
  candidateName: 'Jane Smith',
  targetRoleSummary: 'Business Development Manager: Energy Management & Sustainability (EMEA Data Centers)',
  targetJdRaw: `Salute: Business Development Manager: Energy Management & Sustainability (Amsterdam, €100k - €120k + Commission)
Lead market-facing commercial origination for mission-critical digital infrastructure across EMEA.
Key Responsibilities:
- Originate enterprise multi-million euro B2B service contracts with hyperscalers, colocation providers, and enterprise operators.
- Develop Consultative GTM strategy bridging power optimization, cooling architectures, Scope 1-3 decarbonization, and BESS (Battery Energy Storage Systems).
- Lead executive C-suite stakeholder discussions (CTO/COO) on total cost of ownership (TCO) and regulatory compliance (EU Corporate Sustainability Due Diligence Directive, Energy Efficiency Directive).
- Collaborate with engineering and operations to size facility management and energy audit service agreements.`,
  candidateCvRaw: `Jane Smith
Amsterdam, Netherlands | linkedin.com/in/janesmith-ops

Professional Summary:
Commercial operations and energy strategy leader with 6+ years driving B2B market origination, capital allocation, and operational efficiency across European infrastructure and logistics networks.

Experience:
Senior Strategy Associate — Apex Logistics (2022 - Present) | Amsterdam, Netherlands
- Spearheaded commercial restructuring across 4 regional infrastructure hubs, increasing 30-day contractor retention by 18% using Tableau dashboards and SQL analytics.
- Negotiated multi-year operational framework agreements representing €4.2M in annual capital allocation, cutting contract cycle time by 22%.
- Orchestrated cross-border stakeholder alignments across C-level operations and engineering leads.

Operations & Energy Analyst — Metro Mobility (2020 - 2022) | Rotterdam, Netherlands
- Modeled fleet power consumption and charging demand across urban depot networks using Python and Excel, cutting peak charging costs by 14%.
- Conducted techno-economic feasibility studies for 2MW solar and battery energy storage (BESS) installation.

Junior Business Analyst — Delta Logistics (2018 - 2020) | Utrecht, Netherlands
- Automated dispatch data workflows using Excel VBA, improving report turnaround by 25%.`,
  marketIntel: {
    targetRoles: [
      'Business Development Manager: Energy Management & Sustainability',
      'Commercial Origination Lead (Mission-Critical Infrastructure)',
    ],
    commonCompetencies: {
      hardSkills: [
        'Techno-Economic Modeling',
        'BESS (Battery Energy Storage Systems)',
        'Scope 1-3 Carbon Accounting',
        'Financial Cash Flow Modeling',
        'TCO Optimization',
      ],
      domainMethodologies: [
        'EU Energy Efficiency Directive (EED)',
        'Hyperscale Facility Audits',
        'Consultative Enterprise GTM',
        'Commercial Due Diligence',
      ],
      executiveImpact: [
        'C-Suite Origination (COO/CTO)',
        'Multi-Million Euro Contract Negotiation',
        'Cross-Border EMEA Stakeholder Alignment',
      ],
    },
    idealArchetype:
      'A consultative commercial originator and techno-economic strategist who bridges energy infrastructure physics with multi-million-euro enterprise deal structuring for European hyperscalers.',
    marketDemandKeywords: [
      'Energy Management',
      'Sustainability Strategy',
      'BESS',
      'Commercial Origination',
      'Enterprise GTM',
      'Scope 1-3 Emissions',
      'EU Energy Efficiency Directive',
      'Data Center Infrastructure',
      'Contract Negotiation',
      'Techno-Economic Analysis',
    ],
  },
  parsedFacts: [
    { category: 'Experience', item: 'Apex Logistics: Senior Strategy Associate (2022-Present)', verifiedSource: 'CV', status: 'verified' },
    { category: 'Metric', item: 'Apex Logistics: 4 regional hubs, +18% retention, €4.2M capital allocation, -22% cycle time', verifiedSource: 'CV', status: 'verified' },
    { category: 'Experience', item: 'Metro Mobility: Operations & Energy Analyst (2020-2022)', verifiedSource: 'CV', status: 'verified' },
    { category: 'Metric', item: 'Metro Mobility: -14% peak charging costs, 2MW solar/BESS feasibility', verifiedSource: 'CV', status: 'verified' },
    { category: 'Tool', item: 'SQL, Tableau, Python, Excel techno-economic models', verifiedSource: 'CV', status: 'verified' },
  ],
  xyzSufficiencyStatus: 'sufficient',
  xyzScoreExplanation: 'Record 100% Sufficient: All primary roles contain verified Action Verbs [X], Quantified Scale Metrics [Y], and Named Methodologies/Tools [Z]. Google XYZ auto-bypass activated.',
  clarificationQuestions: [],
  archetypes: [
    {
      id: 'arch-1',
      title: 'The Commercial Infrastructure Originator',
      badge: 'Specialist Focus A',
      description: 'Positions you as a high-velocity enterprise dealmaker closing multi-million euro decarbonization and energy service contracts with EMEA hyperscalers.',
      recommendedFor: 'Best for pure BDM and enterprise sales quota roles.',
    },
    {
      id: 'arch-2',
      title: 'The Techno-Economic Energy Analyst',
      badge: 'Specialist Focus B',
      description: 'Emphasizes quantitative cash-flow modeling, power-density physics, and battery storage simulation.',
      recommendedFor: 'Best for advisory and technical consulting positions.',
    },
    {
      id: 'arch-3',
      title: 'The Consultative Sustainability Strategist (The Hybrid Translator)',
      badge: 'Recommended Hybrid',
      description: 'The golden bridge between engineering depth (power, cooling, BESS) and C-suite commercial origination.',
      recommendedFor: 'Ideal match for the Salute EMEA BDM hiring mandate.',
    },
  ],
  selectedArchetypeId: 'arch-3',
  titleOptions: [
    { id: 'title-1', title: 'Business Development Manager | Energy Management & Sustainability', lineage: 'Target JD #1 Verbatim' },
    { id: 'title-2', title: 'Commercial Origination Lead | Mission-Critical Energy Infrastructure', lineage: 'Target JD #2 Verbatim' },
    { id: 'title-3', title: 'Head of Commercial Origination & Energy Strategy | EMEA Digital Infrastructure', lineage: 'Synthesized Hybrid Anchor' },
  ],
  selectedTitleId: 'title-1',
  keywords: [
    { id: 'kw-1', keyword: 'Energy Management', type: 'satisfied', evidenceOrNote: 'Verified at Metro Mobility (power modeling) & Apex' },
    { id: 'kw-2', keyword: 'Commercial Origination', type: 'satisfied', evidenceOrNote: 'Verified at Apex (€4.2M capital contract negotiation)' },
    { id: 'kw-3', keyword: 'BESS (Battery Energy Storage)', type: 'satisfied', evidenceOrNote: 'Verified at Metro Mobility (2MW feasibility)' },
    { id: 'kw-4', keyword: 'Contract Negotiation', type: 'satisfied', evidenceOrNote: 'Verified at Apex (-22% cycle time)' },
    { id: 'kw-5', keyword: 'Techno-Economic Modeling', type: 'transferable', evidenceOrNote: 'Auto-aligned from Python/Excel fleet energy modeling' },
    { id: 'kw-6', keyword: 'Scope 1-3 Carbon Accounting', type: 'stretch', evidenceOrNote: 'Target role emphasizes EU EED and carbon accounting.' },
    { id: 'kw-7', keyword: 'Data Center Infrastructure', type: 'stretch', evidenceOrNote: 'Target role focuses on hyperscale data center operators.' },
  ],
  experienceRoles: [
    {
      id: 'role-salute-1',
      roleTitle: 'Senior Strategy Associate',
      companyName: 'Apex Logistics',
      tenure: '2022 – Present',
      location: 'Amsterdam, Netherlands',
      roleSkills: ['Commercial Origination', 'Contract Negotiation', 'Financial Cash Flow Modeling', 'Tableau', 'SQL'],
      bullets: [
        {
          id: 'b-1-1',
          text: 'Restructured commercial operating frameworks across 4 regional infrastructure hubs using SQL and Tableau analytics, increasing 30-day contractor retention by 18%.',
          skills: ['SQL', 'Tableau', 'Operations Strategy'],
        },
        {
          id: 'b-1-2',
          text: 'Negotiated multi-year operational framework agreements representing €4.2M in annual capital allocation, cutting contract approval cycle time by 22%.',
          skills: ['Contract Negotiation', 'Capital Allocation'],
        },
        {
          id: 'b-1-3',
          text: 'Aligned cross-border C-suite stakeholders across operations and engineering to standardize procurement SLAs across European logistics facilities.',
          skills: ['Stakeholder Management', 'Procurement'],
        },
      ],
    },
    {
      id: 'role-salute-2',
      roleTitle: 'Operations & Energy Analyst',
      companyName: 'Metro Mobility',
      tenure: '2020 – 2022',
      location: 'Rotterdam, Netherlands',
      roleSkills: ['Energy Management', 'BESS', 'Techno-Economic Modeling', 'Python', 'Excel'],
      bullets: [
        {
          id: 'b-2-1',
          text: 'Engineered depot power demand simulation models in Python and Excel, cutting peak grid charging costs by 14% across urban dispatch networks.',
          skills: ['Python', 'Energy Modeling', 'Cost Optimization'],
        },
        {
          id: 'b-2-2',
          text: 'Conducted techno-economic feasibility studies for a 2MW rooftop solar and Battery Energy Storage System (BESS), establishing payback timelines and capital expenditure schedules.',
          skills: ['BESS', 'Feasibility Studies', 'Solar Power'],
        },
      ],
    },
    {
      id: 'role-salute-3',
      roleTitle: 'Junior Business Analyst',
      companyName: 'Delta Logistics',
      tenure: '2018 – 2020',
      location: 'Utrecht, Netherlands',
      isZeroBlueprint: true,
      roleSkills: ['Data Analysis', 'Excel VBA', 'Process Improvement'],
      bullets: [
        {
          id: 'b-3-1',
          text: 'Automated dispatch reporting workflows using Excel VBA and SQL queries, accelerating daily report delivery turnaround by 25%.',
          isHonestOmission: true,
          honestOmissionReason: 'Zero-Blueprint Role: Preserved verbatim historical accuracy without force-feeding hyperscale energy keywords.',
          skills: ['Excel VBA', 'SQL'],
        },
      ],
    },
  ],
  credentials: [
    {
      id: 'cred-1',
      title: 'MSc in Sustainable Energy & Business Economics',
      institution: 'Delft University of Technology (TU Delft)',
      year: '2018',
      details: 'Focus on Energy Systems Integration, Power Economics, and Carbon Taxation.',
      skills: ['Energy Economics', 'Systems Modeling'],
    },
    {
      id: 'cred-2',
      title: 'Certified Energy Manager (CEM)',
      institution: 'Association of Energy Engineers',
      year: '2021',
      details: 'Credential covering industrial energy auditing, HVAC optimization, and electrical efficiency.',
      skills: ['Energy Auditing', 'HVAC Efficiency'],
    },
  ],
  projects: [
    {
      id: 'proj-1',
      title: 'Commercial BESS Feasibility Model for European Logistics Depots',
      context: 'Volatile European electricity pricing required dynamic depot peak shaving.',
      architecture: 'Built Python techno-economic model simulating 2MW / 4MWh battery arbitrage against spot market day-ahead prices.',
      impact: 'Validated 3.8-year payback horizon and €180k projected annual electricity cost reduction.',
      skills: ['Python', 'BESS Simulation', 'Energy Arbitrage'],
    },
  ],
  skillsBank: {
    top5Pinned: [
      'Commercial Origination',
      'Energy Management',
      'BESS (Battery Storage)',
      'Contract Negotiation',
      'Techno-Economic Modeling',
    ],
    industryKnowledge: [
      'Sustainability Strategy',
      'Scope 1-3 Emissions',
      'EU Energy Efficiency Directive (EED)',
      'Data Center Facility Management',
      'Capital Planning & Allocation',
      'TCO Modeling',
    ],
    toolsAndTech: [
      'Python',
      'SQL',
      'Tableau',
      'Excel Financial Modeling',
      'BESS Simulation',
      'Power BI',
    ],
    leadership: [
      'C-Suite Stakeholder Alignment',
      'Cross-Border EMEA Commercial GTM',
      'Consultative Enterprise Sales',
      'Contract Structuring',
    ],
  },
  aboutDrafts: [
    {
      angle: 'The Balanced Hybrid Translator (Recommended)',
      length: 'Balanced Executive (~1,600 chars)',
      text: `Commercial energy strategist with 6+ years structuring multi-million-euro enterprise partnerships and techno-economic optimizations across European mission-critical infrastructure. Focused on bridging the physics of high-density power and cooling with C-suite commercial origination.

At Apex Logistics and Metro Mobility, I combined quantitative modeling (Python, SQL, Tableau) with enterprise deal execution—originating €4.2M in annual capital agreements and modeling 2MW solar/BESS installations that reduced peak charging costs by 14%.

My core expertise spans:
• Commercial Origination & GTM: Structuring complex enterprise service agreements and long-term energy contracts across EMEA.
• Techno-Economic Modeling: Sizing Battery Energy Storage Systems (BESS), power optimization, and multi-year TCO cash flows.
• Regulatory & ESG Lineage: Aligning facility operations with European sustainability directives (EED, Scope 1-3 carbon accounting).

I thrive at the intersection where technical infrastructure teams, finance executives, and commercial operators require a single, fluent voice to turn decarbonization mandates into profitable commercial contracts.`,
    },
  ],
  headlines: [
    {
      id: 'hl-1',
      text: 'Business Development Manager | Energy Management & Sustainability | BESS & Mission-Critical Infrastructure (€4.2M+ Commercial Deal Origination)',
      focus: 'Primary Recruiter Anchor (Grounded in Target Title & Scale Metrics)',
    },
    {
      id: 'hl-2',
      text: 'Commercial Origination Lead | Energy Strategy & Data Center Decarbonization | Power Modeling (Python, SQL) & C-Suite Enterprise GTM',
      focus: 'Technical Dealmaker Balance',
    },
  ],
  featuredCards: [
    {
      id: 'feat-1',
      title: 'Executive Slide Deck Outline: EMEA Mission-Critical Decarbonization Playbook',
      type: 'deck_carousel',
      description: 'A 6-slide executive framework on navigating Scope 1-3 data center compliance and BESS integration under the new EU Energy Efficiency Directive.',
      ctaText: '📄 Download 1-Page PDF Carousel Blueprint',
    },
    {
      id: 'feat-2',
      title: 'Techno-Economic Modeling Guide: Industrial BESS Payback Calculator',
      type: 'framework',
      description: 'Methodology breakdown for modeling multi-megawatt battery energy storage arbitrage against day-ahead European power tariffs.',
      ctaText: '🔗 View Technical Model Overview',
    },
  ],
};

export const GOOGLE_LCS_SCENARIO: GoldenScenario = {
  id: 'google-lcs',
  scenarioName: 'Google Large Customer Sales (LCS) International Growth Consultant',
  candidateName: 'Duy Nguyen',
  targetRoleSummary: 'International Growth Consultant: Large Customer Sales (Google Dublin)',
  targetJdRaw: `Google: International Growth Consultant, Large Customer Sales (LCS), EMEA IGT (Dublin, Ireland)
Help enterprise brands expand internationally by optimizing cross-border digital acquisition, market prioritization, and export strategy.
Key Responsibilities:
- Partner with C-level client executives (CMO/VP Growth) to build data-driven international expansion roadmaps.
- Analyze global market opportunity, consumer demand trends, and competitive localization across EMEA.
- Consult on performance marketing attribution, multi-currency customer acquisition, and digital export operations.
- Leverage Google proprietary datasets, SQL analytics, and macro-economic models to identify highest-ROI export markets.`,
  candidateCvRaw: `Duy Nguyen
Dublin, Ireland | linkedin.com/in/duy-nguyen-growth

Professional Summary:
Growth marketing consultant and digital operations specialist with 7+ years accelerating cross-border e-commerce expansion and performance marketing across European and Southeast Asian markets.

Experience:
Senior Growth Strategy Consultant — Omnichannel Growth Partners (2021 - Present) | Dublin, Ireland
- Consulted 12+ enterprise retail and fintech brands on cross-border European market expansion, generating €8.4M in incremental export revenue.
- Built automated SQL attribution models to identify CAC anomalies across 5 European markets, improving cross-border ROAS by 26%.
- Partnered directly with CMOs to restructure multi-currency paid search and social campaigns.

Digital Marketing & International Ops Lead — E-Commerce Global (2018 - 2021) | Berlin, Germany
- Directed performance marketing budget of €3.2M across 8 EU countries, scaling international new customer acquisition by 42%.
- Established localized payment gateway integrations and localized checkout funnels in Germany, France, and the UK.

Manufacturing Operations Technician — Intel Corporation (2011 - 2015) | Ho Chi Minh City, Vietnam
- Monitored cleanroom semiconductor assembly equipment and logged daily maintenance records adhering to ISO 9001 standards.`,
  marketIntel: {
    targetRoles: [
      'International Growth Consultant: Large Customer Sales (Google Dublin)',
      'Global Expansion & Performance Strategy Lead',
    ],
    commonCompetencies: {
      hardSkills: [
        'Cross-Border Market Prioritization',
        'SQL Attribution Modeling',
        'Performance Marketing ROAS Optimization',
        'Multi-Currency Funnel Localization',
        'Macro-Economic Market Sizing',
      ],
      domainMethodologies: [
        'Google Ads & Export Analytics',
        'International GTM Strategy',
        'C-Level Growth Advisory (CMO/VP Growth)',
        'E-Commerce Localization & Payments',
      ],
      executiveImpact: [
        'Advising C-Suite on €5M+ Capital Expansion',
        'Cross-Border EMEA Market Scaling',
        'Multi-Market Export Governance',
      ],
    },
    idealArchetype:
      'A trusted digital growth advisor and quantitative consultant who leverages performance data and market intelligence to steer enterprise C-level leadership through high-ROI international expansions.',
    marketDemandKeywords: [
      'International Growth',
      'Cross-Border Strategy',
      'Large Customer Sales',
      'Performance Marketing',
      'SQL Analytics',
      'ROAS Optimization',
      'Market Prioritization',
      'E-Commerce Localization',
      'CMO Advisory',
    ],
  },
  parsedFacts: [
    { category: 'Experience', item: 'Omnichannel Growth Partners: Senior Growth Strategy Consultant (2021-Present)', verifiedSource: 'CV', status: 'verified' },
    { category: 'Metric', item: 'Omnichannel: 12+ enterprise brands, €8.4M incremental export revenue, +26% cross-border ROAS', verifiedSource: 'CV', status: 'verified' },
    { category: 'Experience', item: 'E-Commerce Global: Digital Marketing & International Ops Lead (2018-2021)', verifiedSource: 'CV', status: 'verified' },
    { category: 'Metric', item: 'E-Commerce Global: €3.2M budget, 8 EU countries, +42% customer acquisition', verifiedSource: 'CV', status: 'verified' },
    { category: 'Legacy Role', item: 'Intel Corporation: Manufacturing Operations Technician (2011-2015) [Zero-Blueprint Role]', verifiedSource: 'CV', status: 'verified' },
  ],
  xyzSufficiencyStatus: 'sufficient',
  xyzScoreExplanation: 'Record 100% Sufficient: Primary international consulting roles contain verified numbers, tools, and actions. Note: Intel manufacturing role will be protected by Honest Omission.',
  clarificationQuestions: [],
  archetypes: [
    {
      id: 'arch-g1',
      title: 'The Enterprise International Growth Advisor',
      badge: 'Recommended Match',
      description: 'Positions you as a high-leverage consultant advising CMOs on multi-market export sizing, market prioritization, and digital growth roadmaps.',
      recommendedFor: 'Exact match for Google LCS International Growth Consultant.',
    },
    {
      id: 'arch-g2',
      title: 'The Quantitative Growth & Attribution Specialist',
      badge: 'Specialist Focus',
      description: 'Emphasizes SQL analytics, attribution modeling, and CAC/LTV unit economic optimization.',
      recommendedFor: 'Best for growth analytics and performance lead roles.',
    },
  ],
  selectedArchetypeId: 'arch-g1',
  titleOptions: [
    { id: 'title-g1', title: 'International Growth Consultant | Large Customer Sales (LCS)', lineage: 'Target JD Verbatim' },
    { id: 'title-g2', title: 'Global Expansion & Digital Growth Strategy Lead', lineage: 'Synthesized Hybrid Anchor' },
  ],
  selectedTitleId: 'title-g1',
  keywords: [
    { id: 'kw-g1', keyword: 'International Growth', type: 'satisfied', evidenceOrNote: 'Verified at Omnichannel (€8.4M export revenue across 12 brands)' },
    { id: 'kw-g2', keyword: 'Cross-Border Strategy', type: 'satisfied', evidenceOrNote: 'Verified at E-Commerce Global (8 EU countries)' },
    { id: 'kw-g3', keyword: 'SQL Attribution Modeling', type: 'satisfied', evidenceOrNote: 'Verified at Omnichannel (+26% ROAS improvement)' },
    { id: 'kw-g4', keyword: 'Market Prioritization', type: 'satisfied', evidenceOrNote: 'Verified at Omnichannel (5 European markets expansion)' },
    { id: 'kw-g5', keyword: 'Performance Marketing', type: 'satisfied', evidenceOrNote: 'Verified at E-Commerce Global (€3.2M budget)' },
    { id: 'kw-g6', keyword: 'Large Customer Sales Advisory', type: 'transferable', evidenceOrNote: 'Auto-aligned from CMO/VP Growth executive consulting' },
  ],
  experienceRoles: [
    {
      id: 'role-google-1',
      roleTitle: 'Senior Growth Strategy Consultant',
      companyName: 'Omnichannel Growth Partners',
      tenure: '2021 – Present',
      location: 'Dublin, Ireland',
      roleSkills: ['International Growth', 'Cross-Border Strategy', 'SQL', 'ROAS Optimization', 'CMO Advisory'],
      bullets: [
        {
          id: 'bg-1-1',
          text: 'Advised 12+ enterprise retail and fintech brands on cross-border European market expansion roadmaps, unlocking €8.4M in incremental export revenue.',
          skills: ['International Growth', 'Market Expansion', 'Revenue Growth'],
        },
        {
          id: 'bg-1-2',
          text: 'Engineered automated multi-touch attribution models using SQL and BigQuery across 5 European markets, improving cross-border ROAS by 26%.',
          skills: ['SQL', 'BigQuery', 'ROAS Optimization'],
        },
        {
          id: 'bg-1-3',
          text: 'Partnered with CMOs and VP Growth leaders to structure multi-currency international marketing budgets and market-prioritization frameworks.',
          skills: ['CMO Advisory', 'Budget Allocation'],
        },
      ],
    },
    {
      id: 'role-google-2',
      roleTitle: 'Digital Marketing & International Ops Lead',
      companyName: 'E-Commerce Global',
      tenure: '2018 – 2021',
      location: 'Berlin, Germany',
      roleSkills: ['Performance Marketing', 'Cross-Border Strategy', 'Funnel Localization', 'Budget Management'],
      bullets: [
        {
          id: 'bg-2-1',
          text: 'Directed a €3.2M international performance marketing budget across 8 EU countries, scaling new cross-border customer acquisition by 42%.',
          skills: ['Performance Marketing', 'Customer Acquisition', 'Budget Management'],
        },
        {
          id: 'bg-2-2',
          text: 'Structured localized checkout funnels and local payment gateway integrations across Germany, France, and the UK, cutting conversion drop-off by 19%.',
          skills: ['E-Commerce Localization', 'Conversion Rate Optimization'],
        },
      ],
    },
    {
      id: 'role-google-3',
      roleTitle: 'Manufacturing Operations Technician',
      companyName: 'Intel Corporation',
      tenure: '2011 – 2015',
      location: 'Ho Chi Minh City, Vietnam',
      isZeroBlueprint: true,
      roleSkills: ['Equipment Maintenance', 'ISO 9001 Compliance', 'Operations'],
      bullets: [
        {
          id: 'bg-3-1',
          text: 'Monitored automated semiconductor assembly equipment and logged shift diagnostics in compliance with ISO 9001 quality assurance standards.',
          isHonestOmission: true,
          honestOmissionReason: 'Zero-Blueprint Role: Historical integrity preserved. 0 Google Ads or e-commerce keywords force-fed into semiconductor manufacturing tenure.',
          skills: ['ISO 9001', 'Quality Assurance'],
        },
      ],
    },
  ],
  credentials: [
    {
      id: 'cred-g1',
      title: 'BA in International Business & Economics',
      institution: 'Dublin City University (DCU)',
      year: '2018',
      details: 'First Class Honours. Specialization in European Trade and Digital Econometrics.',
      skills: ['International Trade', 'Econometrics'],
    },
  ],
  projects: [
    {
      id: 'proj-g1',
      title: 'Cross-Border Market Prioritization Index (EMEA)',
      context: 'Retail clients lacked an objective scoring index to prioritize European market entry.',
      architecture: 'Developed multi-variable scoring model in SQL weighting GDP per capita, search volume index, and digital payments penetration.',
      impact: 'Adopted across 12 enterprise client engagements to guide €15M+ in aggregate European expansion capital.',
      skills: ['Market Prioritization', 'SQL', 'Index Modeling'],
    },
  ],
  skillsBank: {
    top5Pinned: [
      'International Growth',
      'Cross-Border Strategy',
      'SQL Analytics',
      'ROAS Optimization',
      'Market Prioritization',
    ],
    industryKnowledge: [
      'Performance Marketing Strategy',
      'Large Customer Sales (LCS) Consulting',
      'E-Commerce Localization & Payments',
      'CMO Growth Advisory',
      'Global Export Roadmap Development',
    ],
    toolsAndTech: [
      'SQL',
      'Google Ads & Analytics',
      'BigQuery',
      'Looker Studio',
      'Tableau',
      'Excel Financial Modeling',
    ],
    leadership: [
      'C-Level Executive Consulting',
      'Cross-Functional Regional Team Leadership',
      'Strategic Account Management',
    ],
  },
  aboutDrafts: [
    {
      angle: 'The Enterprise International Growth Advisor',
      length: 'Balanced Executive (~1,550 chars)',
      text: `International growth consultant with 7+ years advising enterprise brands and high-growth e-commerce companies on cross-border expansion, market prioritization, and performance marketing across Europe.

Having steered international operations across 8 European markets and advised 12+ enterprise brands on €8.4M in export expansion, I specialize in turning complex macro-market data into high-converting commercial growth roadmaps.

Core Areas of Impact:
• International Expansion Advisory: Partnering with CMOs and executive growth teams to prioritize market entry, scale local acquisition funnels, and optimize export unit economics.
• Performance Attribution & Analytics: Building SQL and BigQuery attribution frameworks that eliminate wasted ad spend (+26% cross-border ROAS improvement).
• Localization & Operational Scaling: Implementing multi-currency checkout funnels, regional payment gateways, and localized acquisition playbooks.

Passionate about partnering with enterprise leaders to identify their next highest-ROI global export market and scaling digital customer acquisition with predictable efficiency.`,
    },
  ],
  headlines: [
    {
      id: 'hl-g1',
      text: 'International Growth Consultant | Large Customer Sales (LCS) | Cross-Border Strategy & SQL Attribution (€8.4M+ Export Revenue Generated)',
      focus: 'Primary Google LCS Recruiter Anchor',
    },
    {
      id: 'hl-g2',
      text: 'Global Expansion & Growth Strategy Lead | Cross-Border Performance Marketing & CMO Advisory | EMEA Market Prioritization (SQL, BigQuery)',
      focus: 'Quantitative Strategy Alternative',
    },
  ],
  featuredCards: [
    {
      id: 'feat-g1',
      title: 'Executive Framework: The 5-Step Cross-Border European Market Prioritization Model',
      type: 'deck_carousel',
      description: 'A 5-slide visual guide detailing how enterprise CMOs evaluate market readiness, search demand signals, and unit economics before international launch.',
      ctaText: '📄 Download Executive Framework PDF Carousel',
    },
  ],
};

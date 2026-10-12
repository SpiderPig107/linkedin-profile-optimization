/**
 * Synthetic Full-Coverage Demonstration Fixture: Alex Rivera
 * 
 * IMPORTANT: This file contains 100% fictional demonstration data created to
 * exercise populated profile interfaces (multiple roles, degrees, professional
 * certifications, and standalone projects). It is completely isolated from Maya
 * Chen's sparse baseline and from candidate personal uploaded documents.
 * 
 * Adheres to ADR-36.
 */

import {
  RoleExperienceDraft,
  CredentialEntryDraft,
  ProjectEntryDraft,
  SkillCategoryGroup,
  AboutSectionDraft,
  HeadlineOptionDraft,
  AboutAngleKey,
  AboutLengthKey,
  Stage4Payload,
} from '../types/profileProduction';
import { KeywordFitItem } from '../types/seoBlueprint';
import type { MayaChenScenario } from './mayaChenScenario';

export const alexScenarioStaticMeta = {
  candidateName: 'Alex Rivera',
  scenarioLabel: 'Example with credentials and projects (Alex)',
  scenarioBadge: 'Fictional Demonstration Data · Multi-Role & Credentials',
  targetRoleTitle: 'Senior Data Analyst',
  disclaimer:
    'Fictional demonstration profile. Certification URLs link to program information pages rather than personal credential verification records. Repository links are sample links and not existing public assets. External URLs are not automatically fetched.',
  experienceRoleCount: 2,
  credentialsCount: 3,
  projectsCount: 2,
};


/**
 * 12 Grounded Market Keywords for Senior Data Analyst
 */
export const alexDefaultKeywords: KeywordFitItem[] = [
  {
    id: 'kw-alex-sql',
    keyword: 'SQL',
    category: 'direct_proof',
    provenance: 'Source-backed',
    sourceEvidence: 'CV + Projects · Complex multi-table joins and data modeling',
    employerAssociation: 'Apex Analytics',
    roleAssociation: 'Senior Data Analyst',
    isIncluded: true,
    priority: 'lead',
    isPinned: true,
  },
  {
    id: 'kw-alex-powerbi',
    keyword: 'Power BI',
    category: 'direct_proof',
    provenance: 'Source-backed',
    sourceEvidence: 'Certification + CV · Microsoft Power BI Certified & executive dashboards',
    employerAssociation: 'Apex Analytics',
    roleAssociation: 'Senior Data Analyst',
    isIncluded: true,
    priority: 'lead',
    isPinned: true,
  },
  {
    id: 'kw-alex-datamodeling',
    keyword: 'Data modeling',
    category: 'direct_proof',
    provenance: 'Source-backed',
    sourceEvidence: 'University of Washington Degree + Apex Analytics schemas',
    employerAssociation: 'Apex Analytics',
    roleAssociation: 'Senior Data Analyst',
    isIncluded: true,
    priority: 'lead',
    isPinned: true,
  },
  {
    id: 'kw-alex-python',
    keyword: 'Python',
    category: 'direct_proof',
    provenance: 'Source-backed',
    sourceEvidence: 'Projects · Churn predictive modeling & automation scripts',
    employerAssociation: 'Apex Analytics',
    roleAssociation: 'Senior Data Analyst',
    isIncluded: true,
    priority: 'lead',
    isPinned: true,
  },
  {
    id: 'kw-alex-etl',
    keyword: 'ETL pipelines',
    category: 'direct_proof',
    provenance: 'Source-backed',
    sourceEvidence: 'Beacon Retail Group + Projects · Daily automated Stripe & GA pipelines',
    employerAssociation: 'Beacon Retail Group',
    roleAssociation: 'Business Intelligence Analyst',
    isIncluded: true,
    priority: 'lead',
    isPinned: true,
  },
  {
    id: 'kw-alex-dax',
    keyword: 'DAX',
    category: 'direct_proof',
    provenance: 'Source-backed',
    sourceEvidence: 'Microsoft Certification · Complex measures and calculated columns',
    employerAssociation: 'Apex Analytics',
    roleAssociation: 'Senior Data Analyst',
    isIncluded: true,
    priority: 'support',
    isPinned: false,
  },
  {
    id: 'kw-alex-exec-reporting',
    keyword: 'Executive reporting',
    category: 'direct_proof',
    provenance: 'Source-backed',
    sourceEvidence: 'Apex Analytics · Weekly reporting to VP of Operations',
    employerAssociation: 'Apex Analytics',
    roleAssociation: 'Senior Data Analyst',
    isIncluded: true,
    priority: 'support',
    isPinned: false,
  },
  {
    id: 'kw-alex-churn',
    keyword: 'Churn analysis',
    category: 'direct_proof',
    provenance: 'Source-backed',
    sourceEvidence: 'Portfolio Project · 50K-record subscriber cohort retention study',
    employerAssociation: 'Apex Analytics',
    roleAssociation: 'Senior Data Analyst',
    isIncluded: true,
    priority: 'support',
    isPinned: false,
  },
  {
    id: 'kw-alex-predictive',
    keyword: 'Predictive modeling',
    category: 'transferable',
    provenance: 'Source-backed (Aligned)',
    sourceEvidence: 'Stanford Continuing Education · Logistic regression & decision trees',
    employerAssociation: 'Apex Analytics',
    roleAssociation: 'Senior Data Analyst',
    isIncluded: true,
    priority: 'support',
    isPinned: false,
  },
  {
    id: 'kw-alex-data-quality',
    keyword: 'Data quality & validation',
    category: 'transferable',
    provenance: 'Source-backed (Aligned)',
    sourceEvidence: 'Beacon Retail Group · Automated anomaly detection on retail inventory tables',
    employerAssociation: 'Beacon Retail Group',
    roleAssociation: 'Business Intelligence Analyst',
    isIncluded: true,
    priority: 'support',
    isPinned: false,
  },
  {
    id: 'kw-alex-stakeholder',
    keyword: 'Stakeholder communication',
    category: 'transferable',
    provenance: 'Source-backed (Aligned)',
    sourceEvidence: 'Apex Analytics · Cross-functional updates across sales, finance, and engineering',
    employerAssociation: 'Apex Analytics',
    roleAssociation: 'Senior Data Analyst',
    isIncluded: true,
    priority: 'support',
    isPinned: false,
  },
  {
    id: 'kw-alex-cloud-dw',
    keyword: 'Snowflake / Cloud Warehouses',
    category: 'needs_confirmation',
    provenance: 'Excluded because it is unsupported',
    sourceEvidence: 'Target JD mentions Snowflake. Alex’s background shows PostgreSQL and local data warehouses.',
    promptQuestion: 'Target role mentions Snowflake. Have you used Snowflake in your work?',
    promptExplanation: 'Cloud warehouse platform. PostgreSQL experience is verified, but Snowflake is not.',
    targetRoleHint: 'Senior Data Analyst · Data Infrastructure passage ↗',
    isIncluded: false,
    priority: 'support',
    isPinned: false,
  },
];

export const alexDefaultPinnedSkills = ['SQL', 'Power BI', 'Data modeling', 'Python', 'ETL pipelines'];

export const alexRiveraScenario: MayaChenScenario = {
  candidateName: 'Alex Rivera',
  targetRoles: [
    {
      id: 'role-alex-1',
      title: 'Senior Data Analyst',
      jdText:
        'Lead executive BI reporting, develop automated Power BI dashboards, optimize SQL relational data models, and manage end-to-end analytics pipelines across 50K+ accounts.',
      sourceUrl: 'https://example.com/jobs/senior-data-analyst (Reference only)',
      summary: 'Power BI dashboards, SQL modeling & executive reporting',
      needsJd: false,
    },
    {
      id: 'role-alex-2',
      title: 'Lead Business Intelligence Analyst',
      jdText:
        'Build scalable enterprise dashboards, enforce data quality validation, and lead cross-functional KPI reporting across product and finance teams.',
      sourceUrl: 'https://example.com/jobs/lead-bi-analyst (Reference only)',
      summary: 'Enterprise dashboards, data quality & stakeholder alignment',
      needsJd: false,
    },
    {
      id: 'role-alex-3',
      title: 'Analytics Engineer',
      jdText:
        'Design robust relational schemas, construct automated ETL pipelines, and deploy customer churn and predictive attribution models.',
      sourceUrl: 'https://example.com/jobs/analytics-engineer (Reference only)',
      summary: 'Relational schemas, ETL pipelines & predictive models',
      needsJd: false,
    },
  ],
  commonCompetencies: [
    {
      competency: 'Hard / quantitative skills',
      dataAnalyst: 'Power BI dashboards, DAX modeling, SQL optimization',
      marketingSpecialist: 'Executive reporting, KPI alignment',
      projectManager: 'Relational schemas, automated ETL pipelines',
      sharedDemand: 'Advanced BI architecture & SQL modeling',
    },
    {
      competency: 'Domain methodologies',
      dataAnalyst: 'Churn analysis, subscriber retention cohorts',
      marketingSpecialist: 'Data quality assurance, anomaly detection',
      projectManager: 'Predictive modeling, data transformation pipelines',
      sharedDemand: 'Data integrity & quantitative analysis',
    },
    {
      competency: 'Leadership / stakeholder impact',
      dataAnalyst: 'Weekly executive reporting to VP of Operations',
      marketingSpecialist: 'Cross-functional KPI alignment across sales and finance',
      projectManager: 'Technical schema documentation and sprint planning',
      sharedDemand: 'Executive reporting & cross-functional communication',
    },
  ],
  idealArchetype: {
    title: 'An analytics architect & BI strategist',
    description:
      'Transforms complex transactional data into executive dashboards, reliable automated pipelines, and measurable retention insights.',
    note: 'This describes target market demand across Senior Data Analyst roles.',
  },
  marketKeywords: [
    'SQL',
    'Power BI',
    'Data modeling',
    'Python',
    'ETL pipelines',
    'DAX',
    'Executive reporting',
    'Churn analysis',
    'Predictive modeling',
    'Data quality & validation',
    'Stakeholder communication',
    'Snowflake / Cloud Warehouses',
  ],
  sourcePassagesSummary:
    'Senior Data Analyst: Power BI & SQL · Lead BI: Dashboards & data quality · Analytics Engineer: ETL pipelines & predictive modeling',
  backgroundSources: {
    roleTitle: 'Senior Data Analyst',
    company: 'Apex Analytics',
    tenure: '2022–present',
    skills: [
      'Power BI',
      'SQL',
      'Data modeling',
      'Python',
      'ETL pipelines',
      'DAX',
      'Executive reporting',
    ],
    cvText: `Alex Rivera
Senior Data Analyst — Apex Analytics (2022 - Present)
- Architected automated Power BI executive reporting dashboards analyzing 50,000+ subscriber accounts, reducing monthly churn metric computation time from 3 days to under 30 minutes.
- Redesigned core relational schemas and optimized complex SQL analytical queries across production database clusters, improving dashboard response speeds by 40%.
- Partnered with finance and customer success leadership to deliver weekly KPI insights, aligning revenue forecast models across three cross-functional departments.

Business Intelligence Analyst — Beacon Retail Group (2019 - 2022)
- Constructed automated ETL data pipelines integrating point-of-sale inventory tables with ERP reporting systems, eliminating manual spreadsheet consolidation for 14 retail locations.
- Implemented automated data validation checks across daily transactional feeds, preventing revenue attribution discrepancies and maintaining 99.8% data integrity across financial audits.

Education:
- University of Washington — B.S. in Informatics (2015 - 2019)

Certifications:
- Microsoft Certified: Power BI Data Analyst Associate (Issued Mar 2023)
- Stanford Online: Continuing Education Certificate in Applied Data Science (2020)

Projects:
- Retail Customer Churn Prediction Engine (2023)
- E-Commerce Multi-Channel Revenue Attribution Pipeline (2021)`,
    linkedInText: `Alex Rivera | Senior Data Analyst at Apex Analytics | Microsoft Certified Power BI Analyst
Tenure: 2022 - Present (Apex Analytics) · 2019 - 2022 (Beacon Retail Group)
Education: University of Washington — B.S. in Informatics (2015 - 2019)
Certifications: Microsoft Certified Power BI Data Analyst Associate, Stanford Applied Data Science Certificate
Skills: SQL, Power BI, Data Modeling, Python, ETL Pipelines, DAX, Executive Reporting`,
  },
  factualVerification: {
    employer: 'Apex Analytics & Beacon Retail Group',
    dates: '2019–present',
    sourcesNote: 'Both sample sources agree across roles, degrees, and credentials. Open to review.',
    unverifiedBullet: {
      text: '“Architected automated Power BI executive reporting dashboards analyzing 50,000+ subscriber accounts, reducing monthly churn metric computation time from 3 days to under 30 minutes.”',
      source: 'Source: sample CV',
      missingTag: '[Methodology detail unconfirmed]',
      note: 'Turnaround reduction computation is cited; exact methodology is unverified.',
    },
  },
  competencyDiagnosis: {
    headline: 'Strong analytical depth. Solidify verified impact.',
    subtitle:
      'Your multi-role background, degree, and certifications provide strong source backing for Senior Data Analyst demand.',
    strengths: [
      {
        title: 'Executive BI & Dashboards',
        evidence: 'Power BI certification, Apex Analytics executive reporting',
        demandMatch: 'Matches advanced visualization and reporting demand',
        tag: 'Sample CV + Microsoft Cert',
      },
      {
        title: 'Relational Modeling & SQL',
        evidence: 'UW Informatics degree & Apex Analytics database schema optimization',
        demandMatch: 'Matches core database architecture demand',
        tag: 'Sample CV + UW Degree',
      },
      {
        title: 'Automated Pipelines & ETL',
        evidence: 'Beacon Retail POS-to-ERP pipelines & GitHub attribution project',
        demandMatch: 'Matches automated data pipeline demand',
        tag: 'Sample CV + Projects',
      },
    ],
    skepticism: {
      question: '“How was the churn reporting turnaround reduction measured?”',
      cvQuote:
        '“Architected automated Power BI executive reporting dashboards analyzing 50,000+ subscriber accounts, reducing monthly churn metric computation time from 3 days to under 30 minutes.”',
      xAction: 'Power BI dashboard automation (Present in sample CV)',
      yMetric: 'Reduced churn computation from 3 days to under 30 minutes (Present in CV)',
      zTool: 'Power BI & SQL (Present in sample CV)',
    },
  },
  clarification: {
    questionNumber: 'Question 1 · at most 2',
    questionText: 'Can you confirm how the churn computation turnaround reduction was achieved at Apex Analytics?',
    context:
      'Sample CV notes reducing churn computation time from 3 days to under 30 minutes; confirming the specific method strengthens your bullet points.',
    preparedOptions: [
      {
        id: 'opt-confirmed',
        label: 'Yes—I can confirm the method',
        userAnswer:
          'Automated Power BI churn reporting reduced computation time from 3 days to under 30 minutes for 50,000+ subscriber accounts.',
        preservesMissingMetric: false,
      },
      {
        id: 'opt-alt',
        label: 'Alternative result: query optimization',
        userAnswer:
          'Query optimization improved dashboard response times by 40% across production database clusters.',
        preservesMissingMetric: false,
      },
      {
        id: 'opt-skip',
        label: 'Skip question (leave as documented in CV)',
        userAnswer: '',
        preservesMissingMetric: true,
      },
    ],
  },
  positioningArchetypes: [
    {
      id: 'arch-a',
      badge: 'ARCHETYPE A · RECOMMENDED',
      icon: '📊',
      title: 'Operational BI Architect',
      subtitle: 'Lead with end-to-end dashboard architecture, data modeling, and reporting automation.',
      evidence:
        'Proven through Apex Analytics executive dashboards, DAX modeling, and Microsoft Power BI certification.',
      tradeOff: 'Emphasizes enterprise reporting and schema optimization over ad-hoc marketing analytics.',
    },
    {
      id: 'arch-b',
      badge: 'ARCHETYPE B',
      icon: '🤖',
      title: 'Analytics & Predictive Modeling Partner',
      subtitle: 'Highlight Python churn modeling alongside commercial business intelligence.',
      evidence:
        'Substantiated by Stanford continuing education and customer churn prediction engine project.',
      tradeOff: 'Frames you closer to a data scientist, requiring deep defense of statistical methodology.',
    },
    {
      id: 'arch-c',
      badge: 'ARCHETYPE C',
      icon: '⚙️',
      title: 'Full-Lifecycle Analytics Engineer',
      subtitle: 'Emphasize automated ETL pipelines and database schema design.',
      evidence: 'Anchored by Beacon Retail Group inventory feeds and multi-channel attribution pipeline.',
      tradeOff: 'Focuses on pipeline engineering rather than high-level business stakeholder reporting.',
    },
  ],
  stage2: {
    targetTitles: [
      {
        id: 'title-senior-data-analyst',
        title: 'Senior Data Analyst',
        tag: 'Exact title · Target job 1',
        subtitle: 'Highest direct alignment with Apex Analytics role, Microsoft Power BI certification, and UW Informatics degree.',
        fromStage1: 'Power BI dashboards · SQL modeling · Churn analysis',
        sourceRationale:
          'Matches the exact job title from Target Job 1 (Senior Data Analyst JD). Anchors candidate positioning in enterprise analytics and executive reporting.',
      },
      {
        id: 'title-lead-bi-analyst',
        title: 'Lead Business Intelligence Analyst',
        tag: 'Exact title · Target job 2',
        subtitle: 'Strong fit for executive reporting and cross-functional KPI dashboard leadership.',
        fromStage1: 'Executive KPI reporting · Cross-functional stakeholder alignment',
        sourceRationale:
          'Matches the exact job title from Target Job 2 (Lead BI Analyst JD). Focuses on dashboard architecture and cross-department leadership.',
      },
      {
        id: 'title-analytics-engineer',
        title: 'Senior Data Analyst / Analytics Engineer',
        tag: 'Combined from target jobs',
        subtitle: 'Synthesized hybrid · Emphasizes ETL data pipelines and schema modeling.',
        fromStage1: 'ETL pipelines · Relational schemas · Python modeling',
        sourceRationale:
          'Combines target titles to emphasize data engineering foundations alongside analytical insights.',
        isHybrid: true,
      },
    ],

    keywordFitItems: alexDefaultKeywords,
    singleRoleNotice:
      'This sample contains two roles. Supported keywords are allocated between Apex Analytics and Beacon Retail Group.',
  },
};


/**
 * Generate Multi-Role Experience Drafts for Alex Rivera (Step 3.1)
 */
export function generateAlexExperience(): RoleExperienceDraft[] {
  return [
    {
      roleId: 'role-apex-analytics',
      company: 'Apex Analytics',
      title: 'Senior Data Analyst',
      tenure: '2022 – Present · Full-time',
      isApproved: false,
      atomicSkillTags: ['Power BI', 'SQL', 'Data modeling', 'Executive reporting', 'Python'],
      bullets: [
        {
          id: 'apex-bullet-1',
          originalEvidence: 'CV: “Built Power BI dashboards tracking customer churn and revenue cohorts.”',
          draftText:
            'Architected automated Power BI executive reporting dashboards analyzing 50,000+ subscriber accounts, reducing monthly churn metric computation time from 3 days to under 30 minutes.',
          allocatedKeywords: ['Power BI', 'Executive reporting', 'SQL'],
          isEdited: false,
        },
        {
          id: 'apex-bullet-2',
          originalEvidence: 'CV: “Maintained relational data models and optimized SQL queries.”',
          draftText:
            'Redesigned core relational schemas and optimized complex SQL analytical queries across production database clusters, improving dashboard query response speeds by 40%.',
          allocatedKeywords: ['SQL', 'Data modeling'],
          isEdited: false,
        },
        {
          id: 'apex-bullet-3',
          originalEvidence: 'LinkedIn: “Weekly KPI alignment with VP of Operations and finance leaders.”',
          draftText:
            'Partnered with finance and customer success leadership to deliver weekly KPI insights, aligning revenue forecast models across three cross-functional departments.',
          allocatedKeywords: ['Executive reporting', 'Stakeholder communication'],
          isEdited: false,
        },
      ],
    },
    {
      roleId: 'role-beacon-retail',
      company: 'Beacon Retail Group',
      title: 'Business Intelligence Analyst',
      tenure: '2019 – 2022 · Full-time',
      isApproved: false,
      atomicSkillTags: ['ETL pipelines', 'SQL', 'Data quality & validation', 'Reporting automation'],
      bullets: [
        {
          id: 'beacon-bullet-1',
          originalEvidence: 'CV: “Developed automated data extraction scripts for inventory tracking.”',
          draftText:
            'Constructed automated ETL data pipelines integrating point-of-sale inventory tables with ERP reporting systems, eliminating manual spreadsheet consolidation for 14 retail locations.',
          allocatedKeywords: ['ETL pipelines', 'Reporting automation'],
          isEdited: false,
        },
        {
          id: 'beacon-bullet-2',
          originalEvidence: 'LinkedIn: “Monitored weekly retail data consistency and validated inventory figures.”',
          draftText:
            'Implemented automated data validation checks across daily transactional feeds, preventing revenue attribution discrepancies and maintaining 99.8% data integrity across financial audits.',
          allocatedKeywords: ['Data quality & validation', 'SQL'],
          isEdited: false,
        },
      ],
    },
  ];
}

/**
 * Generate Populated Education & Certifications for Alex Rivera (Step 3.2)
 * Accurately classified: 1 Degree, 1 Continuing Education Certificate, 1 Professional Certification
 */
export function generateAlexCredentials(): CredentialEntryDraft[] {
  return [
    {
      id: 'cred-degree-uw',
      classification: 'degree',
      institution: 'University of Washington',
      name: 'B.S. in Informatics',
      fieldOfStudy: 'Data Architecture & Quantitative Analytics',
      dateRange: '2015 – 2019',
      description:
        'Formal undergraduate program focused on relational database design, data structures, applied statistics, and empirical research methods.',
      atomicSkillTags: ['SQL', 'Data modeling', 'Statistics', 'Python', 'Relational Databases'],
      isApproved: false,
    },
    {
      id: 'cred-cert-stanford',
      classification: 'continuing_education',
      institution: 'Stanford Online',
      name: 'Continuing Education Certificate in Applied Data Science',
      fieldOfStudy: 'Predictive Modeling & Statistical Computing',
      dateRange: '2020',
      description:
        'Professional continuing education certificate covering practical machine learning foundations, predictive classification models, and advanced data visualization techniques.',
      atomicSkillTags: ['Predictive modeling', 'Machine learning', 'Data visualization'],
      isApproved: false,
    },
    {
      id: 'cred-cert-powerbi',
      classification: 'professional_certification',
      institution: 'Microsoft',
      name: 'Microsoft Certified: Power BI Data Analyst Associate',
      fieldOfStudy: 'Business Intelligence & Data Transformation',
      dateRange: 'Issued Mar 2023 · Does not expire',
      description:
        'Professional industry credential validating proficiency in DAX modeling, Power Query transformations, row-level security implementation, and interactive dashboard engineering.',
      verificationUrl:
        'https://learn.microsoft.com/en-us/credentials/certifications/power-bi-data-analyst-associate/',
      isVerificationPageOnly: true, // Labeled: Informational program page notice
      credentialId: 'CERT-PBI-884920', // Stored discretely
      atomicSkillTags: ['Power BI', 'DAX', 'Data transformation', 'Dashboard design', 'Business Intelligence'],
      isApproved: false,
    },
  ];
}

/**
 * Generate Standalone Projects for Alex Rivera (Step 3.3)
 */
export function generateAlexProjects(): ProjectEntryDraft[] {
  return [
    {
      id: 'proj-churn-engine',
      title: 'Retail Customer Churn Prediction Engine',
      dateRange: '2023',
      description:
        'Developed an end-to-end customer retention dashboard and logistic regression model analyzing 50,000+ subscription records to isolate top behavioral churn indicators and recommend targeted re-engagement campaigns.',
      projectUrl: 'https://github.com/example-demo/customer-churn-engine',
      isSampleLink: true, // Labeled: Sample demonstration link
      atomicSkillTags: ['Python', 'Power BI', 'SQL', 'Churn analysis', 'Predictive modeling'],
      isApproved: false,
    },
    {
      id: 'proj-attribution-pipeline',
      title: 'E-Commerce Multi-Channel Revenue Attribution Pipeline',
      dateRange: '2021',
      description:
        'Engineered an automated daily ETL pipeline combining Google Analytics session events and Stripe transaction logs, reducing marketing attribution reporting cycle time from 4 hours to 15 minutes.',
      projectUrl: 'https://github.com/example-demo/revenue-attribution-pipeline',
      isSampleLink: true, // Labeled: Sample demonstration link
      atomicSkillTags: ['ETL pipelines', 'SQL', 'Reporting automation', 'Data transformation'],
      isApproved: false,
    },
  ];
}

/**
 * Generate Skills Bank for Alex Rivera (Step 3.4)
 * Harvests genuine skills from Experience, Education, Certification, and Projects
 */
export function generateAlexSkillsBank(
  pinnedSkills: string[] = alexDefaultPinnedSkills,
  _keywordItems: KeywordFitItem[] = alexDefaultKeywords
): SkillCategoryGroup[] {
  // Harvested skill mapping with accurate provenance
  return [
    {
      id: 'cat-industry',
      label: 'Industry Knowledge',
      skills: [
        {
          id: 'sk-data-modeling',
          name: 'Data modeling',
          category: 'industry_knowledge',
          source: 'UW Informatics Degree + Apex Analytics schemas',
          isPinned: pinnedSkills.includes('Data modeling'),
          isIncluded: true,
        },
        {
          id: 'sk-churn',
          name: 'Churn analysis',
          category: 'industry_knowledge',
          source: 'Standalone Project · Customer churn engine',
          isPinned: pinnedSkills.includes('Churn analysis'),
          isIncluded: true,
        },
        {
          id: 'sk-predictive',
          name: 'Predictive modeling',
          category: 'industry_knowledge',
          source: 'Stanford Continuing Education Certificate',
          isPinned: pinnedSkills.includes('Predictive modeling'),
          isIncluded: true,
        },
        {
          id: 'sk-data-qual',
          name: 'Data quality & validation',
          category: 'industry_knowledge',
          source: 'Beacon Retail Group · Inventory feeds',
          isPinned: pinnedSkills.includes('Data quality & validation'),
          isIncluded: true,
        },
        {
          id: 'sk-bi',
          name: 'Business Intelligence',
          category: 'industry_knowledge',
          source: 'Microsoft Power BI Certification',
          isPinned: pinnedSkills.includes('Business Intelligence'),
          isIncluded: true,
        },
      ],
    },
    {
      id: 'cat-tools',
      label: 'Tools & Technologies',
      skills: [
        {
          id: 'sk-sql',
          name: 'SQL',
          category: 'tools_technologies',
          source: 'CV + Degree + Projects · Advanced joins & optimization',
          isPinned: pinnedSkills.includes('SQL'),
          isIncluded: true,
        },
        {
          id: 'sk-powerbi',
          name: 'Power BI',
          category: 'tools_technologies',
          source: 'Microsoft Certification + Apex Analytics',
          isPinned: pinnedSkills.includes('Power BI'),
          isIncluded: true,
        },
        {
          id: 'sk-python',
          name: 'Python',
          category: 'tools_technologies',
          source: 'Degree + Standalone Projects · Predictive modeling',
          isPinned: pinnedSkills.includes('Python'),
          isIncluded: true,
        },
        {
          id: 'sk-etl',
          name: 'ETL pipelines',
          category: 'tools_technologies',
          source: 'Beacon Retail Group + Attribution Project',
          isPinned: pinnedSkills.includes('ETL pipelines'),
          isIncluded: true,
        },
        {
          id: 'sk-dax',
          name: 'DAX',
          category: 'tools_technologies',
          source: 'Microsoft Power BI Certification',
          isPinned: pinnedSkills.includes('DAX'),
          isIncluded: true,
        },
      ],
    },
    {
      id: 'cat-interpersonal',
      label: 'Interpersonal Skills',
      skills: [
        {
          id: 'sk-exec-reporting',
          name: 'Executive reporting',
          category: 'interpersonal',
          source: 'Apex Analytics · Weekly VP reporting',
          isPinned: pinnedSkills.includes('Executive reporting'),
          isIncluded: true,
        },
        {
          id: 'sk-stakeholder',
          name: 'Stakeholder communication',
          category: 'interpersonal',
          source: 'Apex Analytics · Cross-functional alignment',
          isPinned: pinnedSkills.includes('Stakeholder communication'),
          isIncluded: true,
        },
      ],
    },
  ];
}

/**
 * Generate Grounded About Draft for Alex Rivera (Step 3.5)
 * Weaves verified education, certification, and projects into the narrative without invented claims.
 */
export function generateAlexAboutDraft(options: {
  angle: AboutAngleKey;
  customThesis?: string;
  lengthBracket: AboutLengthKey;
  anchorTitle: string;
}): AboutSectionDraft {
  const { angle, customThesis, lengthBracket, anchorTitle } = options;

  let hookParagraph = '';
  if (angle === 'custom_thesis' && customThesis && customThesis.trim()) {
    hookParagraph = `${customThesis.trim()} As a ${anchorTitle}, I translate complex transactional databases into high-impact operational dashboards.`;
  } else if (angle === 'operational_depth') {
    hookParagraph = `Senior data analyst specializing in end-to-end business intelligence architecture, automated ETL pipelines, and executive KPI reporting. With formal informatics training and hands-on modeling across 50,000+ customer records, I build analytics workflows that turn raw data into strategic clarity.`;
  } else if (angle === 'cross_functional') {
    hookParagraph = `Data analyst bridging the gap between technical data engineering and executive decision-making. Certified in Power BI and grounded in relational architecture, I partner with product, sales, and finance leaders to replace manual spreadsheets with real-time, automated reporting engines.`;
  } else {
    // hybrid_bridge
    hookParagraph = `Analytical strategist combining computer science informatics foundations with practical commercial reporting. I specialize in designing scalable SQL schemas and deploying predictive analytics that safeguard revenue and reduce executive reporting cycles.`;
  }

  const credentialsParagraph = `My analytical foundation is backed by a B.S. in Informatics from the University of Washington and a Microsoft Certified Power BI Data Analyst Associate credential. Through continuing education at Stanford Online in Applied Data Science, I combine traditional relational data modeling with modern predictive classification techniques.`;

  const projectsParagraph = `Key portfolio outcomes include developing an end-to-end customer churn prediction engine analyzing 50,000+ subscription accounts and engineering an automated multi-channel attribution pipeline that cut daily reporting latency from 4 hours to 15 minutes.`;

  let fullDraft = '';
  if (lengthBracket === 'concise') {
    fullDraft = `${hookParagraph}\n\n${credentialsParagraph}\n\n${projectsParagraph}`;
  } else if (lengthBracket === 'balanced') {
    fullDraft = `${hookParagraph}\n\n${credentialsParagraph}\n\nAt Apex Analytics, I lead executive dashboard development, engineering SQL data pipelines and DAX data models that cut churn analysis computation from 3 days to under 30 minutes. Previously at Beacon Retail Group, I automated multi-store inventory ETL feeds to maintain 99.8% data integrity across financial audits.\n\n${projectsParagraph}\n\nCore Competencies: SQL · Power BI (DAX) · Data Modeling · Python · ETL Pipelines · Predictive Modeling · Executive Reporting.`;
  } else {
    // deep
    fullDraft = `${hookParagraph}\n\n${credentialsParagraph}\n\nAt Apex Analytics, I architect automated Power BI reporting environments analyzing 50,000+ subscriber accounts, optimizing SQL database clusters to boost dashboard response speeds by 40% and delivering weekly operational insights to executive leadership. During my tenure at Beacon Retail Group, I built point-of-sale ETL pipelines eliminating manual consolidation across 14 retail branches and automated anomaly detection feeds.\n\n${projectsParagraph}\n\nTechnical Stack & Credentials:\n• Data Modeling & Querying: SQL, PostgreSQL, Relational Schema Architecture, Data Quality Assurance\n• Business Intelligence & Visualization: Power BI (DAX, Power Query), Executive KPI Dashboards\n• Scripting & Data Engineering: Python, Automated ETL Pipelines, Churn Modeling\n• Education: B.S. in Informatics (UW) · Stanford Online Applied Data Science Certificate · Microsoft Certified Power BI Analyst`;
  }

  return {
    angle,
    customThesis,
    lengthBracket,
    draftText: fullDraft,
    charCount: fullDraft.length,
    isEdited: false,
    isApproved: false,
  };
}

/**
 * Generate Headlines for Alex Rivera (Step 3.6)
 * Strictly starts with anchorTitle | ...
 */
export function generateAlexHeadlines(anchorTitle: string = 'Senior Data Analyst'): HeadlineOptionDraft[] {
  const options = [
    {
      id: 'hl-alex-1',
      anchorTitle,
      supportingWording: 'Power BI & SQL | Business Intelligence, Churn Analysis & Automated ETL Pipelines',
      headlineText: `${anchorTitle} | Power BI & SQL | Business Intelligence, Churn Analysis & Automated ETL Pipelines`,
      charCount: `${anchorTitle} | Power BI & SQL | Business Intelligence, Churn Analysis & Automated ETL Pipelines`.length,
    },
    {
      id: 'hl-alex-2',
      anchorTitle,
      supportingWording: 'Data Modeling, Executive KPI Dashboards & Predictive Analytics | Certified Power BI Analyst',
      headlineText: `${anchorTitle} | Data Modeling, Executive KPI Dashboards & Predictive Analytics | Certified Power BI Analyst`,
      charCount: `${anchorTitle} | Data Modeling, Executive KPI Dashboards & Predictive Analytics | Certified Power BI Analyst`.length,
    },
    {
      id: 'hl-alex-3',
      anchorTitle,
      supportingWording: 'Informatics (UW) | Relational Database Architecture & Automated Revenue Attribution',
      headlineText: `${anchorTitle} | Informatics (UW) | Relational Database Architecture & Automated Revenue Attribution`,
      charCount: `${anchorTitle} | Informatics (UW) | Relational Database Architecture & Automated Revenue Attribution`.length,
    },
  ];

  return options;
}

/**
 * Generate complete approved Stage 4 baseline payload for Alex Rivera
 */
export function generateAlexStage4Payload(): Stage4Payload {
  const allCreds = generateAlexCredentials();
  const edu = allCreds.filter((c) => c.classification === 'degree').map((c) => ({ ...c, isApproved: true }));
  const certs = allCreds.filter((c) => c.classification !== 'degree').map((c) => ({ ...c, isApproved: true }));
  const exp = generateAlexExperience().map((r) => ({ ...r, isApproved: true }));
  const projs = generateAlexProjects().map((p) => ({ ...p, isApproved: true }));
  const headlines = generateAlexHeadlines('Senior Data Analyst');
  const about = generateAlexAboutDraft({ angle: 'operational_depth', lengthBracket: 'balanced', anchorTitle: 'Senior Data Analyst' });
  const skills = generateAlexSkillsBank();
  const pinned: KeywordFitItem[] = [
    {
      id: 'pin-1',
      keyword: 'SQL Optimization',
      category: 'direct_proof',
      provenance: 'Source-backed',
      sourceEvidence: 'Resume: Reduced query runtimes across data warehouse',
      isIncluded: true,
      priority: 'lead',
      isPinned: true,
    },
    {
      id: 'pin-2',
      keyword: 'Executive Dashboards',
      category: 'direct_proof',
      provenance: 'Source-backed',
      sourceEvidence: 'Resume: Designed automated Power BI executive suites',
      isIncluded: true,
      priority: 'lead',
      isPinned: true,
    },
    {
      id: 'pin-3',
      keyword: 'Cross-Functional Strategy',
      category: 'transferable',
      provenance: 'User-confirmed',
      sourceEvidence: 'Clarification: Aligned reporting across ops and finance',
      isIncluded: true,
      priority: 'lead',
      isPinned: true,
    },
  ];

  return {
    scenarioId: 'alex',
    anchorTitle: 'Senior Data Analyst',
    headline: headlines[0],
    aboutDraft: { ...about, isApproved: true },
    experienceRoles: exp,
    educationEntries: edu,
    certificationEntries: certs,
    projects: projs,
    skillCategories: skills,
    pinnedSkills: pinned,
    keywordItems: pinned,
    approvals: {
      experienceApproved: true,
      educationApproved: true,
      certificationsApproved: true,
      projectsApproved: true,
      skillsBankApproved: true,
      aboutApproved: true,
      headlineApproved: true,
    },
  };
}

/**
 * Generate unapproved Stage 4 payload for Alex Rivera.
 * Used for direct route navigation and non-dev environments to ensure approvals are never fabricated.
 */
export function generateAlexUnapprovedStage4Payload(): Stage4Payload {
  const allCreds = generateAlexCredentials();
  const edu = allCreds.filter((c) => c.classification === 'degree').map((c) => ({ ...c, isApproved: false }));
  const certs = allCreds.filter((c) => c.classification !== 'degree').map((c) => ({ ...c, isApproved: false }));
  const exp = generateAlexExperience().map((r) => ({ ...r, isApproved: false }));
  const projs = generateAlexProjects().map((p) => ({ ...p, isApproved: false }));
  const headlines = generateAlexHeadlines('Senior Data Analyst');
  const about = generateAlexAboutDraft({ angle: 'operational_depth', lengthBracket: 'balanced', anchorTitle: 'Senior Data Analyst' });
  const skills = generateAlexSkillsBank();
  const pinned: KeywordFitItem[] = [
    {
      id: 'pin-1',
      keyword: 'SQL Optimization',
      category: 'direct_proof',
      provenance: 'Source-backed',
      sourceEvidence: 'Resume: Reduced query runtimes across data warehouse',
      isIncluded: true,
      priority: 'lead',
      isPinned: true,
    },
    {
      id: 'pin-2',
      keyword: 'Executive Dashboards',
      category: 'direct_proof',
      provenance: 'Source-backed',
      sourceEvidence: 'Resume: Designed automated Power BI executive suites',
      isIncluded: true,
      priority: 'lead',
      isPinned: true,
    },
    {
      id: 'pin-3',
      keyword: 'Cross-Functional Strategy',
      category: 'transferable',
      provenance: 'User-confirmed',
      sourceEvidence: 'Clarification: Aligned reporting across ops and finance',
      isIncluded: true,
      priority: 'lead',
      isPinned: true,
    },
  ];

  return {
    scenarioId: 'alex',
    anchorTitle: 'Senior Data Analyst',
    headline: headlines[0],
    aboutDraft: { ...about, isApproved: false },
    experienceRoles: exp,
    educationEntries: edu,
    certificationEntries: certs,
    projects: projs,
    skillCategories: skills,
    pinnedSkills: pinned,
    keywordItems: pinned,
    approvals: {
      experienceApproved: false,
      educationApproved: false,
      certificationsApproved: false,
      projectsApproved: false,
      skillsBankApproved: false,
      aboutApproved: false,
      headlineApproved: false,
    },
  };
}


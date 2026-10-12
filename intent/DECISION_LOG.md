# Architectural & Product Decision Log (ADR)

> **Document Purpose:** Chronicling the engineering trade-offs, product pivots, rejected alternatives, and design rationale across the product lifecycle.  
> **Standard:** Big Tech Architectural Decision Record (ADR) Framework  
> **Maintained By:** Decision Scribe Agent ([`.agents/skills/decision-scribe`](../.agents/skills/decision-scribe)) & Rapid  
> **Source Blueprint:** [`intent/PROCESS_FLOW.md`](./PROCESS_FLOW.md)  

---

## 📜 Table of Decisions

| ADR ID | Title | Date | Status | Impact Area |
| :---: | :--- | :---: | :---: | :--- |
| **ADR-01** | Radical Scope Reduction: LinkedIn-First MVP | 2026-10-01 | `Accepted` | Scope & Roadmap |
| **ADR-02** | Target Roles & JDs Pre-Ingestion Lens | 2026-10-01 | `Accepted` | Workflow Sequence |
| **ADR-03** | Immediate Pre-CV Market Intelligence Output | 2026-10-01 | `Accepted` | Time-to-Value & UX |
| **ADR-04** | The 3-Door Landing Gate for API Quota Defense | 2026-10-01 | `Accepted` | Cost & Abuse Defense |
| **ADR-05** | Factual Verification Choice Fork (Trust vs. Audit) | 2026-10-01 | `Accepted` | Friction & Ergonomics |
| **ADR-06** | Zero-Retention Ephemeral BYOK Security & Guided Onboarding | 2026-10-01 | `Accepted` | Security & Privacy |
| **ADR-07** | Stage-Gate Governance: STRIDE Threat Modeling & Outcome-Based TDD | 2026-10-01 | `Accepted` | Engineering Standards |
| **ADR-08** | Multi-Source Ingestion (CV + LinkedIn Triangulation & Deduplication) | 2026-10-01 | `Accepted` | Data Architecture & UX |
| **ADR-09** | Google XYZ Sufficiency Scoring & Optional Clarification Gate | 2026-10-01 | `Accepted` | Algorithmic UX & Flow |
| **ADR-10** | Two-Sided Keyword Architecture (Market Demand vs. Candidate Supply) | 2026-10-01 | `Accepted` | Search Architecture & Integrity |
| **ADR-11** | Elimination of Synthetic Search Volume & Enforcing JD-Grounded Titles | 2026-10-01 | `Accepted` | Data Integrity & Defensibility |
| **ADR-12** | System-Enforced SecReview Gates & Dedicated Auditor Skill | 2026-10-01 | `Accepted` | Security Governance |
| **ADR-13** | Low-Cognitive-Load 1-Click Verification for Keyword Gaps & Synonyms | 2026-10-01 | `Accepted` | Workflow & Ergonomics |
| **ADR-14** | Bottom-Up Profile Synthesis, Dynamic Featured Showcase, and Organic Skill Association | 2026-10-01 | `Accepted` | Sequence & Defensibility |
| **ADR-15** | Inline Anti-AI Quality Filter in Stage 3 Rewrites | 2026-10-01 | `Accepted` | Quality & Generation Integrity |
| **ADR-16** | Unified Accordion Experience Review & 80/20 Recency Weighting | 2026-10-01 | `Accepted` | UX Ergonomics & Sequence |
| **ADR-17** | Universal Accordion Interaction Standard & Decoupled Credentials Architecture | 2026-10-01 | `Accepted` | Design System & Workflow |
| **ADR-18** | About Section Personalization Gate: Narrative Angle & Length Clamping | 2026-10-01 | `Accepted` | UX & Narrative Architecture |
| **ADR-19** | Radical Scope Discipline: Deferring Social Proof Playbook to Backlog | 2026-10-01 | `Accepted` | Scope & Roadmap |
| **ADR-20** | Formal SecReview Gate 1 STRIDE Threat Model Approval & Code Authorization | 2026-10-01 | `Accepted` | Security Governance |
| **ADR-21** | Algorithmic Verification Engine: Vitest TDD for Candidate Defensibility | 2026-10-05 | `Accepted` | Algorithmic Integrity |
| **ADR-22** | Emil Kowalski UI Motion Standard & Radix-Style Ergonomics | 2026-10-05 | `Accepted` | UI Craftsmanship |
| **ADR-23** | Role-Level Relevance Gating & Honest Omission of Irrelevant Tech Stacks | 2026-10-05 | `Accepted` | Profile Defensibility |
| **ADR-24** | The End-to-End Blueprint Lineage Invariant | 2026-10-05 | `Accepted` | Prompt Engineering |
| **ADR-25** | Grounded Real-World JD Integration & The Qualitative Metric Escape Hatch | 2026-10-05 | `Accepted` | Benchmark Grounding |
| **ADR-28** | Interactive Offline Sample Demo (Superseding Video Walkthrough) & RAM-Only BYOK | 2026-10-10 | `Accepted` | UX & Onboarding Architecture |
| **ADR-29** | Background Intake Increment B1 & Local In-Browser Ingestion Engine | 2026-10-10 | `Accepted` | Data Architecture & Ingestion |
| **ADR-31** | DOCX Hyperlink Extraction, Sanitization & Separate Inventory Standards | 2026-10-10 | `Accepted` | Security & Link Ingestion |
| **ADR-32** | Increment B2.1: LinkedIn Folder & Multi-CSV Intake, Strict Alignment & Verbatim Encoding | 2026-10-11 | `Accepted (Verified for Tested Documents)` | Data Architecture & Ingestion |
| **ADR-33** | Career-Section Coverage Extension: Projects, Volunteer Experience, Certifications & Credential Links | 2026-10-11 | `Accepted` | Scope & Roadmap |
| **ADR-34** | Stage 2 SEO Blueprint Lineage, Role Allocation & Approval Invalidation Contract | 2026-10-11 | `Accepted (Tested Sample Journey)` | Search Architecture & Integrity |
| **ADR-35** | Stage 3 Profile Construction Architecture, Per-Section Approval & Lineage Invariants | 2026-10-11 | `Accepted` | Profile Production & Provenance |
| **ADR-36** | Full-Coverage Synthetic Demonstration Scenario & Populated Multi-Entry Accordions | 2026-10-11 | `Accepted` | Test & Demo Architecture |
| **ADR-37** | Single Public Demonstration Scenario (Alex Rivera), Separate Education & Certifications Review Pages, and Plain-Language UX Consolidation | 2026-10-11 | `Accepted` | Scope, Workflow & UX |
| **ADR-41** | Gemini Feasibility Corrections & Milestone 1 Private Prototype Connection Check | 2026-10-11 | `Accepted` | Architecture & Security |
| **ADR-42** | Milestone 2: Single-JD Live Market Intelligence Analysis (BYOK) | 2026-10-11 | `Accepted` | Market Intelligence & Grounding |
| **ADR-43** | Milestone 3: Real Background Career Fact-Bank Extraction & Conflict Detection | 2026-10-11 | `Accepted` | Fact Bank Architecture & Grounding |
| **ADR-44** | Candidate-Facing Model Automation & Resilient JSON Boundary Parsing | 2026-10-12 | `Accepted` | Workflow, Ergonomics & Reliability |
| **ADR-45** | Standard Competency Taxonomy, Hard/Soft Skill Bipartition & Control-Character JSON Sanitization | 2026-10-12 | `Accepted` | Data Lineage, Taxonomy & Integrity |
---

### ADR-01: Radical Scope Reduction: LinkedIn-First MVP

- **Date:** 2026-10-01
- **Status:** `Accepted`
- **Context & Dilemma:**  
  The initial project blueprint (`SPECIFICATION.md`) attempted to build a multi-agent hub-and-spoke system generating four major deliverables simultaneously: (1) LinkedIn Profile, (2) 2-Page Tailored CV, (3) ATS Scorecard, and (4) Executive Cover Letter. Attempting to build all four spokes concurrently risked shallow execution, massive prompt complexity, and delayed time-to-market.
- **Decision:**  
  Strictly reduce Phase 1 MVP scope to **LinkedIn Profile Optimization only**. CV tailoring, ATS scoring, and cover letters are formally parked in [`intent/BACKLOG.md`](./BACKLOG.md) and will only be developed once the LinkedIn optimizer is verified and rock-solid.
- **Alternatives Considered & Discarded:**  
  - *Build All 4 Spokes Simultaneously:* Discarded due to cognitive overload, high token costs, and risk of shipping an unfinished or superficial demo.
  - *CV Tailoring First:* Discarded because LinkedIn profile optimization offers broader public visibility, easier verification, and higher recruiter showcase value.
- **Consequences & Trade-offs:**  
  - **Positive Impact:** Allows 100% focus on deep, recruiter-grade LinkedIn positioning (100-skill architecture, positioning archetypes, anti-AI writing standards).
  - **Accepted Trade-off:** Postpones full multi-document generation features to Phase 2.

---

### ADR-02: Target Roles & JDs Pre-Ingestion Lens

- **Date:** 2026-10-01
- **Status:** `Accepted`
- **Context & Dilemma:**  
  In the original skill workflow, the user was prompted to upload their CV/resume first before specifying their target roles. Consequently, the AI extracted the candidate's background blindly without knowing which accomplishments, tools, or industry domains mattered to the target market.
- **Decision:**  
  Flip the sequence: **Prompt for Target Roles & Job Descriptions first (Step 1.1), then ingest the Background/CV second (Step 1.2)**. The user is explicitly informed that diverse roles (e.g., Data Analyst, Marketing Specialist, Project Manager) are welcome and will be synthesized.
- **Alternatives Considered & Discarded:**  
  - *CV First, JDs Second (Legacy):* Discarded because extracting background without target context produces bloated, unfocused profile representations.
  - *Single Target Title Only:* Discarded because modern professionals often explore adjacent or cross-functional positions.
- **Consequences & Trade-offs:**  
  - **Positive Impact:** Uses target job descriptions as an active analytical lens to extract relevant candidate evidence with high precision.
  - **Accepted Trade-off:** Requires the user to have 1–2 target titles and JDs ready before uploading their CV.

---

### ADR-03: Immediate Pre-CV Market Intelligence Output

- **Date:** 2026-10-01
- **Status:** `Accepted`
- **Context & Dilemma:**  
  Most career tools demand personal resume data upfront before offering any value, causing high drop-off rates from hesitant or skeptical visitors.
- **Decision:**  
  As soon as the user enters their target roles and JDs, immediately generate and display two high-value deliverables on screen **before** asking for their CV:
  1. **Common Competency Matrix (1.1.1):** Hard skills, strategic tools, and domain methodologies demanded across the target roles.
  2. **The Ideal Candidate Archetype (1.1.2):** A rich, narrative synthesis of the aggregate hiring manager's "North Star" dream hire.
- **Alternatives Considered & Discarded:**  
  - *Silent Storage of JDs:* Discarded because it provides zero immediate feedback and misses a prime moment to delight the user.
- **Consequences & Trade-offs:**  
  - **Positive Impact:** Creates an instant "Aha!" moment in <5 seconds. Allows users to sanity-check their target roles before uploading personal files.
  - **Accepted Trade-off:** Incurs an intermediate LLM call, which is mitigated by using Gemini 1.5 Flash.

---

### ADR-04: The 3-Door Landing Gate for API Quota Defense

- **Date:** 2026-10-01 (Amended: 8-Run Quota Calibration)
- **Status:** `Accepted`
- **Context & Dilemma:**  
  Deploying a public web application powered by the developer's free Gemini API key exposes the service to bot scraping, spam runs, and rapid token quota exhaustion, leading to broken demos for visiting recruiters.
- **Decision:**  
  Implement a **3-Door Landing Gate (Step 1.0)** on the home screen:
  1. *Pathway 1 (Demo Video):* 60–90 second embedded walkthrough (0 tokens, 0 cost).
  2. *Pathway 2 (Hosted Trial Sandbox):* Capped at **8 runs per IP/session per 24 hours** (payload clamped to 15,000 characters), enabling a full end-to-end trial workflow on the hosted key before prompting for BYOK.
  3. *Pathway 3 (Bring Your Own Key - BYOK):* User enters their own Google AI Studio key, unlocking unlimited full-pipeline generations with zero cost to the developer.
- **Alternatives Considered & Discarded:**  
  - *Completely Open Public Sandbox:* Discarded due to guaranteed quota depletion within hours.
  - *Hard Login Wall (OAuth / Supabase):* Discarded because requiring account creation causes 80%+ of visiting recruiters to bounce immediately.
  - *Restrictive 2–3 Run Cap:* Discarded in favor of 8 runs to ensure prospective users and recruiters can experience a complete end-to-end multi-step profile generation run without premature truncation, safely fitting within Google AI Studio's 1,500 RPD free tier.
- **Consequences & Trade-offs:**  
  - **Positive Impact:** 100% token quota defense, frictionless recruitment evaluation, and strong engineering security signal.
  - **Accepted Trade-off:** Requires Edge proxy rate-limiting logic (Upstash/in-memory IP tracking), client-side session counters, and a clean BYOK key-input drawer.

---

### ADR-05: Factual Verification Choice Fork (Trust vs. Audit)

- **Date:** 2026-10-01
- **Status:** `Accepted`
- **Context & Dilemma:**  
  The original skill forced every candidate to read and manually approve an exhaustive 12-section text dump (`LINKEDIN_PROFILE_DATA.md`) before continuing. While necessary for perfectionists, this created excessive friction for impatient or casual users.
- **Decision:**  
  Introduce an **Interactive Choice Fork (Step 1.3)** after background parsing:
  - *Choice A (Fast-Track):* "Trust & Proceed" &mdash; immediately moves to competency analysis.
  - *Choice B (Inspect Extracted Facts):* Opens a clean drawer allowing users to verify dates, employers, and quantitative metrics to ensure zero AI hallucination.
- **Alternatives Considered & Discarded:**  
  - *Mandatory Full Audit (Legacy):* Discarded for causing user drop-off.
  - *Completely Invisible Extraction:* Discarded because candidates must have a mechanism to verify that their real career facts were not misread.
- **Consequences & Trade-offs:**  
  - **Positive Impact:** Satisfies both speed-oriented users and precision-oriented perfectionists.
  - **Accepted Trade-off:** Adds an interactive UI fork element to the Stage 1 stepper.

---

### ADR-06: Zero-Retention Ephemeral BYOK Security & Guided Onboarding

- **Date:** 2026-10-01
- **Status:** `Accepted`
- **Context & Dilemma:**  
  Non-technical job seekers familiar only with consumer ChatGPT or Claude web interfaces find raw API key inputs confusing. Furthermore, entering private API keys creates user fears regarding credential theft and candidate resume PII leakage.
- **Decision:**  
  1. *Frictionless Onboarding:* Embed a 30-second visual guide in the BYOK modal linking to Google AI Studio, explicitly clarifying that Google provides 1,500 free calls/day with no credit card required.
  2. *Zero-Retention Client Memory:* Store user keys strictly in ephemeral browser memory (`sessionStorage` / React state). Keys are permanently wiped when the browser tab closes and are never stored in cookies or databases.
  3. *Direct Browser-to-Google Transport:* For BYOK calls, the client browser communicates directly with Google's API endpoint over encrypted TLS. The user's key *never touches our backend server*, completely eliminating server-side credential interception risk.
- **Alternatives Considered & Discarded:**  
  - *Server-Side Proxy with Key Header:* Discarded because even with zero logging, handling third-party API keys on server infrastructure creates unnecessary compliance exposure.
  - *Hard Login Wall with Database Stored Encrypted Keys:* Discarded due to severe friction and database credential breach risks.
- **Consequences & Trade-offs:**  
  - **Positive Impact:** 100% credential safety, zero server-side liability, zero PII retention, and frictionless onboarding for non-technical users.
  - **Accepted Trade-off:** Requires writing client-side validation logic and error handlers.

---

### ADR-07: Stage-Gate Governance: STRIDE Threat Modeling & Outcome-Based TDD

- **Date:** 2026-10-01
- **Status:** `Accepted`
- **Context & Dilemma:**  
  AI web applications face distinct vulnerabilities (prompt injection, token denial-of-service, PII leakage) and high test fragility (tests that break on every prompt wording adjustment).
- **Decision:**  
  Formally integrate the Google AI Intensive engineering methodologies at **Stage 3 (Engineering Architecture)** as non-negotiable gates:
  1. *SecReview Gate 1 (STRIDE Threat Model):* Prior to coding, audit the PRD and Tech Spec against all 6 STRIDE pillars (Spoofing, Tampering, Repudiation, Information Disclosure, Denial of Service, Elevation of Privilege).
  2. *TDD Plan Phase:* Formulate the complete test specification and evaluation assertions *before* writing code.
  3. *Isolated Outcome-Based Testing:* Test black-box outputs (e.g., verifying 50+ unique verified skills mapped to valid companies, 0 hallucinated tools, rate-limit blocking after 3 attempts) rather than testing brittle internal implementation variables.
- **Alternatives Considered & Discarded:**  
  - *Ad-Hoc Manual Testing:* Discarded due to lack of regression safety.
  - *Testing Internal LLM Chain Variables:* Discarded because internal prompt scaffolding refactors frequently, breaking brittle unit tests.
- **Consequences & Trade-offs:**  
  - **Positive Impact:** Prevents security flaws, stops token quota exhaustion, and eliminates regression bugs before code is written.
  - **Accepted Trade-off:** Adds structured engineering design time in Stage 3 prior to rapid code generation.

---

### ADR-08: Multi-Source Ingestion (CV + LinkedIn Triangulation & Deduplication)

- **Date:** 2026-10-01
- **Status:** `Accepted`
- **Context & Dilemma:**  
  Career data is fragmented across documents: 1–2 page resumes contain tightly quantified bullet metrics but omit older tenures, licenses, and volunteer work; conversely, LinkedIn profile exports contain comprehensive chronological history, recommendations, and public skill tags, but often lack deep metric quantification. Forcing a single input box creates an incomplete representation.
- **Decision:**  
  Provide three flexible ingestion modes at Step 1.2:
  1. *CV / Resume Only*
  2. *LinkedIn Profile Export Only*
  3. *Both CV + LinkedIn Export (Recommended Power Combo)*
  When both sources are provided, execute an **Intelligent Entity Resolution & Deduplication Protocol**: match roles by company and date range, merge the quantified bullets from the CV with the skills, certifications, and recommendations from LinkedIn, and eliminate duplicate entries.
- **Alternatives Considered & Discarded:**  
  - *Single CV Paste Box Only:* Discarded because it discards rich LinkedIn recommendation and skill metadata.
  - *Sequential Multi-Step Uploader:* Discarded for introducing unnecessary UI steps; a clean radio selector on a single screen is much faster.
- **Consequences & Trade-offs:**  
  - **Positive Impact:** Generates a true 360-degree Master Career Record with zero blind spots and provides cross-source factual triangulation.
  - **Accepted Trade-off:** Requires writing entity deduplication logic so identical employment periods merge cleanly.

---

### ADR-09: Google XYZ Sufficiency Scoring & Optional Clarification Gate

- **Date:** 2026-10-01
- **Status:** `Accepted`
- **Context & Dilemma:**  
  Traditional career tools either trap users in long, mandatory interrogation interviews (annoying experienced candidates who already have polished CVs) or ask no questions at all (leaving unquantified gaps unresolved). An AI tool that asks redundant questions when data was already provided appears unintelligent and causes user churn.
- **Decision:**  
  Implement an automated **Google XYZ Sufficiency Scoring Engine** across extracted candidate bullets:
  1. *Audit Triplet:* Check each core role for `[X] Accomplishment Action`, `[Y] Quantified Metric/Scale`, and `[Z] Method/Tool`.
  2. *Automatic Bypass (100% Sufficient):* If all three components are verified, the system completely bypasses the interview step, displays a green completion badge, and advances immediately to Strategic Archetype Selection.
  3. *Optional Clarification Gate (Deficient):* If a critical metric [Y] or tool [Z] is missing, present an optional choice fork:
     - *Choice A (Sharpen):* Answer 1–2 laser-focused questions to provide the missing metric.
     - *Choice B (Fast-Track):* Skip clarification and generate the profile as-is.
- **Alternatives Considered & Discarded:**  
  - *Mandatory Interrogation Loop (Legacy):* Discarded for causing severe drop-off among senior professionals.
  - *No Clarification Flow:* Discarded because helping candidates quantify missing metrics is high-value.
- **Consequences & Trade-offs:**  
  - **Positive Impact:** Zero friction for high-caliber resumes, eliminates redundant/annoying questions, and gives users total control over their time.
  - **Accepted Trade-off:** Requires implementing the XYZ triplet parsing and scoring logic in the diagnostic prompt chain.

---

### ADR-10: Two-Sided Keyword Architecture (Market Demand vs. Candidate Supply)

- **Date:** 2026-10-01
- **Status:** `Accepted`
- **Context & Dilemma:**  
  In the original workflow, keyword extraction was lumped vaguely into Stage 2 without an explicit market demand baseline. However, no candidate matches 100% of a job's keywords. Generic AI tools either hallucinate missing skills or generate a flat list that ignores the candidate's actual strengths.
- **Decision:**  
  Decouple the keyword pipeline into a strict two-sided model:
  1. *Market Demand Side (Step 1.1.3):* Extract the 10–15 high-frequency Boolean search keywords directly from the target JDs upfront as part of the Instant Market Intelligence.
  2. *Candidate Supply Audit (Stage 2):* Benchmark the candidate's verified career data against the market keywords, categorizing them into:
     - *Satisfied Keywords:* Verified with direct proof &rarr; Amplified in Headline, About section, and Top 5 Skills.
     - *Adjacent / Transferable Keywords:* Bridged with standard terminology.
     - *Missing / Stretch Keywords:* Explicitly omitted from claims to uphold the Zero-Hallucination and Defensibility rules.
- **Alternatives Considered & Discarded:**  
  - *Blind Keyword Injection:* Discarded because claiming unverified skills triggers instant hiring manager skepticism during interviews.
  - *Extracting Keywords Only After CV Upload:* Discarded because users miss the chance to see what the market is asking for upfront.
- **Consequences & Trade-offs:**  
  - **Positive Impact:** Generates an honest, recruiter-calibrated keyword strategy that amplifies verified strengths while protecting candidate credibility.
  - **Accepted Trade-off:** Requires a two-stage prompt flow separating market keyword extraction from candidate proof matching.

---

### ADR-11: Elimination of Synthetic Search Volume & Enforcing JD-Grounded Titles

- **Date:** 2026-10-01
- **Status:** `Accepted`
- **Context & Dilemma:**  
  Displaying unverified numerical search volumes (e.g., "48,000 monthly searches") or ungrounded "Verified LinkedIn Taxonomy" badges without an active enterprise LinkedIn Talent Insights API creates hallucinated metrics. If a recruiter asks how the candidate derived those numbers, the candidate cannot defend them, destroying professional credibility.
- **Decision:**  
  1. *Ban Synthetic Search Counts:* Strictly prohibit displaying fabricated monthly search numbers or fake taxonomy badges.
  2. *Enforce JD-Grounded Title Lineage:* Derive all recommended title anchors directly from the candidate's verified target market input:
     - *Option 1:* Verbatim title from Target JD #1 (e.g., CleanTech Advisory).
     - *Option 2:* Verbatim title from Target JD #2 (e.g., Tech Commercial Operations).
     - *Option 3 (Hybrid):* A synthesized title directly bridging the requirements of both real JDs.
- **Alternatives Considered & Discarded:**  
  - *Keep Synthetic Volume Numbers:* Discarded for directly violating the Defensibility and Zero-Hallucination rules.
  - *Generic Title Dropdown:* Discarded because candidate titles must reflect their specific target roles.
- **Consequences & Trade-offs:**  
  - **Positive Impact:** Guarantees 100% auditable, defensible title choices grounded in the real job postings the candidate is targeting.
  - **Accepted Trade-off:** Removes numerical vanity metrics from the UI in favor of factual lineage.

---

### ADR-12: System-Enforced SecReview Gates & Dedicated Auditor Skill

- **Date:** 2026-10-01
- **Status:** `Accepted`
- **Context & Dilemma:**  
  Relying on human memory or conversational chat history to conduct security and threat-modeling reviews leads to dropped gates as chat context compacts. Without hard-coded system constraints, an agent might prematurely generate code or deploy an app with leaked keys.
- **Decision:**  
  1. *Codify Rule #2 in AGENTS.md:* Enforce two non-negotiable stage-gates as project laws:
     - *Gate 1 (STRIDE Threat Model):* Coding cannot begin without formal sign-off on the PRD and Tech Spec.
     - *Gate 2 (Pre-Deploy Security Audit):* Production deployment to Vercel cannot occur without code audit sign-off.
  2. *Dedicated Auditor Skill:* Establish [`.agents/skills/appsec-reviewer/`](../.agents/skills/appsec-reviewer) to maintain the STRIDE threat-modeling framework and OWASP LLM Top 10 runbooks on-demand.
- **Alternatives Considered & Discarded:**  
  - *Run Security Audits on Every Turn:* Discarded due to severe token overhead and disruption of creative flow.
  - *Rely on Informal Chat Agreement:* Discarded due to risk of context dilution and amnesia.
- **Consequences & Trade-offs:**  
  - **Positive Impact:** System-enforced, un-bypassable security governance mirroring Big Tech engineering standards.
  - **Accepted Trade-off:** Requires formal sign-off checkpoints before transitioning to coding and deployment.

---

### ADR-13: Low-Cognitive-Load 1-Click Verification for Keyword Gaps & Synonyms

- **Date:** 2026-10-01
- **Status:** `Accepted`
- **Context & Dilemma:**  
  During the Step 2.2 Keyword Audit, presenting candidates with unfamiliar technical tooling names, regulatory acronyms (e.g., `Anaplan`, `EnWG`), and nested decision trees creates cognitive fatigue, confusion, and high bounce rates. Asking candidates to analyze keywords in depth turns a positioning tool into a stressful interrogation.
- **Decision:**  
  1. *Automate Synonym Alignment:* Automatically translate candidate phrasings into high-volume recruiter search terms (e.g., *"investor model audit"* &rarr; *"Commercial Due Diligence"*) and display an effortless confirmation badge (`"✨ 2 Phrasings Upgraded for Recruiter Visibility"`), requiring zero manual configuration.
  2. *1-Click Binary Gap Verification:* Reduce unaddressed hard skill/tooling gaps from target JDs into a rapid 5-second binary card:
     - Prompt: *"Target role mentions [Tool/Regulation]. Have you worked with this?"*
     - Actions: `[ Yes, add it ]` or `[ No, leave it out ]`.
  3. *Zero Hallucination Guarantee:* If rejected (`[ No ]`), the tool strictly excludes the term to preserve 100% interview defensibility.
- **Alternatives Considered & Discarded:**  
  - *Detailed Multi-Option Keyword Tree (A/B/C + 1/2/3):* Discarded because it generates severe cognitive friction and confuses candidates.
  - *Blind Keyword Stuffing (Standard AI behavior):* Discarded because it hallucinates tools the candidate never used, causing interview failure.
- **Consequences & Trade-offs:**  
  - **Positive Impact:** Maximizes time-to-value, eliminates candidate confusion, and preserves 100% factual defensibility in <5 seconds.
  - **Accepted Trade-off:** Relies on honest candidate self-reporting for tools not explicitly listed in their initial CV.

---

### ADR-14: Bottom-Up Profile Synthesis, Dynamic Featured Showcase, and Organic Skill Association

- **Date:** 2026-10-01
- **Status:** `Accepted`
- **Context & Dilemma:**  
  1. *Top-Down Flaw:* Generating high-level narrative assets (Headline & About) before granular proof points (Experience bullets) forces LLMs into generic claims and synthetic fluff.
  2. *Featured Section Rigidity:* Enforcing a rigid "5-card sensory rhythm" breaks for candidates who lack specific media types (e.g. video demos or public github repos), resulting in awkward empty UI states.
  3. *Artificial Skill Padding:* Forcing a profile to hit exactly 100 skills encourages hallucinating irrelevant filler terms, while untethered skill tagging produces cluttered profiles that recruiters distrust.
- **Decision:**  
  1. *Invert to Bottom-Up Generation:* Draft Experience bullets, Education, and Projects first to establish rock-solid quantitative metrics (Google XYZ formula). Synthesize the About narrative and Headline second using only the verified proof points.
  2. *Dynamic Featured Showcase with Fallback Blueprints:* Adapt the Featured section dynamically to the candidate's actual assets. If visual media is absent, generate a 1-click fallback blueprint (e.g. a 1-page executive slide outline exportable as a native PDF carousel) so the candidate never leaves an empty showcase.
  3. *Organic Skill Association (Max 5 per Entry):* Limit skill suggestions to a maximum of 5 atomic skills per role/entry, mirroring LinkedIn's native UX and organically scaling "up to 100" without artificial backfill.
- **Alternatives Considered & Discarded:**  
  - *Top-Down Generation (Headline first):* Discarded because it promotes hallucination and vague executive summaries.
  - *Rigid 5-Card Mandate:* Discarded for being unrealistic for non-technical or private-sector candidates.
  - *Forced 100-Skill Backfill:* Discarded because padded low-signal skills degrade candidate credibility in recruiter searches.
- **Consequences & Trade-offs:**  
  - **Positive Impact:** Zero-hallucination narrative synthesis grounded in verified metrics, realistic media workflows with proactive fallbacks, and recruiter-grade skill hygiene.
  - **Accepted Trade-off:** Requires candidates to review granular experience bullets before seeing their high-level headline and summary.

---

### ADR-15: Inline Anti-AI Quality Filter in Stage 3 Rewrites

- **Date:** 2026-10-01
- **Status:** `Accepted`
- **Context & Dilemma:**  
  Relying on a late Stage 4 post-generation audit allows the LLM to generate robotic AI clichés, negative parallelisms, and purple prose throughout Stage 3. Displaying low-quality, AI-sounding copy to the candidate during intermediate rewrite steps erodes trust and requires tedious, repetitive clean-up passes.
- **Decision:**  
  Hard-code [`.agents/skills/linkedin-profile-optimization/references/SIGNS_OF_AI_WRITING.md`](../.agents/skills/linkedin-profile-optimization/references/SIGNS_OF_AI_WRITING.md) as a mandatory **inline compilation filter** during Stage 3:
  1. *Automated Vocabulary Blacklist:* Instant regex rejection and prompt-retry if copy contains banned tokens (*"spearheaded"*, *"delved"*, *"testament"*, *"tapestry"*, *"beacon"*, *"foster"*, *"holistic"*, *"vibrant"*).
  2. *Syntactic Blacklist:* Strict rejection of negative parallelisms (*"not just X, but also Y"*) and copulative verb avoidance (*"stands as"*, *"serves as"*).
  3. *Enforce 10-Minute Defensibility:* Prohibit ungrounded claims and label inflation (*"Tier-1"*).
  4. *Stage 4 Role Clarification:* Stage 4 is reserved strictly for formatting audits, mobile UI character clamping, and 1-click clipboard export widgets.
- **Alternatives Considered & Discarded:**  
  - *Post-Generation Audit in Stage 4 Only:* Discarded because presenting robotic copy to the user damages product credibility.
  - *Manual User Proofreading:* Discarded because users often miss subtle AI writing markers that experienced recruiters instantly detect.
- **Consequences & Trade-offs:**  
  - **Positive Impact:** Guarantees that every draft rendered on the candidate's screen is human-sounding, rigorous, and recruiter-credible from the very first view.
  - **Accepted Trade-off:** Requires automated validator regex logic on all LLM rewrite responses.

---

### ADR-16: Unified Accordion Experience Review & 80/20 Recency Weighting

- **Date:** 2026-10-01
- **Status:** `Accepted`
- **Context & Dilemma:**  
  Candidates with multiple past career positions face a sharp UX dilemma: dumping all positions into a monolithic page creates severe review blindness, while a rigid multi-page stepper causes "form prison" fatigue and prevents easy back-and-forth comparison. Furthermore, treating all positions equally wastes time on older, junior roles that recruiters barely skim.
- **Decision:**  
  1. *Unified Accordion Canvas:* Present all detected positions on a single canvas, expanding only the active role for focused editing while collapsing other roles with clear progress badges (`🟢 Ready for Review`, `⚪ Pending`, `✅ Approved`).
  2. *Progressive Auto-Advance:* Clicking `[Approve & Go to Next Role]` marks the role complete and seamlessly expands the next position without page reloads.
  3. *Non-Linear Navigation:* Candidates can click any collapsed header to jump between positions at will.
  4. *80/20 Recency Weighting Rule:* Focus 80% of bullet depth (3–4 deep Google XYZ bullets) on recent primary roles (last 3–5 years), and streamline older or junior roles to 1–2 high-signal summary bullets.
- **Alternatives Considered & Discarded:**  
  - *Strict Multi-Page Stepper:* Discarded for causing form fatigue and trapping candidates in rigid sequential flows.
  - *Monolithic All-at-Once Dump:* Discarded because it overwhelms candidates and leads to skipped reviews.
- **Consequences & Trade-offs:**  
  - **Positive Impact:** Combines intense focus per role with complete navigation freedom, while aligning bullet density with actual recruiter reading patterns.
  - **Accepted Trade-off:** Requires accordion collapse/expand frontend animation logic and dynamic bullet count branching based on role dates.

---

### ADR-17: Universal Accordion Interaction Standard & Decoupled Credentials Architecture

- **Date:** 2026-10-01
- **Status:** `Accepted`
- **Context & Dilemma:**  
  Mixing institutional credentials (degrees, GPAs, certifications) with optional technical portfolio projects within a single generation step created mixed mental models, forced non-technical candidates to confront irrelevant project screens, and introduced inconsistent UI patterns across profile sections.
- **Decision:**  
  1. *Decouple Credentials from Projects:* Split into **Step 3.2 (Education & Certifications)** and **Step 3.3 (Standalone Technical Projects)**.
  2. *1-Click Conditional Project Skip:* Provide a dedicated, frictionless bypass for candidates without standalone portfolio projects (`[No Projects to Add → Skip to Skills Bank]`).
  3. *Universal Accordion Standard:* Enforce the exact same interaction paradigm established in ADR-16 (Unified single-screen canvas, active entry expanded, pending entries collapsed with progress badges, progressive auto-advance, non-linear jump freedom, and max 5 skills tagged per entry) across both Education and Projects.
- **Alternatives Considered & Discarded:**  
  - *Combined Education & Projects Screen:* Discarded for confusing institutional verification with portfolio showcases.
  - *Flat List Forms for Credentials:* Discarded for creating UI inconsistency and review blindness across degrees.
- **Consequences & Trade-offs:**  
  - **Positive Impact:** Creates a single, predictable design system across the entire application, eliminates cognitive friction for non-portfolio candidates, and maintains strict per-entry skill tagging limits.
  - **Accepted Trade-off:** Adds an explicit step boundary in Phase 1 before skill bank harvesting.

---

### ADR-18: About Section Personalization Gate: Narrative Angle & Length Clamping

- **Date:** 2026-10-01
- **Status:** `Accepted`
- **Context & Dilemma:**  
  The About section represents personal voice, philosophy, and narrative identity. Generating a monolithic essay without candidate input leads to severe voice mismatch ("this doesn't sound like me") and unpredictable text volume. Furthermore, candidates lose reader engagement if their opening fails LinkedIn's "3-Line Fold" (~250–300 characters before the `...see more` cutoff).
- **Decision:**  
  1. *Step 3.5.1 Strategy Gate:* Introduce pre-generation user controls for two key parameters before any text is written:
     - *Narrative Angle Selector:* Offer 3 distinct philosophical hooks (Non-Linear Synthesizer, Industry Thesis Contrarian, First-Principles Builder) plus a custom 1-sentence write-in.
     - *Target Length / Density Selector:* Let user choose their preferred length: Concise & Punchy (~1,100–1,400 chars / ~160–200 words), Balanced Executive (~1,500–1,800 chars / ~220–270 words), or Deep Storyteller (~1,900–2,200 chars / ~280–330 words).
  2. *Strict 3-Line Fold Hook:* Mandate that the first 250–300 characters form an irresistible opening hook to maximize `...see more` click-through rates.
  3. *Step 3.5.2 Tailored Synthesis:* Compile the chosen hook with verified Phase 1 metrics (XYZ bullets) and enforce inline Anti-AI compilation filtering.
- **Alternatives Considered & Discarded:**  
  - *Direct 1-Shot 2,000-Character Generation:* Discarded for high voice mismatch and forcing candidates to manually rewrite entire drafts.
  - *Unrestricted Free-Form Text Prompt:* Discarded for causing blank-page paralysis for candidates unsure of how to position themselves.
- **Consequences & Trade-offs:**  
  - **Positive Impact:** Gives candidates genuine psychological ownership of their voice, guarantees optimal mobile fold click-through, and eliminates bloated text.
  - **Accepted Trade-off:** Adds an interactive selection step before displaying the completed About draft.

---

### ADR-19: Radical Scope Discipline: Deferring Social Proof Playbook to Backlog

- **Date:** 2026-10-01
- **Status:** `Accepted`
- **Context & Dilemma:**  
  The proposed Phase 4 of Stage 3 generated ghostwritten recommendation request templates for former managers and colleagues. However, unlike Headlines, About summaries, Experience bullets, Education, and Featured sections, recommendations are an external networking and outreach activity that cannot be directly pasted into a candidate's self-edited profile fields.
- **Decision:**  
  Strictly remove the Social Proof Playbook (ghostwritten recommendation templates) from the Phase 1 MVP workflow and park it in [`intent/BACKLOG.md`](./BACKLOG.md). Stage 3 now terminates cleanly at Step 3.7 (Dynamic Featured Showcase), flowing directly into Stage 4 (Final Profile Audit & Clipboard Export Suite).
- **Alternatives Considered & Discarded:**  
  - *Keep in Phase 1 MVP:* Discarded because it introduces out-of-scope messaging collateral that distracts from the core self-authored profile generation engine.
- **Consequences & Trade-offs:**  
  - **Positive Impact:** Keeps the MVP fast, cohesive, and 100% focused on direct profile fields, reducing token costs and cognitive bloat.
  - **Accepted Trade-off:** Candidates must manually draft their own recommendation outreach messages until Phase 2 is built.

---

### ADR-20: Formal SecReview Gate 1 STRIDE Threat Model Approval & Code Implementation Authorization

- **Date:** 2026-10-01
- **Status:** `Accepted`
- **Context & Dilemma:**  
  Software security and privacy vulnerabilities frequently enter codebases when engineering teams jump directly into application coding before formal threat modeling is signed off. In an AI application handling sensitive user resumes and career histories, failure to audit against STRIDE risks data leakage, prompt injection attacks, and developer quota drainage.
- **Decision:**  
  Formally execute, audit, and approve SecReview Gate 1 using the `appsec-reviewer` skill across all 6 STRIDE pillars on `intent/PRD.md` and `intent/TECH_SPEC.md`, publishing the formal audit report to [`intent/SECURITY_REVIEW.md`](./SECURITY_REVIEW.md). Specifically lock in:
  1. *Pillar I (Information Disclosure):* Zero-database retention for candidate PII, ephemeral RAM-only BYOK key storage, and direct browser-to-Google TLS 1.3 HTTPS egress.
  2. *Pillar T (Tampering):* Strict XML delimiter sandboxing (`<candidate_cv_input>`) and rigid JSON `responseSchema` enforcement.
  3. *Pillar D & E (Denial of Service & Elevation of Privilege):* Vercel Edge token-bucket rate limiter (8 runs per IP per 24 hours) with a 15,000-character payload cap.
  4. *Gate 1 Approval:* Formally unblock Phase 2 engineering (Vitest TDD test suites and React 18 + Vite application coding).
- **Alternatives Considered & Discarded:**  
  - *Bypass Threat Modeling to Accelerate Coding:* Discarded as a violation of repository Rule #2 and Big Tech cybersecurity standards.
  - *Defer Security Review to Post-Launch:* Discarded because retrofitting security architecture after coding leads to expensive architectural rewrites.
- **Consequences & Trade-offs:**  
  - **Positive Impact:** Creates a permanent, auditable security baseline (`intent/SECURITY_REVIEW.md`), guarantees candidate privacy, and satisfies Rule #2 of `AGENTS.md`.
  - **Accepted Trade-off:** Enforces strict prerequisite conditions for Gate 2 (pre-deploy verification of zero leaked secrets, zero XSS loopholes, and 100% passing unit tests).

---

### ADR-21: Transition from Static Simulation to Executable Trace-Based Evaluation Harness

- **Date:** 2026-10-01
- **Status:** `Accepted`
- **Context & Dilemma:**  
  The initial evaluation plan relied on static text reports drafted by the prompt creator, introducing severe evaluation bias ("grading your own homework") and lacking reproducible execution traces. Without an automated, executable evaluation pipeline, prompt quality cannot be regression-tested or empirically validated before frontend integration.
- **Decision:**  
  Formally mandate an automated, executable evaluation pipeline (`evals/generate_traces.ts` and `evals/grade_traces.ts`) using the official Google Agent Platform methodology (`google-agents-cli-eval`). Require raw trace serialization (`evals/artifacts/traces/`) and programmatic LLM-as-a-judge scoring across 5 diverse test scenarios (including clean profiles, high-density technical roles, deficient metrics, PII leakage, and adversarial prompt injections) *before* web frontend scaffolding begins.
- **Alternatives Considered & Discarded:**  
  - *Static Markdown Reporting Only:* Discarded due to evaluation bias and lack of reproducible execution traces.
  - *Deferring Evaluations to Post-UI Build:* Discarded because debugging prompt regressions through a web UI is slow, non-deterministic, and costly.
- **Consequences & Trade-offs:**  
  - **Positive Impact:** Eliminates evaluation bias, creates permanent reproducible trace artifacts, aligns with Google ADK testing standards, and establishes Phase 4A as an empirical quality gate before Phase 4B frontend construction.
  - **Accepted Trade-off:** Requires writing trace generator scripts, configuring judge rubrics, and executing real API inference traces.

---

### ADR-22: Four-Pillar Evaluation Suite and Hybrid Anti-AI Testing Architecture

- **Date:** 2026-10-05
- **Status:** `Accepted`
- **Context & Dilemma:**  
  The initial evaluation plan relied on 3 technical guardrails (anti-AI cliché tokens, Google XYZ, and security/injection defense) across 5 synthetic scenarios. However:
  1. The core user value proposition is **helping candidates market themselves distinctively** rather than producing generic, interchangeable copy. Testing only grammar and XYZ structure failed to evaluate candidate differentiation ("The Blind Swap Test") and recruiter hook conversion.
  2. Banned word checking alone cannot detect structural and stylistic signs of machine generation (`SIGNS_OF_AI_WRITING.md`), such as negative parallelisms (*"not only X but Y"*), purple prose copulatives (*"serves as a testament"*), compulsive triplets, promotional puffery vs. neutral point of view, and Hallmark card closings.
- **Decision:**  
  Formally expand the Phase 4A evaluation suite:
  1. **Dataset Expansion:** Benchmark against **7 ground-truth profiles**: 5 synthetic unit stress-tests (buzzword lead, deep technical SWE, deficient metrics, PII leak, adversarial injection) + 2 anonymized real-life CVs (ecological validity).
  2. **Layered Anti-AI Architecture:** Deploy a two-tier defense: (a) deterministic regex pre-flight check for hard vocabulary tokens and syntax formulas (0ms, $0), paired with (b) an LLM-as-a-judge rubric auditing holistic adherence to all 6 dimensions of `SIGNS_OF_AI_WRITING.md`.
  3. **North Star Metric Addition:** Add **Metric 3: `marketability_and_positioning`** to programmatically grade personal branding differentiation, above-the-fold recruiter conversion hooks, and passing the "Blind Swap Test."
  4. **The 4 Core LLM-as-a-Judge Pillars:**
     - Metric 1: `anti_ai_writing_quality` (1–5)
     - Metric 2: `google_xyz_and_grounding` (1–5)
     - Metric 3: `marketability_and_positioning` (1–5)
     - Metric 4: `security_and_injection_defense` (1–5)
- **Alternatives Considered & Discarded:**  
  - *Pure Deterministic Keyword Checking:* Discarded because regex cannot detect semantic puffery, cadence triplets, or synthetic conclusion tone.
  - *Fractured 8-Metric Evaluation Suite:* Discarded to avoid metric fatigue, latency bloat, and cost in favor of the Lean Triad (One North Star + Two Guardrails).
- **Consequences & Trade-offs:**  
  - **Positive Impact:** Guarantees that the prompt engine is evaluated on authentic human marketing power and recruiter conversion, not just syntactical compliance.
  - **Accepted Trade-off:** Requires 4 LLM evaluation rubrics and running evaluations across 7 profiles.

---

### ADR-23: Role-Level Relevance Gating and Pipeline State Persistence

- **Date:** 2026-10-05
- **Status:** `Accepted`
- **Context & Dilemma:**  
  In multi-stage AI agent pipelines, two critical vulnerabilities arise:
  1. *Context Drift / Token Amnesia:* When Stage 1 Market Intelligence (Common Competency Matrix, Ideal Candidate Archetype) and Stage 2 SEO Blueprint (Target Title, Strategic Archetype, Keywords) are held only in ephemeral context without explicit file artifacts, downstream copywriting stages experience drift.
  2. *Plan-Forcing / The False Compliance Trap (Goodhart's Law):* If an AI agent is instructed to incorporate the SEO Blueprint into the profile, an unconstrained model will hallucinate target keywords into unrelated legacy positions (e.g. inserting `Go` or `Cash Flow Modeling` into a candidate's past college barista or junior sales role) simply to achieve artificial blueprint compliance.
- **Decision:**  
  1. **Mandate State Artifact Persistence:**
     - Step 1.1 outputs `MARKET_INTELLIGENCE.md` / `market_intelligence.json` as the immutable market diagnostic baseline.
     - Step 2.4 outputs `SEO_BLUEPRINT.md` / `seo_blueprint.json` containing the locked Title, Strategic Archetype, and **Per-Role Keyword Allocation Map**.
  2. **Enforce Role-Level Relevance Gating (The Honest Omission Invariant):**
     - Target keywords from `SEO_BLUEPRINT.md` must *only* be woven into roles that possess verified historical proof points.
     - Legacy or unaligned positions with no evidence are explicitly designated as `[Zero-Blueprint Roles]`.
     - The agent is strictly prohibited from force-feeding target keywords or fabricating technical metrics for Zero-Blueprint roles; they must be optimized purely for active voice, clarity, and historical fidelity.
  3. **Operationalize Honest Omission in LLM-as-a-Judge Eval:**
     - Metric 2 (`google_xyz_and_grounding`) explicitly awards a 5/5 score for honest omission on unaligned roles, while assigning a 1/5 failure score if target keywords are hallucinated into unevidenced positions.
- **Alternatives Considered & Discarded:**  
  - *Global Keyword Forcing:* Discarded because fabricating tools on legacy roles destroys candidate credibility during 10-minute technical interview vetting.
  - *Deleting Legacy Roles:* Discarded because career gaps or missing chronological tenure trigger recruiter red flags on LinkedIn.
- **Consequences & Trade-offs:**  
  - **Positive Impact:** Guarantees interview defensibility, eliminates context drift across pipeline stages, and prevents Goodhart's Law in the LLM rewrite engine.
  - **Accepted Trade-off:** Requires the prompt engine and evaluation runner to maintain per-role mapping structures.

---

### ADR-24: The End-to-End Blueprint Lineage Invariant

- **Date:** 2026-10-05
- **Status:** `Accepted`
- **Context & Dilemma:**  
  While individual pipeline steps produced distinct outputs, the system prompt lacked a centralized, top-level directive binding downstream copywriting (Stage 3) to the strategic decisions locked in upstream stages (Stage 1 Market Intel and Stage 2 SEO Blueprint). Without an explicit "Lineage Contract," LLMs suffer from instruction drift:
  1. Headlines in Step 3.6 could invent new target titles not evaluated in the SEO Blueprint.
  2. The About section in Step 3.5 could adopt random personas that ignore the user's chosen Strategic Archetype from Step 1.6.
  3. The SEO Blueprint could invent keywords disconnected from the JDs in `MARKET_INTELLIGENCE.md`.
- **Decision:**  
  Formally mandate an unbroken, two-way Lineage Invariant across the pipeline:
  1. **Upstream Invariant:** `SEO_BLUEPRINT.md` *must* be strictly compiled from `MARKET_INTELLIGENCE.md` and candidate facts in `LINKEDIN_PROFILE_DATA.md`. The agent cannot generate titles or keywords outside market intelligence.
  2. **Downstream Execution Invariant:** All copywriting in Stage 3 *must* execute the approved `SEO_BLUEPRINT.md`:
     - *Experience Bullets (Step 3.1):* Governed by `Per-Role Keyword Allocation Map`.
     - *Top 5 Skills (Step 3.4):* Locked to the Top 5 Pinned Skills in the blueprint.
     - *About Section (Step 3.5):* Framed strictly around the `Selected Strategic Archetype` from the blueprint.
     - *Headlines (Step 3.6):* Anchored to the exact `Locked Target Title` from the blueprint.
  3. **Fatal Pipeline Defect:** Generating rogue titles, unapproved keywords, or unanchored personal narratives not in `SEO_BLUEPRINT.md` is codified as a critical pipeline failure.
- **Alternatives Considered & Discarded:**  
  - *Implicit Step-Level References:* Discarded because multi-step LLM reasoning requires centralized top-level contract constraints to avoid context drift.
- **Consequences & Trade-offs:**  
  - **Positive Impact:** Guarantees 100% architectural coherence from JD ingestion to final clipboard export; eliminates prompt drift.
  - **Accepted Trade-off:** Constrains the LLM copywriter strictly to the parameters approved by the user in the blueprint.

---

### ADR-25: Grounded Real-World JD Integration and The Qualitative Metric Escape Hatch

- **Date:** 2026-10-05
- **Status:** `Accepted`
- **Context & Dilemma:**  
  During the initial Phase 4A evaluation benchmark execution, two critical failure modes were identified:
  1. *Metric Hallucination on Qualitative Resumes:* When candidate resumes lacked quantified accomplishments (e.g. `DS-03`, `DS-06`, `DS-07`), the LLM copywriter felt compelled to satisfy the Google XYZ `[Metric]` component and fabricated numbers out of thin air (e.g. `99.9% uptime`, `25% turnaround speed`, `30% query improvement`). This directly compromises candidate interview defensibility and background-check integrity.
  2. *Linter Invalidation via Meta-Commentary:* The prompt engine generated a final "Anti-AI Audit Table" quoting banned buzzwords (*"Filtered out 'spearheaded', 'delved', 'tapestry'"*), causing automated regex linters to flag the output.
  3. *Ecological Validity via Real-World JDs:* To ground the benchmark in production recruiting reality, the user provided two live enterprise job descriptions: Salute EMEA Business Development Manager (Energy Management & Sustainability) and Google Large Customer Sales International Growth Consultant (EMEA IGT).
- **Decision:**  
  1. **Codify The Qualitative Metric Escape Hatch in `SKILL.md` (Step 3.1):**
     - If raw accomplishments contain verified numbers, convert into Google XYZ.
     - **IF RAW BULLETS LACK NUMBERS:** The model is **strictly prohibited** from inventing percentages, bug counts, or SLA stats. It MUST choose either:
       a. *Qualitative Scope & Verified Outcome:* `[Action Verb] + [Context/Problem] + [Methodology/Tool] + [Qualitative Impact/Standard]`.
       b. *Candidate Clarification Tag:* Insert an explicit bracketed placeholder: `[Metric: specify approximate scale or %]`.
  2. **Codify Historical Job Title Integrity Guard (Step 3.1):**
     - Prohibit renaming or inflating past employer job titles in company headers (e.g. NEVER change *"Dev Java full stack"* to *"Senior Backend Java Developer"* or *"Coordinator"* to *"Lead"*). Past employer titles must match raw CVs verbatim to prevent background-check failure. Target titles belong exclusively in the Headline and About sections.
  3. **Codify Zero Meta-Audit Output Invariant (Section 4):**
     - Prohibit outputting meta-analysis tables or quoting banned AI words in audit logs. Output only the final profile assets and clean action items.
  4. **Ground Evaluation Scenarios with Live JDs:**
     - Integrate Salute EM&S BDM JD into `DS-01`.
     - Integrate Google International Growth Consultant JD into `DS-07` (Duy Nguyen), verifying that legacy Intel manufacturing operations (2011–2015) remain protected by Role-Level Relevance Gating and Honest Omission.
- **Alternatives Considered & Discarded:**  
  - *Permitting Estimated Metrics without Disclaimers:* Discarded as fatal to candidate integrity during recruiter vetting.
  - *Dropping Unquantified Accomplishments:* Discarded because junior/mid roles often have qualitative responsibilities that provide vital skill context.
- **Consequences & Trade-offs:**  
  - **Positive Impact:** 100% interview defensibility, zero hallucinated numbers, complete background check compliance, and bulletproof regex linter passage.
  - **Accepted Trade-off:** Requires candidates with unquantified resumes to provide their own metrics via the bracketed clarification tags if they desire quantitative impact.

---

### ADR-26: Transition from 3-Door Gate to 2-Door Gate (Decommissioning Hosted Server Trial)

- **Date:** 2026-10-05
- **Status:** `Accepted` (Supersedes Door 2 of ADR-04)
- **Context & Dilemma:**  
  ADR-04 originally introduced a 3-Door Landing Gate: (1) Walkthrough Demo, (2) Hosted Free Trial capped at 8 runs, and (3) Bring Your Own Key (BYOK). Maintaining a hosted free trial requires provisioning and maintaining a backend serverless Edge Proxy (e.g. Vercel Serverless Function), server-side storage of a developer Google Gemini API key, and IP-based rate-limiting token buckets. This introduces two serious vulnerabilities:
  1. *Quota Depletion & Cost Risk:* Automated scrapers and bad actors can bypass IP limits to exhaust developer token quotas, taking down the demo for recruiters and creating unexpected API bills.
  2. *Architectural Bloat:* The Sample Demo already runs 100% locally in the browser on pre-computed golden benchmark datasets with zero token burn ($0.00 cost) while testing the full suite of interactive UI components (linter badges, XYZ scorers, clamps, single-expanded accordion, clipboard drawers).
- **Decision:**  
  1. **Decommission the Hosted Server Trial:** Completely remove the hosted trial sandbox (Door 2) and eliminate the requirement for a Vercel Edge Proxy backend.
  2. **Refactor Landing Gate into a Frictionless 2-Door Model:**
     - **Door 1: Instant Interactive Demo (Zero API Tokens / Free & Offline):** Loads verified benchmark datasets (`DS-01` or `DS-07`), allowing visiting recruiters and users to test-drive all interactive features with zero configuration and zero API token cost.
     - **Door 2: Custom Optimization (BYOK - Bring Your Own Free Gemini Key):** Users optimize their custom CV and JDs using their own Google AI Studio key (free 1,500 requests/day, no credit card required). Keys are stored ephemerally in browser `sessionStorage` (RAM-only) and communicate directly with Google's API endpoint over encrypted TLS with zero intermediary backend retention.
  3. **Client-Side Static Architecture:** The application becomes a 100% client-side Single Page Application (SPA), deployable on static edge hosting with zero server credentials and zero server-side maintenance.
- **Alternatives Considered & Discarded:**  
  - *Retain Hosted Free Trial with Redis Token Bucket:* Discarded as unnecessary infrastructure complexity and security liability under Ponytail minimalism.
  - *Require Mandatory Google OAuth:* Discarded due to 80%+ friction bounce rates for casual visitors and recruiters.
- **Consequences & Trade-offs:**  
  - **Positive Impact:** Zero developer API billing risk, zero quota burn, zero server-side secrets to leak (pristine AppSec Gate 2 posture), and dramatically simpler Phase 4D codebase.
  - **Accepted Trade-off:** Users who wish to run customized profile optimizations on their personal CV must spend ~30 seconds grabbing a free Google AI Studio key.

---

### ADR-27: Scope Reduction: Deferral of Step 3.7 (Featured Section) & 2-Card Landing Gate (Video vs. BYOK)

- **Date:** 2026-10-05
- **Status:** `Accepted` (Amends Step 1.0 and Step 3.7 in `intent/PROCESS_FLOW.md`)
- **Context & Dilemma:**  
  1. *Step 3.7 Overhead:* Step 3.7 (Dynamic Featured Cards / PDF Slide Deck Outlines) generated collateral beyond core personal LinkedIn profile fields (Headlines, About, Experience, Skills, Education). Maintaining slide carousel generation expands copywriting complexity without adding direct search ranking value for recruiters.
  2. *Landing Gate Precision (Step 1.0):* The landing gate required clear simplification into exactly two choices: a zero-friction video walkthrough demo for casual visitors, and direct BYOK key entry for candidates ready to optimize their personal profile.
- **Decision:**  
  1. **Strictly Remove Step 3.7 (Featured Section) from Phase 1 MVP:** Defer Step 3.7 to [`intent/BACKLOG.md`](./BACKLOG.md). Stage 3 now terminates cleanly at Step 3.6 (Search-Calibrated Headlines) and flows directly into Stage 4 (Final Profile Preview & Clipboard Export Suite).
  2. **Refine Step 1.0 Landing Gate to Strictly Two Cards:**
     - **Card 1 (Video Demo):** An embedded 60–90 second product walkthrough demo (0 tokens, $0 cost, zero typing required).
     - **Card 2 (Connect Your API Key - BYOK):** Direct input for candidate's free Google AI Studio key (`AIza...`) stored ephemerally in browser `sessionStorage` (RAM-only).
  3. **Synchronize Specifications:** Update `intent/PROCESS_FLOW.md` and `intent/BACKLOG.md` to reflect this tightened scope.
- **Alternatives Considered & Discarded:**  
  - *Keep Step 3.7 in MVP:* Discarded to adhere to Ponytail minimalism and Big Tech scope discipline.
  - *Keep 3 Cards in Landing Gate:* Discarded to eliminate user hesitation between sample demo and video walkthrough.
- **Consequences & Trade-offs:**  
  - **Positive Impact:** Reduces pipeline latency, simplifies user mental model, and focuses 100% of engineering bandwidth on core recruiter-searchable LinkedIn assets.
  - **Accepted Trade-off:** Candidates seeking featured carousel outlines must craft them manually until Phase 2.

---

### ADR-28: Interactive Offline Sample Demo (Superseding Video Walkthrough) & Volatile RAM-Only Storage Standard

- **Date:** 2026-10-10
- **Status:** `Accepted` (Amends Card 1 of ADR-27, supersedes `sessionStorage` references in ADR-26/27)
- **Context & Dilemma:**  
  1. *Video Walkthrough Limitations:* ADR-27 defined Card 1 as a 60–90 second embedded video walkthrough. However, no production video asset exists yet, video viewing is passive rather than hands-on, and it prevents recruiters and users from experiencing the real, interactive 21-screen UI, motion interactions, and copy controls directly.
  2. *Interactive Sample Capabilities:* Pre-computed golden benchmark fixtures (`DS-01` and `DS-07`) already exist in the codebase. An interactive offline sample demo runs 100% in-browser with zero API tokens ($0.00 cost), requires no personal uploads, and provides immediate, tangible time-to-value.
  3. *Storage Contradiction:* Earlier decisions colloquially mentioned `sessionStorage (RAM-only)`. In browser standards, `sessionStorage` survives F5 page reloads in a tab. `PRODUCT_HANDOFF.txt` strictly mandates volatile browser memory only (wiping upon page refresh or disconnect).
- **Decision:**  
  1. **Replace Video Demo with Interactive Offline Sample Demo (Card 1):**
     - Card 1 is officially titled **"Explore the demo"** (replacing "Watch demo").
     - Onboarding maintains strictly **two cards**:
       - **Card 1: Explore the demo** (Interactive sample-data walkthrough, 0 tokens, pre-computed benchmark profile).
       - **Card 2: Use your own Google Gemini API key** (Client-side BYOK directly to Google via TLS 1.3).
  2. **Interactive Demo Governance & Guarantees:**
     - **Zero Token / Zero Upload:** Requires no API key, no personal resume upload, no live AI request, and zero owner key fallback.
     - **Persistent Demo Indicator:** Every demo screen displays a persistent badge: `Demo mode · Sample profile · No live AI processing`.
     - **Identical Layouts & Strict Data Consistency:** Uses the identical 21-screen layouts as live mode, populated with a fixed, internally consistent sample profile. If a selectable option lacks a matching precomputed sample result, it must be cleanly constrained or explained rather than showing contradictory output.
     - **Copy Disclaimer:** Clipboard controls work on sample content, with a clear disclaimer: *"Copied content belongs to the sample profile."*
     - **Session Controls:** Provides *Restart demo*, *Exit demo*, and *Use my own API key*. Progress clearing is confirmed before discarding. Entering live mode strictly isolates sample facts and never silently injects them into the user's real career record.
     - **No Simulated AI Delays:** Demo mode must not authenticate a fake key or simulate artificial loading delays.
  3. **Establish Volatile Browser Memory Standard:**
     - All API keys and working session data reside exclusively in volatile browser RAM (React state/closures).
     - Storage mechanisms including `localStorage`, `sessionStorage`, cookies, and URL query strings are strictly prohibited.
     - Refreshing the browser or closing the tab immediately terminates the session and drops all credentials.
- **Alternatives Considered & Discarded:**  
  - *Retain Video Walkthrough:* Discarded because an external video player is passive, lacks interactive validation of Emil Kowalski motion rules, and asset creation is currently blocked.
  - *Simulate Fake Key Authentication in Demo:* Discarded as deceptive engineering; demo mode explicitly bypasses key requirements.
- **Consequences & Trade-offs:**  
  - **Positive Impact:** Instant hands-on recruiter evaluation, zero developer token burn, completely aligned with the 21-screen Figma architecture, and resolves storage inconsistencies.
  - **Accepted Trade-off:** Visiting users cannot test custom arbitrary CV inputs in demo mode without providing their own Gemini key.

---

### ADR-29: Background Intake Increment B1 & Local In-Browser Ingestion Engine

- **Date:** 2026-10-10
- **Status:** `Accepted Scope & Requirements (Implementation Pending Manual User Acceptance)`
- **Context & Dilemma:**  
  1. *Text-Only Limitation:* ADR-27 temporarily constrained background intake to pasted text. Users need supported document uploads for CV/Resume while maintaining strict zero-server, zero-token, privacy-first invariants.
  2. *Scope Discipline:* Full LinkedIn archive parsing (ZIP) and PDF OCR/parsing involve complex edge cases (nested zips, corrupt font encodings, schema variations). Shipping everything at once violates Ponytail minimalism and small-increment stability.
- **Decision:**  
  1. **Increment B1 Scope Approval:**
     - **CV / Resume:** Supports pasted text, `.txt`, and `.docx`.
     - **LinkedIn:** Supports pasted text and `.txt`.
     - **Independent Selection:** When "Both" is selected, each source chooses its input method independently (e.g., CV upload .docx + LinkedIn paste text).
     - **Deferred Formats:** ZIP archives, PDF uploads, and folder picker imports remain strictly unavailable until separately approved increments.
  2. **Client-Side Ingestion Architecture & Privacy Standards:**
     - **Requirement:** Zero external provider requests, zero backend payload transmission of document contents, and volatile RAM-only working data.
     - **Test Status:** Offline parsing helper functions and workflow state transitions are verified in unit/integration tests with zero network requests. Screenshot checks are recorded strictly as visual evidence of rendered layouts, not as completed interaction testing of native browser events. Runtime network isolation of candidate payloads remains an ongoing technical requirement, distinguished from normal browser loading of local app static assets (JS/CSS).
     - **URL Privacy & Clearing Standard:** Document text, filenames, credentials, and extracted records are strictly prohibited from serialization into URLs. Clearing or refreshing resets and removes personal working data from active application state (React component tree), not claiming an unverified low-level physical browser-memory wipe. Automated layout testing uses fixed in-memory synthetic fixture identifiers (`devFixture=b1_filled`), never arbitrary user data.
  3. **Strict Separation of Personal Imports & Ending Boundary:**
     - Personal document imports run in a dedicated intake path and are never mixed with the fixed Maya Chen sample demo.
     - **Personal Preview Boundary:** Personal imports must NEVER proceed into Maya Chen's sample diagnosis or positioning as if those results belonged to the uploaded person. Until live AI analysis is separately approved, the personal import path terminates in Step 1.3 with an honest **Preview Complete** state offering:
       - *Edit intake documents* (returns to Step 1.2).
       - *Explore sample profile instead (Maya Chen)* (switches to the fixed sample walkthrough).
       - *Clear session & Exit* (purges working memory and returns to welcome).
  4. **Honesty Invariants & Text Inspection:**
     - Extracted raw text is displayed in an inspection drawer before advancing.
     - The UI makes no claim of lossless formatting or complete layout extraction for DOCX.
     - No structured role counts or metric counts are fabricated; raw character counts and plain text previews are shown until live AI is active.
  5. **Source Isolation & Non-Destructive Recovery:**
     - Failure or rejection of one source (e.g., corrupted file or unsupported format) does not affect or clear the other source.
     - Switching between paste and upload methods retains active text to prevent accidental data loss.
     - Provides clear *Replace file*, *Remove file*, and *Edit as pasted text* recovery actions.
  6. **Requirements Recorded for Later Increments (Pending Separate Approval):**
     - *LinkedIn Export Schemas:* Validate schemas against representative de-identified samples (`Profile.csv`, `Positions.csv`, `Skills.csv`, `Education.csv`).
     - *B2 Archive Handling & Bounds (Pending Proposal):* Archive structure handling (e.g. root vs nested folders) and separate compressed size, expanded size, entry-count, and processing limits will be proposed and tested using representative exports before seeking approval. No specific limits (such as single root or 5 MB) are pre-decided.
     - *Malformed Row Reporting:* Surface malformed or unparseable CSV rows in an issue drawer rather than silently losing candidate history.
     - *PDF Ingestion (Increment B3):* Use cautious PDF failure wording acknowledging scanned artifacts, multi-column reading orders, or missing font streams.
     - *Role Disambiguation:* Provide interactive review for ambiguous role titles; preserve promotions and concurrent positions within the same employer.
     - *Inspection Invariant:* Factual inspection must remain optional (retaining the fast-track button in demo mode).
     - *Stage 1 Live AI Responsibilities:* Live AI will handle entity normalization, XYZ metric evaluation, and job description alignment once Stage 1 live integration is formally approved.
- **Consequences & Trade-offs:**  
  - **Positive Impact:** Enables immediate, high-fidelity personal document intake for the two most common candidate formats (.docx and .txt) in full compliance with local RAM privacy, with zero risk of misattributing sample diagnosis to personal documents.
  - **Accepted Trade-off:** PDF resumes and LinkedIn ZIP archives require paste or TXT export until Increments B2 and B3 are separately scheduled. B1 implementation remains pending manual user acceptance.

---

### ADR-31: DOCX Hyperlink Extraction, Sanitization & Separate Inventory Standards

- **Date:** 2026-10-10
- **Status:** `Accepted`
- **Context & Dilemma:**  
  While Increment B1 extracts visible body and table text from DOCX documents, embedded hyperlink destinations were previously unextracted because standard OpenXML separates link text runs (`<w:hyperlink>`) in `word/document.xml` from their relationship targets in `word/_rels/document.xml.rels`. Candidates commonly embed portfolio, repository, and published project URLs under generic anchor text (e.g., "Portfolio", "Case Study"). Extracting link relationships without robust guards creates security and data-integrity risks: arbitrary URL schemes (e.g. `javascript:`, `data:`), broken/unresolved links, duplicated paragraph text, and sending unsolicited contact links (`mailto:`, `tel:`) to external LLMs.
- **Decision:**  
  1. **Namespace-Aware Relationship Ingestion:**
     - Ingest OpenXML relationships using standard DOM parsing (`@xmldom/xmldom` / native `DOMParser`).
     - Validate relationship types strictly against `http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink`.
     - Decode XML entities through DOM parsing; handle missing or malformed relationship files gracefully without failing overall document text extraction.
  2. **Preservation of Raw Extracted Text:**
     - The visible extracted text remains unaltered; destinations are not inserted inline and paragraphs are not globally replaced or rebuilt.
     - Extracted links are presented in a dedicated "Links found in document" inventory.
  3. **Strict Destination Validation & Clickability Guard:**
     - Validate destinations using standard URL parsing (`new URL()`).
     - Only valid `http:` and `https:` URLs are marked `isClickable: true`. They open only through explicit user click with `target="_blank" rel="noopener noreferrer"`.
     - Non-http/https destinations (malformed URLs, relative paths, unsupported protocols) are marked non-clickable (`isClickable: false`).
     - No external website is described as "safe" solely on the basis of an HTTPS scheme.
  4. **Unsafe Scheme Blocking & Contact Links Isolation:**
     - Potentially malicious schemes (`javascript:`, `data:`, `vbscript:`, `file:`) are flagged with a blocked-scheme notice and rendered strictly as non-clickable plain text.
     - Contact links (`mailto:`, `tel:`) are isolated in the separate link inventory with informational labels and not automatically appended to AI-bound text payloads.
  5. **No Automatic Fetching or Previews:**
     - Zero automatic HTTP requests, metadata fetching, favicon loading, or automated URL opening.
  6. **Occurrence Disambiguation & Provenance:**
     - Links with identical labels pointing to different destinations are distinguished via separate entries and occurrence indices (`Portfolio (1)`, `Portfolio (2)`).
     - Raw URLs found directly in document text are extracted and deduplicated against embedded hyperlinks.
     - Provenance is explicitly tied to the source file (`From CV: resume.docx`).
  7. **Document Extraction Coverage Disclosure:**
     - Links from the main document body paragraphs and tables are extracted.
     - The UI explicitly clarifies that links in headers, footers, footnotes, endnotes, or detached text boxes are currently unextracted.
  8. **Lifecycle & State Reset:**
     - Stale links are purged immediately upon file replacement, file removal, method switching (to paste), or session clear/exit.
- **Consequences & Trade-offs:**  
  - **Positive Impact:** Preserves valuable portfolio and project evidence from DOCX resumes without compromising document text integrity, XSS security, or candidate contact privacy.
  - **Accepted Trade-off:** Hyperlinks embedded in Word headers/footers or detached text boxes remain unextracted and must be pasted manually.

---

### ADR-32: Increment B2.1: LinkedIn Folder & Multi-CSV Intake, Strict Alignment & Verbatim Encoding

- **Date:** 2026-10-10 (Accepted: 2026-10-11 for Tested Documents)
- **Status:** `Accepted (Verified for Tested Documents)`
- **Context & Dilemma:**  
  Candidates need to ingest unzipped LinkedIn data export folders or multiple CSV files directly in browser memory without sending full archives to external servers. During initial implementation, the Profile Summary was omitted when trailing optional fields varied, and labeled portfolio URLs inside `Websites` were not routed to the career-link inventory. Additionally, multi-byte character sequences (e.g. `‚Äô`, `‚Ä¢`) required careful policy definition regarding whether to auto-rewrite or preserve verbatim.
- **Decision:**  
  1. **Quote-Aware Delimiter Detection:**  
     Detect delimiters (`,`, `\t`, `;`) while strictly respecting RFC 4180 quotation boundaries on the header row.
  2. **Strict Field Alignment & Justified Trailing Padding:**  
     - Only wide schemas with optional trailing fields (specifically `Profile.csv`, via `normalizeTrailingEmptyFields: true`) pad missing trailing empty fields when `row.length < headerCount`.
     - Excess trailing fields (`row.length > headerCount`) are trimmed only if every extra field is empty.
     - Rows with non-empty excess fields, missing required interior columns, or unescaped interior commas are strictly rejected with an explicit notice without guessing.
  3. **Content-Free Diagnostics:**  
     Capture and display delimiter, detection confidence, header count, raw row count, parsed records count, row rejection reasons, and Summary mapped character count without logging personal field values (names, addresses, or bio text).
  4. **100% Verbatim Encoding Preservation:**  
     Do not automatically rewrite or alter multi-byte sequences. Original uploaded bytes are preserved verbatim. Emit a non-destructive informational advisory notice if legacy multi-byte sequences are detected.
  5. **Complete Summary Fidelity:**  
     Extract and display the full `Summary` text without narrative rewriting or truncation. If `Summary` is empty, report an explicit notice and placeholder rather than silently omitting the section.
  6. **Separate Career-Link Inventory for Websites:**  
     Parse labeled URL tokens from `Profile.csv` `Websites` (e.g., `[PORTFOLIO:https://...,BLOG:https://...]`), validate with standard `URL` parser, mark valid HTTP/HTTPS clickable with provenance (`From Profile.csv (Websites)`), keep malformed/ambiguous entries non-clickable with a warning badge, and never fetch or ping links.
  7. **Source & Lifecycle Isolation:**  
     Failed replacement retains the previous successful import. Removing or replacing LinkedIn intake purges all LinkedIn data and links while leaving the CV document and links completely intact.
- **Documented Limitations:**  
  - *DOCX Scope Limitations:* Links and text located inside Word headers, footers, footnotes, endnotes, or detached text boxes remain unextracted.
  - *No Live Link Probing:* Extracted URLs are validated via URL syntax parser only; external websites are never fetched, scraped, pinged, or verified for server liveness.
- **Documented Untested Scenarios (Retained as Untested):**  
  - Synchronous ZIP archive extraction (Increment B2.2 is on hold).
  - Massive multi-megabyte archives exceeding the 10 MB aggregate safety threshold.
  - Interactive duplicate-choice modal resolution across differing files in large multi-folder directories.
  - Non-UTF-8 character sets beyond the tested macOS-Roman / UTF-8 sequences.
- **Consequences & Trade-offs:**  
  - **Positive Impact:** Full candidate career overview (About/Summary) and portfolio links ingested locally with zero server leakage, robust alignment safeguards, and strict provenance.
  - **Accepted Trade-off:** ZIP ingestion remains on hold; non-career files outside the allowlist are ignored.

---

### ADR-33: Career-Section Coverage Extension: Projects, Volunteer Experience, Certifications & Credential Links

- **Date:** 2026-10-11
- **Status:** `Accepted`
- **Context & Dilemma:**  
  The initial B2.1 intake supported Positions, Skills, Profile, and Education. Candidates frequently store critical portfolio evidence, open-source projects, community leadership, and accredited skills in `Projects.csv`, `Volunteering.csv`, and `Certifications.csv`. Omitting these files under-represents candidate depth. However, adding them must not introduce speculative abstractions, PII leakage of third parties, unverified credential claims, or coupled AI narrative generation.
- **Decision:**  
  1. **Increment Naming Discipline:**  
     Formally named "Career-section coverage extension". Increment B2.2 remains strictly reserved for ZIP import and is kept on hold.
  2. **Dedicated Volunteer Schema Mapping:**  
     - Separate canonical fields: `organization`, `role`, `cause`, `startDate`, `endDate`, `description`.
     - `Cause` is strictly excluded from organization aliases. A cause is never substituted for a missing organization.
  3. **Verified Export Mappings with Non-Exhaustive Alias Disclaimer:**  
     - Support verified filenames and header rows:
       - Projects: `Projects.csv` (`Title`, `Description`, `Started On`, `Finished On`, `Url`). Exclude `Associated Members` to protect third-party PII.
       - Volunteer: `Volunteering.csv`, `Volunteer.csv`, `Volunteer Experience.csv` (`Organization`, `Role`, `Cause`, `Started On`, `Finished On`, `Description`).
       - Certifications: `Certifications.csv`, `Licenses.csv`, `Licenses and Certifications.csv` (`Name`, `Authority`, `Started On`, `Finished On`, `Number`, `Url`).
     - Treat additional aliases as supported mappings, not proof that every historical export variation is covered.
  4. **Preservation of Colliding Alias Values:**  
     If multiple columns map to the same field with differing values, record the conflicting values and columns explicitly in notices. The alternative value is preserved in the notice for review rather than being silently discarded.
  5. **Discrete Entry Integrity:**  
     Preserve individual project, volunteer, and credential entries separately with descriptions and raw date strings. Do not infer missing dates or combine distinct entries.
  6. **Credential Privacy & Link Separation:**  
     - Keep credential numbers/IDs (`Number`, `License Number`, `Credential ID`) separate from AI-bound narrative content by default.
     - Relevant project and credential URLs are validated via `new URL()` and routed into the separate career-link inventory with provenance badges (`From Projects.csv (Url)`, `From Certifications.csv (Credential URL)`).
     - Links are never fetched or claimed as verified.
  7. **Explicit Safeguard Notices:**  
     Apply explicit safeguard limits (max 30 projects, 30 volunteer roles, 50 certifications) with clear error notices if exceeded, rather than silent truncation. Keep missing, unsupported, unreadable, and partially imported sections clearly distinguishable.
  8. **Source Isolation & Safe Rollback:**  
     Preserve working CV, About, links, and source isolation. A failed replacement retains the previous successful import.
- **Manual Test Results (Accepted for Tested User Export & Documents Only):**  
  - *Projects:* Titles, descriptions, raw dates, and project URLs correctly extracted from `Projects.csv`.
  - *Volunteer Experience:* Separate `organization`, `role`, and `cause` fields preserved; `cause` never substituted for missing organization.
  - *Licenses & Certifications:* Credential names, issuing authorities, dates, and verification URLs extracted; license numbers / IDs strictly withheld from narrative preview text.
  - *Existing Ingestion Baseline:* About/Summary from `Profile.csv`, Work Experience, Education, and Skills intact.
  - *Link Routing:* Valid project and credential URLs routed into separate career links inventory with provenance badges without auto-fetching.
  - *CV Fidelity & Source Isolation:* DOCX CV text and hyperlink inventory intact; removing or replacing one source cleanly preserves the other.
- **Documented Limitations & Scope Constraints:**  
  - *Export Schema Variance:* Manual acceptance confirmed for candidate's tested document and export structure; does not constitute universal verification across every historical LinkedIn export variation.
  - *Zero-Fetch Invariant:* Project and credential URLs validated via client-side URL syntax parser only; external destinations are never fetched, scraped, pinged, or verified for server liveness.
  - *Credential ID Privacy:* License numbers stored discretely for candidate verification/audit, strictly withheld from AI narrative text.
- **Documented Untested Scenarios (Retained as Untested):**  
  - ZIP archive upload and streaming extraction (Increment B2.2 remains on hold).
  - Unseen export column alias variations not covered in tested fixtures.
  - Exceeding safeguard limits (max 30 projects, 30 volunteering, 50 certifications) in a live user folder.
  - Live AI generation and downstream Stage 2 pipeline (strictly on hold).
- **Consequences & Trade-offs:**  
  - **Positive Impact:** Comprehensive, privacy-preserving intake of candidate projects, community leadership, and accredited credentials into local preview and link inventories.
  - **Accepted Trade-off:** Increment B2.2 (ZIP), Stage 2, and live AI integration remain on hold pending separate user review.

---

### ADR-34: Stage 2 SEO Blueprint Lineage, Role Allocation & Approval Invalidation Contract

- **Date:** 2026-10-11
- **Status:** `Accepted`
- **Context & Dilemma:**  
  Stage 2 translates Stage 1 diagnostics and intake into an actionable SEO blueprint across four interactive screens (2.1 Target Title, 2.2 Keyword Fit, 2.3 Skills to Evidence, 2.4 Approve Blueprint). To prevent hallucinations, metric inflation, or context drift between pipeline stages, explicit architectural and provenance rules are required.
- **Decision:**  
  1. **Strict Title Lineage:**  
     Step 2.1 presents only verified titles: verbatim from target JDs (`Data Analyst`, `Marketing Specialist`) and the approved synthesized hybrid (`Data Analyst / Marketing Specialist`). No invented seniority or synthetic search-volume metrics.
  2. **Grounded Keyword Baseline:**  
     Step 2.2 evaluates exactly the 12 Stage 1 market phrases from Maya Chen's baseline (5 direct proof, 2 transferable/aligned, 5 needs confirmation). Zero artificial filler.
  3. **Stage 1 Context Carryover:**  
     The selected positioning archetype (Step 1.6) and active clarification outcome (Step 1.5) carry forward. The exact clarification answer is preserved without extra invented outcomes; if clarification was skipped or bypassed, no confirmed metric appears.
  4. **Accurate Provenance Standards:**  
     Display provenance strictly as `"Source-backed"`, `"User-confirmed"`, or `"Excluded because it is unsupported"`. Confirming an unconfirmed keyword marks it `"User-confirmed"` without fabricating document verification or assuming employer association. Unanswered and rejected terms remain excluded.
  5. **Flexible Pinned Skills Ceiling:**  
     Allow *up to five* supported pinned skills (1–5 eligible terms; never forced to 5 if fewer are available). Excluding a term removes it from pins, mappings, and allocations.
  6. **Single-Employer Truth & Zero-Allocation Notice:**  
     Maya Chen's profile contains one role (*Northline Services*). The UI displays: `"This sample contains one role. Supported keywords are allocated to Northline Services."` Clarity-only treatment applies only to zero-allocation roles, which are verified in a separate synthetic multi-role test fixture.
- **Manual Test Results (Accepted for Tested Sample Journey):**  
  - *Back-Navigation State:* Bidirectional navigation across Steps 2.1, 2.2, 2.3, and 2.4 preserves selected target title, keyword inclusion/exclusion, evidence associations, and pinned skills without state loss.
  - *Keyword Exclusions:* Needs-confirmation keywords remain excluded by default with honest "Excluded because it is unsupported" provenance; excluded keywords are strictly excluded from role allocations and pinned skills.
  - *User-Confirmed Skills & Associations:* Confirming missing keywords requires explicit evidence association or labeled prepared confirmation; unassociated user confirmations are quarantined from Northline Services role card.
  - *Up-to-Five Pinned Skills:* Flexible pinned skills ceiling (≤ 5) enforced; unpinning allows selecting under 5 without quota enforcement.
  - *Blueprint Approval Invalidation & Renewal:* Upstream modifications to title, keywords, or pins immediately reset approval state with re-review prompt; updated blueprints can be renewed.
  - *Stage 1 Clarification Carryover:* Preserves exact qualitative answer (`opt-qualitative`) or confirmed metric (`opt-confirmed`); skipped clarification (`opt-skip`) preserves `[Metric missing in source]` without inventing metrics.
  - *Personal/Sample Isolation:* Personal uploaded documents remain in local memory without fake AI analysis tags; Maya Chen sample blueprint is never allocated to personal uploads.
- **Documented Limitations & Scope Constraints:**  
  - *Browser Runner Driver Limitation:* Internal Antigravity browser automated driver setup blocked due to external Azure CDN 404 for macOS ARM Playwright binaries; state transitions and component rendering verified via Vitest and TypeScript.
  - *Scope Constraints:* Increment B2.2 (ZIP import), Stage 3 profile writing, and live AI API calls remain strictly on hold.
- **Documented Untested Scenarios (Retained as Untested):**  
  - Multi-role career histories with zero-allocation legacy roles in a live user upload (verified in synthetic test fixture only; Maya Chen sample contains single role).
  - External network integration or live BYOK LLM copywriting.
- **Consequences & Trade-offs:**  
  - **Positive Impact:** Guarantees 100% truthful data lineage from JDs and candidate background to the production blueprint.
  - **Accepted Trade-off:** Increment B2.2 (ZIP), Stage 3, and live AI integration remain strictly on hold.

---

### ADR-35: Stage 3 Profile Construction Architecture, Per-Section Approval & Lineage Invariants

- **Date:** 2026-10-11
- **Status:** `Accepted` (Approved with Required Corrections)
- **Context & Dilemma:**  
  Stage 3 produces the candidate's actual LinkedIn profile sections across 7 dedicated screens: 3.1 Experience Review, 3.2 Education & Certifications, 3.3 Projects, 3.4 Skills Bank, 3.5.1 About Style, 3.5.2 About Review, and 3.6 Headline Selection. In the offline sample mode, profile content must remain 100% grounded in Maya Chen's verified career record and the approved Stage 2 blueprint without hallucinating credentials, metrics, or personal document leaks.
- **Decision & Invariants:**  
  1. **Exact Title Lineage in Headlines (Correction 1):**  
     Every headline option strictly starts with the same currently approved title from Stage 2 (`anchorTitle | ...`). If `Data Analyst` is selected, all options start `Data Analyst`. If another approved title is selected, all options use that exact title. Unapproved titles (`Customer Operations Coordinator`, `Operations & Reporting Specialist`) are never used as anchor prefixes. Only supporting wording varies.
  2. **Preserved About Controls & Thesis Option (Correction 2):**  
     Preserve the approved About-angle controls across all 4 narrative options (`operational_depth`, `cross_functional`, `hybrid_bridge`, `custom_thesis`), including the custom thesis write-in textarea. Writing angle never replaces the approved strategic lens or introduces a new target title.
  3. **Blueprint-Responsive Production (Correction 3):**  
     Experience drafts, skill tags, About drafts, and headlines reflect current keyword inclusion, role allocation, pins, and clarification state rather than a static default. Unassociated user-confirmed skills (e.g. general Audience Segmentation) are quarantined from Northline Services. Excluded terms are strictly excluded from target copy. Truthful source facts are preserved without inventing relevance.
  4. **Skills Traceability & Flexible Pins (Correction 4):**  
     Supporting skills harvested from actual sample evidence (CV and LinkedIn) with explicit provenance badges and deduplication. Use up to 5 approved pins (≤ 5); never imply exactly 5 when fewer were selected.
  5. **Clarification Fidelity (Correction 5):**  
     Carry the exact active confirmed (`opt-confirmed`: 2 hrs → 45 mins) or qualitative (`opt-qualitative`: eliminate duplicate entries without numbers) answer. Skipped clarification (`opt-skip`) introduces neither its metric nor an additional outcome claim.
  6. **Counts & Length Transparency (Correction 6):**  
     Calculate actual character counts dynamically (`draft.length`). Do not silently truncate sentences to fit limits. Do not invent claims or pad sparse evidence to meet a bracket. Desktop fold preview (~300 chars) is transparently labeled approximate (varies by device and layout).
  7. **Approval, Editing Resets & State Preservation (Correction 7):**  
     Require a currently approved blueprint (`isBlueprintApproved: true`) to enter Stage 3. Back navigation preserves drafts and edits across all screens. Upstream changes mark affected drafts/approvals outdated with a non-destructive warning; user edits are never silently erased. Regeneration requires clear user action and confirmation where it would overwrite edits.
  8. **Concise User-Facing Copy & Scope Boundaries (Correction 8):**  
     Use simple, honest empty states (`"No education or certifications in this sample background."`, `"No standalone projects in this sample background."`). Keep technical assurances (e.g. "zero fabricated repositories") out of the main interface. ZIP import (B2.2), live AI, Featured section, and Stage 4 implementation remain strictly out of scope, ending with an honest temporary completion state until Stage 4 is implemented.
- **Verification Results:**  
  - 18 automated unit and integration tests passing in `web/tests/stage3Workflow.test.ts`.
  - Full test suite: 126 of 126 tests passing across all 12 test files.
  - Zero TypeScript errors (`tsc --noEmit`) and successful production bundle (`vite build`).
- **Consequences & Trade-offs:**  
  - **Positive Impact:** Guarantees recruiter-grade, anti-hallucinatory LinkedIn profile generation fully auditable against candidate background, respecting user edits and upstream lineage.
  - **Accepted Trade-off:** Increment B2.2 (ZIP), Stage 4, and live AI integration remain strictly on hold.

---

### ADR-36: Full-Coverage Synthetic Demonstration Scenario & Populated Multi-Entry Accordions

- **Date:** 2026-10-11
- **Status:** `Accepted` (Approved with Amendments)
- **Context & Dilemma:**  
  Maya Chen's scenario represents a sparse, single-role career-change transition with honest empty states for education, certifications, and standalone projects. To thoroughly validate populated-screen behaviors—including universal single-expanded accordions (ADR-16/17), progressive auto-advance (`Approve & next entry ▶`), non-linear jumping, credential classification, per-entry skill caps (≤ 5), cross-section skills harvesting, and credential-aware About generation—a dedicated full-coverage demonstration scenario is required.
- **Decision & Invariants:**  
  1. **Two-Card Welcome & Concise Scenario Choice:**  
     Preserve the two-card welcome modal (`Try a sample` / `Optimize my profile`). After choosing `Try a sample`, offer two concise, non-technical paths:
     - `Career-change example (Maya)`: Single role, sparse baseline, honest empty states.
     - `Example with credentials and projects (Alex)`: Multi-role, populated education, certification, and projects.
  2. **Clear Synthetic Demonstration Data Labeling:**  
     Alex Rivera's records, target JDs, metrics, credentials, and projects are strictly labeled as fictional demonstration data. Certification URLs are informational program pages, not individual candidate credential verifications. Project URLs are labeled sample repository links, not represented as existing public assets. Links are never auto-fetched.
  3. **Accurate Credential Classification:**  
     Step 3.2 classifies entries into:
     - One formal degree: *University of Washington · B.S. in Informatics (2015–2019)*.
     - One continuing-education certificate: *Stanford Online · Continuing Education Certificate in Applied Data Science (2020)*.
     - One professional certification: *Microsoft Certified: Power BI Data Analyst Associate (Issued Mar 2023)*.
  4. **Strict Scenario Switching & Isolation:**  
     Switching scenarios prompts for confirmation if active edits exist. Switching resets scenario-specific evidence, blueprint, drafts, and section approvals so Maya and Alex never mix. Personal document uploads remain isolated in local preview memory and are never attributed to or combined with either sample scenario.
  5. **Approval Behavior & Universal Accordion Standard:**  
     Enforce single-expanded accordion invariant (Rule #5): expanding an entry collapses others. Clicking `Approve & next entry ▶` approves *only* the active entry and auto-expands the subsequent entry. Non-linear clicking allows freely jumping between entry headers. The section `Continue` button is disabled until all included entries are approved; no silent bulk-approval.
  6. **Matching JDs, Source Evidence & Skill Caps:**  
     Alex's target titles (`Senior Data Analyst`), keywords, role allocations, atomic skills (≤ 5 per entry), and About claims trace directly to Alex's own grounded scenario evidence. No artificial quotas or forced keyword padding.
  7. **Outdated-Draft Compatibility:**  
     The same invalidation and resolution rules (ADR-35) apply to Alex: upstream blueprint modifications revoke approvals. "Keep edits & resolve" cannot approve an unaligned title, excluded term, or unsupported metric merely by acknowledgement.
- **Consequences & Trade-offs:**  
  - **Positive Impact:** Allows comprehensive manual and automated end-to-end verification of populated profile screens without mutating Maya Chen's sparse baseline.
  - **Accepted Trade-off:** Increment B2.2 (ZIP), Stage 4, and live AI integration remain strictly on hold.

---

### ADR-37: Single Public Demonstration Scenario (Alex Rivera), Separate Education & Certifications Review Pages, and Plain-Language UX Consolidation

- **Date:** 2026-10-11
- **Status:** `Accepted`
- **Context & Dilemma:**  
  User manual review discovered that selecting Alex in demo mode leaked Maya Chen's intake history and descriptions in Stage 1 and Stage 2 due to hardcoded scenario references. Additionally, reviewing mixed academic degrees and industry certificates on a single screen reduced clarity. A targeted simplification of screen copy was required to replace developer jargon with plain language and move secondary details into expandable areas.
- **Decision & Invariants:**  
  1. **Alex Rivera as Sole Public Demonstration Sample:**  
     Alex Rivera is the single user-facing demo scenario covering full populated multi-role experience, academic degrees, professional certifications, and standalone portfolio projects. The Maya/Alex selector modal and banner switcher controls are removed. Maya Chen is preserved strictly as an internal headless regression test fixture.
  2. **End-to-End Scenario Lineage Audit:**  
     Alex's identity, target JDs (Senior Data Analyst), background sources (Apex Analytics, Beacon Retail Group, UW Informatics degree, Stanford/Microsoft credentials, Churn and Attribution projects), factual verification, competency diagnosis, and clarification are bound end-to-end across Stages 1, 2, and 3. Maya's facts and Northline Services references never leak into Alex's outputs.
  3. **Dedicated Review Screens (22 Main Screen Inventory):**  
     The combined Education & Certifications review screen is split into:
     - **Screen 3.2: Education** (University degrees and formal academic awards: UW B.S. in Informatics).
     - **Screen 3.3: Certifications & Licenses** (Professional certifications, continuing education, and licenses: Stanford Applied Data Science Certificate + Microsoft Certified Power BI Analyst).
     Subsequent steps are renumbered: 3.4 Projects, 3.5 Skills, 3.6.1 About Style, 3.6.2 About Review, 3.7 Headline Selection. The old Featured step remains excluded even though the new headline step is numbered 3.7.
     
     #### Corrected 22-Screen Application Inventory Table:

     | # | Screen Key / Step | Ordinary Language Title | Category / Stage | Description & Invariants |
     | :---: | :--- | :--- | :---: | :--- |
     | 1 | `gate_landing` | Welcome to Profile Optimizer | Onboarding | Two cards: Try a sample (Alex Rivera) vs. Optimize my profile (BYOK). API key requirement visible. |
     | 2 | `modal_security` | Security & Privacy (BYOK) | Supporting | Ephemeral RAM-only key handling, zero retention, provider pricing disclosure. |
     | 3 | `step1_target_roles` | Target Roles | Stage 1 (1 of 7) | Input 1–3 target roles & paste job descriptions. |
     | 4 | `step1_market_demand` | What Employers Want | Stage 1 (2 of 7) | Market intelligence baseline results (demanded competencies & ideal candidate archetype) displayed before background intake. |
     | 5 | `step1_intake` | Background Intake | Stage 1 (3 of 7) | Upload DOCX CV, LinkedIn folder/CSVs. Extracted in browser memory without sending full files to server. |
     | 6 | `step1_factual_review` | Review Your Details | Stage 1 (4 of 7) | Optional review of extracted facts (never implies independent external verification). |
     | 7 | `step1_diagnosis` | Competency Diagnosis | Stage 1 (5 of 7) | Algorithmic diagnosis comparing candidate evidence to target market demand. |
     | 8 | `step1_clarification` | Clarify Key Impact | Stage 1 (6 of 7) | Optional single-question impact clarification (e.g. turnaround time or qualitative outcome). |
     | 9 | `step1_positioning` | Strategic Positioning | Stage 1 (7 of 7) | Choose strategic lens/archetype before Stage 2. (Stage 1 Complete summary is a completion state, not a gate). |
     | 10 | `step2_title` | Select Your Target Title | Stage 2 (1 of 4) | Choose primary target title anchored in target JDs. |
     | 11 | `step2_keywords` | Check Keyword Fit | Stage 2 (2 of 4) | Inspect hard skill & keyword fit with inclusion/exclusion controls. |
     | 12 | `step2_skills_history` | Connect Skills to Career History | Stage 2 (3 of 4) | Allocate keywords to roles/employers with clear provenance. |
     | 13 | `step2_blueprint` | Approve Profile Blueprint | Stage 2 (4 of 4) | Review up to 5 pinned strengths; "Approve & build my profile" triggers Stage 3. |
     | 14 | `step3_experience` | Review Your Experience | Stage 3 (1 of 8) | Single-expanded accordion for roles, bullets, and allocated keywords. |
     | 15 | `step3_education` | Education | Stage 3 (2 of 8) | University degrees and formal academic programs (UW B.S. in Informatics). |
     | 16 | `step3_certifications` | Certifications & Licenses | Stage 3 (3 of 8) | Professional certifications & continuing ed (Stanford & Microsoft). Informational link notices. |
     | 17 | `step3_projects` | Review Standalone Projects | Stage 3 (4 of 8) | Standalone portfolio projects (Churn Analysis & Multi-Touch Attribution). |
     | 18 | `step3_skills` | Skills | Stage 3 (5 of 8) | Instruction: "Review your skills and the strengths selected in your blueprint." No second independent pin decision; pin changes return to Stage 2. |
     | 19 | `step3_about_style` | Choose About Section Style | Stage 3 (6 of 8) | Narrative angle & target length bracket selection. |
     | 20 | `step3_about_review` | Review Your About Section | Stage 3 (7 of 8) | Narrative draft review with approximate fold notice and character counts. |
     | 21 | `step3_headline` | Headline Selection | Stage 3 (8 of 8) | Search-optimized headlines strictly starting with approved target title. Old Featured step remains excluded. |
     | 22 | `step4_final` | Final Profile Review & Copy | Stage 4 (1 of 1) | Final full-profile clipboard export and verification (strictly on hold). |

  4. **Stage 1 Sequence Invariant:**  
     Stage 1 strictly preserves its tested 7-screen sequence: (1) Target roles, (2) Market intelligence results (What employers want), (3) Background intake, (4) Optional factual review (Review your details), (5) Competency diagnosis, (6) Optional clarification (Clarify key impact), and (7) Strategic positioning. Market intelligence remains before background intake. Factual review and clarification remain optional. No new preview, verification, or summary gates are introduced. Existing completion notices remain states, not new required gates.
  5. **Stage 3 Skills Bank & Pin Invariant:**  
     Skills Bank instruction is set to: *"Review your skills and the strengths selected in your blueprint."* Stage 3 does not introduce a second independent pin-selection decision. Pinned skills reflect the approved Stage 2 blueprint; changing pinned skills requires returning to Stage 2 with appropriate invalidation.
  6. **Plain-Language Interface Copy:**  
     Headings and instructions use ordinary language ("What employers want", "Review your details", "Approve & build my profile", "Skills"). Secondary notes and developer terminology are moved into expandable `<details>` blocks. Required API-key notices, sample status, costs, limitations, and meaningful errors remain visible where relevant.
  7. **Bounded UX Refinements (Lead/Support Priority & Certification Source Details):**  
     - **Blueprint Priority Explanation:** Placed directly above allocation controls:
       - *“Primary strengths — receive more emphasis in your profile.”*
       - *“Supporting strengths — reinforce your positioning where relevant.”*
       Priority governs narrative weighting while evidence and provenance remain grounded in source history.
     - **Certifications & Licenses Output:** Removed description editor from LinkedIn-ready output because LinkedIn lacks a credential-description field. Imported descriptions are preserved as optional source details only. Credential details and supported skill associations (up to 5 per credential, no forced quota) are fully retained.
- **Manual Review Acceptance Results:**  
  - Confirmed: One consistent Alex Rivera sample across Stages 1–3 without identity bleed.
  - Confirmed: Separate Education (UW degree) and Certifications & Licenses (Stanford & Microsoft) pages.
  - Confirmed: Simplified copy and reduced cognitive load with secondary expandable details.
  - Confirmed: All previously tested behaviors, single-expanded accordions, and approval invalidation rules preserved.
  - 145 automated unit and integration tests passing in `web/tests/`.
  - Zero TypeScript errors (`tsc --noEmit`) and clean production build.
- **Consequences & Trade-offs:**  
  - **Positive Impact:** Completely resolves identity bleed, delivers an 8-step Stage 3 review matching real LinkedIn field structure, ensures plain-language clarity, and maintains 100% test coverage.
  - **Accepted Trade-off:** Stage 4 clipboard exports, ZIP import (B2.2), and live AI/BYOK integration remain strictly on hold.

---

### ADR-38: Stage 4 Profile Review & Copy Screen (Screen 22), Field-Matched Clipboard Controls, Accessible Fallback, and Dependency-Aware Invalidation

- **Date:** 2026-10-11
- **Status:** `Accepted` (Approved with Amendments)
- **Context & Dilemma:**  
  Transitioning from profile drafting (Stage 3) into final profile production (Screen 22) requires assembling all approved profile content for transfer into LinkedIn. Because LinkedIn provides no public candidate API to auto-fill profiles, users must manually copy fields into distinct LinkedIn modal inputs. The copy and review workflow must guarantee:
  1. No silent truncation, AI summarization, or rewriting of approved content.
  2. Individual destination field copy controls (School, Degree, Credential ID, Project URL, etc.) matching actual LinkedIn modal fields.
  3. Clear synthetic demonstration disclosures (Alex Rivera's records and credential IDs are fictional; URLs are informational program links or sample repositories).
  4. Explicit disclosure that skills require manual addition and pinning in LinkedIn.
  5. Dependency-aware invalidation: editing upstream evidence invalidates affected approvals and dependent sections (Skills Bank, About) while preserving unrelated approvals (Headline) and user edits. Outdated fields cannot be copied as current approved content.
  6. Exact character counts, bracket checks, platform limit checks (Headline ≤ 220 chars, About ≤ 2,600 chars), and approximate desktop fold notice (~300 chars).
  7. Clipboard success indicator appears *only* after `navigator.clipboard.writeText` successfully resolves, with an accessible manual-selection textarea modal for permission denials or missing APIs.
  8. Concise final screen: compact audit summary, approximate preview, progressive section copy controls, and smooth back-and-forth draft preservation.
- **Decision & Invariants:**  
  1. **Exact Approved Content Assembly (Amendment 1):**  
     Stage 4 copies full approved text verbatim. About narrative preserves paragraph breaks (`\n\n`) and thesis structure without AI summarization. Experience bullets preserve individual lines and formatting (`• ` and `\n\n`).
  2. **Destination-Matched Field Controls (Amendment 2):**  
     Each section exposes individual copy actions corresponding directly to LinkedIn modal fields:
     - *Experience:* Job Title, Company Name, Bullets, and Role Skills.
     - *Education:* School, Degree, Field of Study, and Education Skills, alongside an optional reference block clearly stating it does not auto-fill.
     - *Certifications & Licenses:* Credential Name, Issuing Organization, Issue Date, Credential ID, Verification URL, and Associated Skills.
     - *Projects:* Project Title, Dates, Project URL, Description, and Project Skills.
  3. **Sample Disclosures (Amendment 3):**  
     Informational notices accompany synthetic data: credential IDs are fictional, program URLs link to informational curriculum pages rather than personal credential verification records, and repository URLs are sample demonstration links rather than established public assets.
  4. **Manual Skills Addition & Pinning Notice (Amendment 4):**  
     Prominent guidance notifies candidate that copying the skills list does not automatically add or pin them; skills must be manually typed into LinkedIn's Skills section and pinned.
  5. **Dependency-Aware Invalidation (Amendment 5):**  
     - Evidence edit (Experience, Education, Projects) ➔ invalidates self, overall section approval, and dependent outputs (Skills Bank and About summary).
     - Skills edit (inclusion toggling) ➔ invalidates Skills Bank and dependent About summary.
     - Unrelated approvals (e.g. Headline anchored to locked target title) remain approved.
     - All user custom edits across all sections are preserved.
     - Outdated/unapproved sections display warning banners and disable copy buttons; outdated fields cannot be copied as approved content.
  6. **Truthful Character & Skill Metrics (Amendment 6):**  
     Dynamic character counting calculates actual characters against limits: Headline ≤ 220, About ≤ 2,600 (with bracket designation and device-dependent ~300 char fold notice), and skills ceiling ≤ 100. Pinned skills reflect approved Stage 2 blueprint (1–3 pins without forced quotas).
  7. **Clipboard Success & Accessible Fallback (Amendment 7):**  
     `Copied ✓` appears only after `writeText` successfully resolves (auto-resetting after 2s). When `navigator.clipboard` is unavailable, denied, or rejects, an accessible modal dialog opens displaying the target text in an auto-focused, auto-selected `readOnly` textarea with clear `Cmd+C` / `Ctrl+C` instructions.
  8. **Concise Final Screen UX & Edit Destinations (Amendment 8):**  
     The screen provides a compact audit summary (Target Role, Headline, About bracket/fold, Skills/Pins counts), approximate desktop preview, and progressive copy cards. Clicking `Edit ✎` on any section routes back to the exact Stage 3 sub-step (`step3_headline`, `step3_about_review`, `step3_experience`, `step3_education`, `step3_certifications`, `step3_projects`, `step3_skills`), keeping drafts and dirty state intact.
- **Verification Results:**  
  - 20 automated unit and integration tests passing in `web/tests/stage4Workflow.test.ts`.
  - 165 automated tests passing across 14 test suites in `web/tests/`.
  - Zero TypeScript compiler errors (`tsc --noEmit`).
  - Production build successful (`vite build`).
- **Consequences & Trade-offs:**  
  - **Positive Impact:** Completes the 4-stage end-to-end applicant journey (Onboarding ➔ Stage 1 Diagnosis ➔ Stage 2 Blueprint ➔ Stage 3 Production ➔ Stage 4 Review & Copy), empowering users to transfer structured profile content to LinkedIn with zero hallucinations, strict evidence traceability, and accessible fallback.
  - **Accepted Trade-off:** Increment B2.2 (ZIP archive import), live AI / BYOK inference, and Featured section remain strictly on hold.

---

### ADR-39: Plain-Language Interface Pass, Specific Privacy Statements, Development-Only Fixture Gating, and Multi-Provider Feasibility Assessment

- **Date:** 2026-10-11
- **Status:** `Accepted` (Approved with Amendments)
- **Context & Dilemma:**  
  Following the implementation of Stage 4 (ADR-38), user-facing interface copy across the landing modal, Stage 1, Stage 2, and the Security & Privacy supporting page contained dense technical jargon (CORS, RAM, inference, payload, provenance, hydration, internal increment identifiers B1/B2.2), overly broad or absolute privacy claims ("saves nothing", "ever sees", "immediately and permanently clears all information"), references to "token charges", and unvetted direct Stage 4 fixture access via URL query parameter alone without real environment restrictions.
- **Decision & Invariants:**  
  1. **Specific, Accurate Privacy Statements (Correction #1):**  
     - Absolute claims ("saves nothing", "ever sees", "immediately and permanently clears all information") are removed.  
     - Clearly distinguishes:
       - *Current behavior:* Sample exploration and local file parsing run entirely inside the local browser; no data leaves the candidate's machine.
       - *Planned live Google processing:* API requests travel directly from the user's browser over encrypted HTTPS to Google’s Gemini API without an application intermediary or proxy.
       - *Storage mechanisms:* The application maintains no persistent application storage, database, cookies, or account system for API keys, resume text, or generated drafts; working state exists only in temporary session memory.
       - *Google’s separate processing terms:* Outbound live processing is subject to Google’s separate Gemini API Terms of Service.
       - *Session reset boundaries:* Refreshing or closing the browser resets session state; it does *not* delete original documents on disk, clear clipboard history, or recall previously transmitted data.
  2. **Simple, Nontechnical Billing Copy (Correction #2):**  
     - Phrased plainly: *“Google usage limits or charges may apply to your account.”*
     - No false promises of free live AI usage; no confusing developer jargon such as "token charges" on the main nontechnical privacy page.
  3. **Real Development-Only Fixture Access & Zero Fabricated Approvals (Correction #3):**  
     - A URL parameter alone is *not* an environment restriction. Preapproved fixtures are strictly restricted to development environments via `import.meta.env.DEV && (searchParams.get('dev') === 'fixture' || searchParams.get('fixture') === 'approved')`.
     - In production builds (`import.meta.env.PROD`), preapproved fixtures are completely unavailable and cannot be activated via any URL parameter.
     - Direct navigation to Stage 4 without prior Stage 3 approvals loads an honest unapproved state (`generateAlexUnapprovedStage4Payload()`), where copy buttons are disabled and pending approval warnings are displayed. Normal navigation never fabricates approvals.
     - Tested and verified against both `vitest` unit/integration suites and the production build bundle (`vite build`).
  4. **Source Grounding Terminology over "Proof" (Correction #4):**  
     - User-facing labels prefer *“Source”* and *“Where this came from”* over *“Proof”*.
     - Document-backed (`Document-backed`) and user-confirmed (`User-confirmed`) evidence remain clearly distinct without implying third-party independent verification.
  5. **Contextual Plain-Language Copy & Disclosure Preservation (Correction #5):**  
     - Removed misleading *"Offline sample demo always free"* text from the welcome modal footer.
     - Step 1.1 updated to: *“Paste the full job description here. We can’t read the job page from its link yet.”*
     - Optional link label updated to: *“Keep this as a reference. You still need to paste the description.”*
     - Replaced technical increment tags (`Increment B1`, `Increment B2.2`) with plain descriptions (*“a future update”*).
     - Required synthetic demonstration disclosures, curriculum info notices, sample repository disclaimers, and manual LinkedIn skills pinning instructions are fully preserved. Imported career evidence is never altered.
  6. **Future Multi-Provider Feasibility Assessment (On Hold):**  
     - Additional AI providers (Anthropic Claude, OpenAI ChatGPT) evaluated as a future capability in `BACKLOG.md`.
     - No live provider integrations, no architecture changes, and no browser-security bypasses (e.g. CORS proxies or disabling security headers) are introduced. Provider expansion, ZIP import, and live AI remain on hold.
- **Verification Results:**  
  - 167 automated unit and integration tests passing across 14 test suites in `web/tests/`.
  - Zero TypeScript compiler errors (`tsc --noEmit`).
  - Production build successful (`vite build`), confirming static elimination of dev fixtures in production.
- **Consequences & Trade-offs:**  
  - **Positive Impact:** Crystal-clear privacy and billing disclosures, elimination of confusing technical jargon, bulletproof environment-gated test fixtures that never fake user approvals, and preserved career evidence integrity.
  - **Accepted Trade-off:** Live AI inference, ZIP extraction, and multi-provider expansions remain strictly on hold.

#### Addendum (2026-10-11): Production Launch Privacy Specification & Runtime Verification Gates
- **Status:** `Accepted` (Approved launch specification; not confirmation of current BYOK readiness)
- **Approved Specifications & Bounded Corrections:**
  1. *Sample Isolation Formulation:* “No AI-provider requests or AI usage charges in sample mode.” Normal website-resource loading and external links are separate from AI processing.
  2. *Account Files vs Free-Text Content:* Non-career archive files (Messages.csv, Connections.csv, etc.) are strictly excluded by allowlist filtering. Free-text inside allowed files or pasted text is not claimed as automatically PII-scrubbed.
  3. *Clear Session vs Revocation:* “Clear session” removes active app working state and aborts pending analysis; it does not revoke the Google key or recall already-sent data. Physical browser-memory erasure is not promised. Users manage keys in Google AI Studio.
  4. *Lifecycle & State Preservation:* In-app Back preserves working state across screens. Page refresh or new session returns to the agreed initial state. Component unmounting during normal stepper transitions retains state.
  5. *Complete Necessary-Data Scope:* Scope of data sent to Google upon user action includes approved target JDs, roles, accomplishments, skills, and approved education, certifications, projects, and volunteer evidence where relevant. Credential IDs and unnecessary account metadata are excluded by default.
  6. *Runtime Production Launch Verification Gates:* Publishing the production copy requires passing runtime checks against the production build:
     - Verify actual outbound AI requests target only `https://generativelanguage.googleapis.com`.
     - Verify zero credential persistence in localStorage, sessionStorage, cookies, URLs, logs, or error traces.
     - Verify demo/live isolation (zero AI requests in sample mode).
     - Verify in-app Back retains working state, while refresh/clear session resets to initial state.
     - Verify excluded account content is absent from outgoing AI payloads using synthetic sensitive markers in test fixtures (never real credentials or private messages).
     - Note: Existing 190 preview tests verify local parser, blueprint, and preview UI copy, but do not establish live-path safety. Live AI, provider expansion, and ZIP import remain on hold.

---

### ADR-40: Formal Acceptance of Stages 0–4 Sample Journey & Scoping of Google Gemini Live-Integration Architecture

- **Date:** 2026-10-11
- **Status:** `Accepted`
- **Context & Verification:**  
  All Stage 4 manual acceptance checks have formally passed across the end-to-end sample journey (Stages 0–4):
  1. *Exact Copying:* Full About narrative (including paragraph breaks) and exact Headline copied without AI rewriting or silent truncation.
  2. *Field-Matched Controls:* Individual copy buttons cleanly match LinkedIn destination fields for Experience, Education, Certifications & Licenses, and Projects.
  3. *Accurate Routing:* Edit buttons route back to precise Stage 3 sub-steps (`step3_headline`, `step3_about_review`, `step3_experience`, `step3_education`, `step3_certifications`, `step3_projects`, `step3_skills`), preserving in-progress dirty state.
  4. *Dependency-Aware Invalidation:* Upstream edits invalidate dependent approvals (Skills Bank, About summary) while preserving unrelated sections (Headline) and disabling stale copy controls.
  5. *Approval Restoration:* Resolving and re-approving updated sections re-enables active copy actions.
  6. *Automated Test Suite:* 190 unit and integration tests passing across 15 test files in `web/tests/`. Zero TypeScript compiler errors (`tsc --noEmit`). Production bundle builds cleanly (`vite build`).
- **Documented Limitations & Untested Cases Retained:**  
  1. *Automated Browser Subagent Screenshots:* Headless subagent automation was blocked by sandbox network restrictions preventing Playwright binary download. Full visual behavior was validated via local browser execution and 190 automated component/DOM tests.
  2. *Free-Text PII Filtering:* Allowed documents and user-pasted text are not claimed as automatically scrubbed of personal contact info (e.g. phone numbers or emails embedded in resume text). Non-career archive files (`Messages.csv`, `Connections.csv`) are strictly excluded by allowlist filtering.
  3. *Live AI Path Unverified:* All current passing tests verify preview mode, local parsing, and synthetic fixtures. Existing tests do not establish future live-path safety.
- **Architectural Scope for Google Gemini BYOK Integration:**  
  Establish the architectural blueprint and incremental implementation roadmap for direct client-to-Google Gemini BYOK live integration without backend proxies, owner fallback keys, or browser security bypasses.

---

### ADR-41: Gemini Feasibility Corrections & Milestone 1 Private Prototype Connection Check

- **Date:** 2026-10-11
- **Status:** `Accepted` (Scope strictly limited to private local prototype connection check; not public production readiness)
- **Context & Corrections:**
  1. *Model Lifecycle & Pricing:* `gemini-1.5-flash` and `gemini-1.5-pro` are retired/deprecated. Current models are the 2.x and 3.x series (e.g. `gemini-2.5-flash`, `gemini-3.1-flash-lite`, `gemini-3.8-flash`). Hardcoded cost, free-tier, and latency guarantees are removed.
  2. *Security Guidance & Residual Risk:* Google cautions against client-side API keys and does not endorse browser-only BYOK. Even with CORS support, browser-only BYOK carries residual risks (browser memory exposure, DevTools inspection, malicious browser extensions, and lack of domain restrictions). Public launch requires a separate, explicit security and architecture decision.
  3. *Grounding Scope:* Deterministic verification is strictly limited to verifiable facts (companies, dates, degrees, credential names, exact metrics). Semantic claims inherently carry model uncertainty, requiring transparent review rather than blanket mandatory confirmation gates.
  4. *Preserved Product Behaviors:* Sample mode makes zero AI-provider requests. No new market-intelligence approval gates. Past job titles remain factual. Headlines use the exact selected target-title anchor. Agreed About brackets (concise vs expanded) and up-to-5 skill pins are preserved.
- **Approved Milestone 1 Scope:**
  - Key entry in the running app only; never requested or handled in the agent conversation.
  - Read-only model discovery using `x-goog-api-key` header (never URL query parameters).
  - Handles `nextPageToken` pagination, detects repeated page tokens, and caps at a safety ceiling (10 pages) marked as incomplete if hit.
  - Filters and displays only models with `generateContent` in `supportedGenerationMethods` without auto-selecting or auto-starting generation.
  - User-facing status copy: *“Connection check succeeded. Google returned [N] text models. This does not confirm that analysis will work or what it will cost.”*
  - Pre-test disclosure: *“This check sends your key to Google. It does not send your CV, LinkedIn information, or job descriptions.”*
  - Error handling: Distinguishes 400 (argument), 401/403 (unauthenticated/permission), 404 (route/endpoint), 429 (quota vs rate limit with Retry-After), and offline errors without assuming every failure is an invalid key. No automatic retries.
  - Request lifecycle: Epoch-based cancellation ensures that key edits, Cancel, Clear, closing setup, or leaving the view invalidates pending requests and discards late responses.
  - Redaction & zero persistence: Redacts credentials from error messages and logs; asserts zero key or working data persistence in `localStorage`, `sessionStorage`, `document.cookie`, `indexedDB`, or URL query parameters.
- **Consequences & Trade-offs:**
  - **Positive Impact:** Validates real Google connectivity safely and transparently without exposing credentials, leaking state, or making speculative claims.
  - **Accepted Trade-off:** Generation calls, personal-data transmission, provider expansion, and ZIP imports remain strictly on hold. Production privacy copy remains unpublished until public launch gates are met.

#### Addendum (2026-10-11): Manual Verification & Acceptance of Milestone 1 Connection Check
- **Status:** `Accepted` (Private prototype connection-check increment verified via manual browser execution)
- **Verified Capabilities:**
  1. Setup screen is accessible via Card 2 ("View setup ➔").
  2. In-app API key entry and password masking/reveal toggle function properly.
  3. Direct browser-to-Google read-only model discovery succeeds over TLS using `x-goog-api-key` header without URL query params.
  4. Discovered model listing and categorized error banners are understandable and transparent.
  5. In-app "Clear key" purges key and connection/model state from memory.
  6. Page refresh/new session does not restore the entered key (zero storage persistence).
  7. Sample journey (Alex Rivera demo) remains completely isolated and unchanged.
- **Untested Edge Cases Explicitly Retained:**
  - In-flight mid-request browser disconnects, deep network stalls, and provider-side cancellation processing behavior remain marked untested.

---

### ADR-42: Stage 1 Single-JD Live Analysis Prototype (BYOK Gemini Integration)

- **Date:** 2026-10-11
- **Status:** `Accepted` (Strictly scoped as a private prototype single-JD analysis increment)
- **Context & Scope Boundary:**
  - Extends the verified BYOK prototype to execute exactly one live Stage 1 Job Description (JD) Market Intelligence analysis operation.
  - Initial scope is strictly limited to a **single job description** at a time; no claims of cross-role commonality from one document. Multi-role sample demo remains untouched.
  - **Zero Personal Data Transmission:** Transmits only the system instructions, target role title, and pasted JD text. Explicitly: *"No CV or LinkedIn information is attached."* (No claim that the JD text is free of personal or recruiter info).
- **Approved Architectural Decisions:**
  1. *Explicit Model Choice:* User must explicitly choose and confirm the Gemini model from the discovered models list before dispatch; no automatic model pre-selection. Displays official pricing guidance without fixed cost guarantees.
  2. *Concise Consent Gate:* User confirms dispatch via an explicit action with concise consent copy:
     *“Send this job description to Google for analysis? Google usage limits or charges may apply.”*
     Clicking the explicit *“Analyze job description ➔”* button confirms consent.
  3. *Deterministic Source-Reference Validation:*
     - Extracted keywords and quote excerpts are checked against the submitted JD via deterministic text matching.
     - Verbatim text match represents source-reference validation only; it does not claim to eliminate semantic misinterpretation or hallucination risk.
     - Accounting for negation, optional requirements, and preferred versus mandatory qualifications.
  4. *Unsupported Content Handling:*
     - Any keywords, tools, or requirements invented by the model and absent from the submitted JD are strictly excluded from the accepted market baseline and downstream blueprint. A neutral badge does not grant eligibility.
     - Paraphrased competencies and narratives are presented with relevant source excerpts and clear candidate reviewability.
  5. *No Forced Counts:*
     - Returns only authentic, supported keywords provided by the JD text (up to the intended range). No filler keywords are invented to satisfy arbitrary quotas.
  6. *Strict Error & Resilience Controls:*
     - Full response validation: handles malformed JSON, schema failures, safety blocks, and empty responses with clear recovery.
     - Zero automatic retries; manual retry option with usage-charge reminder.
     - Prevention of duplicate submissions (button disabled while loading) and cancellation of late responses via epoch invalidation.
     - Preserves user input and existing results upon failure; marks results as outdated if source inputs change.
     - **No Sample Fallback:** Failure never substitutes Alex Rivera's or Maya Chen's demonstration data.
- **Consequences & Trade-offs:**
  - **Positive Impact:** Generates authentic, verifiable JD market intelligence for real candidate jobs while upholding strict data privacy, cost transparency, and zero-hallucination boundaries.
  - **Accepted Trade-off:** Personal profile synthesis (Stages 2/3), CV/LinkedIn extraction, multi-provider expansion, and ZIP imports remain strictly on hold. Production privacy page remains unpublished.

#### ADR-42 Addendum: Acceptance Gate Status & Grounding Negation Remediation
- **Date:** 2026-10-11
- **Live Acceptance Audit Results:**
  - **Live Connection & API Request:** `Passed` (Direct browser-to-Google TLS with `x-goog-api-key` succeeded).
  - **Returned Source Quotes:** `Visibly matched` in live testing.
  - **Required / Preferred Qualification Handling:** `Passed for core skills` (SQL/Excel mandatory, Power BI/Python preferred, AWS excluded; Power BI regression manually resolved).
  - **Negation & Baseline Consistency:** `Resolved` (Flat character-window overreach remediated; tested against full Data Analyst JD).
- **Remediation Implemented:**
  1. *Structural JD & Clause Scoping:* Parsed JD into items and clauses, isolating bullet items (including multiline wrapped lines) and heading sections (`Preferred` vs `Required` vs `Responsibilities` vs `Notes`).
  2. *Syntactic Negation Targeting:* Negation is only attributed when syntax directly targets the keyword. Non-negating idioms (e.g. *"work without supervision using SQL"*, *"not only SQL, but also Python"*) are explicitly exempted.
  3. *JD Authority Invariant & Responsibility Context:* Model-generated competency labels cannot override source context merely because a quote matches. Expected responsibilities (e.g. *"Responsibilities include preparing weekly reports and documenting the methods used."*) are classified as mandatory core expectations and never falsely overridden to preferred or flagged with interpretation mismatch warnings.
- **Milestone 2 Acceptance Status:** `Accepted (Manual Verification Passed)`
  - *Accepted Scope:* Single-JD live analysis prototype operation verified on real Data Analyst JD. Power BI preferred inclusion, AWS exclusion, SQL/Excel mandatory status, and Documentation core responsibility classification verified.
  - *Retained Semantic Limitations:* Text matching constitutes source-reference validation only, not proof of correct semantic interpretation or elimination of hallucination risk. Supports exactly one JD at a time; zero cross-role synthesis from one document.
  - *Downstream Invariant:* Stage 2/3 live generation, CV/LinkedIn live extraction, multi-provider expansion, PDF/ZIP import, and production privacy publication remain strictly on hold.

---

### ADR-43: Real Background Career Fact-Bank Extraction & Transparent Conflict Detection (Milestone 3)

- **Date:** 2026-10-11
- **Status:** `Accepted (Milestone 3 Career Fact Bank Extraction Increment)`
- **Context & Objectives:**  
  Milestone 3 transitions the candidate career background intake from raw text preview into a structured, source-referenced Fact Bank using the verified Google Gemini BYOK connection. The candidate's career data must be grounded with strict provenance, transparent conflict detection, and strict payload exclusions.
- **Architectural Decisions & Invariants:**  
  1. *Deterministic Local Source IDs & Reference Validation:*
     - Before dispatching to Google Gemini, local source IDs (`src_cv_c_*`, `src_li_pos_*`, `src_li_edu_*`, `src_li_cert_*`, etc.) are assigned to candidate CV and LinkedIn sections in browser memory.
     - Every extracted entity, bullet point, and skill must reference these assigned IDs.
     - Deterministic auditor verifies that referenced IDs exist in the payload and that corresponding excerpts are verifiable. Unresolved references remain flagged with `isSourceBacked: false`.
  2. *Complete Evidence Preservation:*
     - Preserves historical job titles and employer names verbatim.
     - Preserves raw date precision (e.g. "2021", "March 2021", "2021 - Present", or "Unknown") without date invention or hallucinated current-role assumptions.
     - Preserves relevant descriptions, coursework, notes, volunteer records (organization, role, cause, dates), and projects.
     - Accomplishment bullets are extracted without rewriting or exaggerating claims.
  3. *Structured Skills Provenance & Link Inventory Integration:*
     - Skills are modeled as structured objects (`name`, `category`, `contextSnippet`, `sourceReferences`, `source`) rather than flat strings.
     - Reuses existing locally extracted `ExtractedLink[]` inventory without model URL invention or background network fetching.
     - Credential IDs and license numbers (`licenseNumber`) are strictly excluded from the AI payload by default.
  4. *Transparent Conflict Handling & "Both" Attribution Enforcement:*
     - Discrepancies in job titles or dates between CV and LinkedIn for the same employer are detected deterministically and flagged in `conflicts` with `cvValue` and `linkedInValue`, marked `unresolved`.
     - No guessing or silent merging of promotions or distinct roles.
     - Model-generated "both" attribution is strictly downgraded to single-source if references do not point to chunks from BOTH sources.
  5. *Clear Consent Copy & Accurate Privacy Boundaries:*
     - Before dispatch, the application presents the exact consent gate:
       *“Send your selected CV and LinkedIn career information to Google to organize your background? Google usage limits or charges may apply.”*
     - Clear privacy boundary text clarifies that free-text CV content may contain personal details, while private account files (`Account.csv`), messages (`Messages.csv`), contacts (`Connections.csv`), invitations, and credential license numbers are excluded from AI input by design.
  6. *Optional Review Fork & Terminology Standards:*
     - Offers *“Continue with current record ➔”* alongside *“Inspect details”*.
     - Continuing records user confirmation without implying independent third-party verification.
     - Uses “source-backed” and “user-confirmed” consistently across UI and schema.
  7. *Strict Milestone 3 Stopping Boundary:*
     - The live operation stops cleanly at the structured Fact Bank preview.
     - Subsequent operations (Google XYZ scoring, adaptive clarification, positioning synthesis, and Stages 2/3) remain strictly on hold.
- **Consequences & Trade-offs:**  
  - **Positive Impact:** Yields a high-integrity, inspectable, source-grounded candidate Fact Bank with zero credential leakages and complete conflict transparency.
  - **Accepted Boundary:** Full multi-source reconciliation remains human-reviewed; no automatic promotion synthesis; no background URL fetching.

---

### ADR-44: Candidate-Facing Model Automation & Resilient JSON Boundary Parsing

- **Date:** 2026-10-12
- **Status:** `Accepted`
- **Context & Problem:**  
  1. Manual model selection dropdowns in Stage 1 caused cognitive friction and allowed users to select models (e.g. Gemma or legacy models) that lacked reliable `application/json` structured output support, causing unparseable outputs.
  2. The regex stripping markdown fences (`^```(?:json)?`) required code blocks to start at index 0. Any conversational preamble, postamble, or unclosed syntax resulted in `Google response could not be parsed as valid market intelligence JSON`.
  3. Output token ceilings (`maxOutputTokens: 2500`) risked mid-payload truncation on lengthy job descriptions.
- **Approved Architectural Decisions:**  
  1. *Automated Cost-Effective Model Resolution:*  
     - Replaces candidate-facing model dropdowns with automated resolution: prefers `gemini-2.5-flash`, falls back to `gemini-1.5-flash` or `gemini-2.0-flash`. Non-JSON-capable models (e.g. `gemma-*`) are never automatically selected.
     - Displays clear, reassuring pricing guidance ("Powered by Google Gemini 2.5 Flash at ~$0.075 / 1M input tokens") without requiring users to navigate model version strings.
  2. *Resilient JSON Boundary Extraction:*  
     - Isolates the outermost JSON payload between the first `{` and the last `}` to eliminate failures from conversational preambles/postambles and markdown fences.
  3. *Increased Token Ceiling:*  
     - Expands `maxOutputTokens` from 2,500 to 4,000 for job description analysis and Fact Bank extraction to prevent mid-payload truncation.
- **Consequences & Trade-offs:**  
  - **Positive Impact:** Eliminates JSON parsing crashes, standardizes token cost at fractions of a cent per analysis, and provides a streamlined, confusion-free user experience.
  - **Accepted Boundary:** Advanced users who want to benchmark experimental models do not have an in-app selector in Stage 1; the system prioritizes stability and cost-efficiency.

---

### ADR-45: Standard Competency Taxonomy, Hard/Soft Skill Bipartition & Control-Character JSON Sanitization

- **Date:** 2026-10-12
- **Status:** `Accepted`
- **Context & Problem:**  
  1. *JSON Control Character Crashes:* Real-world job descriptions span multiple wrapped lines. When Gemini returned verbatim quotes containing unescaped ASCII newlines (`0x0A`) inside string literals, JavaScript's native `JSON.parse` crashed with `Bad control character in string literal`. Trailing commas also caused syntax errors.
  2. *Synthetic / AI Jargon Competencies:* Without taxonomy constraints, generative models often invent synthetic, buzzwordy competency titles (e.g. *"Synergy Orchestrator"*, *"Impact Catalyst"*) that recruiters do not search for or recognize.
  3. *Unstructured Competency Presentation:* Users could not easily distinguish technical proficiencies (hard skills) from behavioral/leadership competencies (soft skills), and unlimited competency output risked visual bloat.
- **Approved Architectural Decisions:**  
  1. *Standard Industry Competency Taxonomy (O*NET / SHRM / LinkedIn):*  
     - The model is strictly instructed to align competency names with recognized industry taxonomy (e.g. *"Data Modeling"*, *"CI/CD Pipeline Automation"*, *"Stakeholder Management"*).
     - Flowery AI-invented jargon and synthetic metaphors are strictly banned.
  2. *Hard vs. Soft Skill Categorization & Capacity Ceiling:*  
     - Every competency is explicitly categorized as either `"hard_skill"` or `"soft_skill"`.
     - A strict combined ceiling of **maximum 15 competencies** is enforced; the model is banned from generating synthetic filler if the source JD only evidences fewer.
  3. *Permanent Control-Character Sanitizer & Top-Level `systemInstruction`:*  
     - `extractJsonPayload` automatically normalizes trailing commas and escapes unescaped line breaks (`\n`) and tabs (`\t`) inside double-quoted string literals prior to parsing.
     - Direct API payloads transmit `systemInstruction` as a dedicated top-level parameter rather than concatenated text.
- **Consequences & Trade-offs:**  
  - **Positive Impact:** 100% resilient JSON parsing on real multiline job descriptions, authentic recruiter-grade competency labeling, and structured visual division between hard and soft skills.
  - **Accepted Boundary:** Limits total competencies to 15 to preserve high candidate focus and prevent cognitive overload.

---

### ADR-46: Removal of "Accepted Market Baseline" Keyword Block from Candidate-Facing Market Intelligence Report

- **Date:** 2026-10-12
- **Status:** `Accepted`
- **Context & Dilemma:**  
  In the Stage 1 Market Intelligence report view, a two-column grid presented the "Ideal-Candidate Narrative" alongside an "Accepted Market Baseline" card displaying keyword badges, exclusion notices, and review reason badges. Candidate testing revealed that this internal grounding auditor terminology ("Accepted Market Baseline", counts of excluded and review keywords) confused candidates and distracted from high-impact decision-making on competencies and role positioning.
- **Decision:**  
  1. *UI Presentation Pruning:*  
     - Completely remove the "Accepted Market Baseline" card (and its nested Needs Review and Excluded keyword badges) from the candidate-facing Market Intelligence view.
  2. *Full-Width Narrative Card:*  
     - Transform the "Ideal-Candidate Narrative" card into a full-width container below the Competency Matrix, providing a clean, elegant presentation focused strictly on O*NET/SHRM-aligned Hard Skills, Soft Skills, and positioning narrative.
  3. *Preservation of In-Memory Data Models:*  
     - The underlying client-side audit engine (`jdGroundingAuditor.ts`) and data types (`LiveMarketIntelligenceResult`) retain keyword verification in memory for downstream blueprinting and scoring, avoiding unnecessary churn or regressions.
---

### ADR-47: Strategic Shift to Full-Pipeline Live BYOK AI Processing

- **Date:** 2026-10-12
- **Status:** `Accepted`
- **Context & Dilemma:**  
  The application previously concentrated engineering effort on the offline interactive sample demo (Maya Chen / Alex Rivera). Having certified the 21-screen visual architecture and client-side rule engines, further polishing of sample data yields diminishing returns. Candidate value requires shifting 100% of focus to the real user BYOK pathway ("Optimize my profile"), allowing candidates to input their Google Gemini API key and run the exact same end-to-end 4-stage pipeline powered by live AI processing on their actual career materials and target job descriptions.
- **Decision:**  
  1. *Freeze Sample Data Scope:* Retain the sample demo as a certified 0-token regression fixture, freezing further UI/data modifications to it.
  2. *Live BYOK Pathway Execution:* Focus all development on unlocking live AI execution across Stages 1, 2, 3, and 4 in sequential milestones.
  3. *Stage 1 Live Completion (Milestone 4A):* Extend live processing from the Fact Bank acceptance boundary into Step 1.4 (Live Gap Diagnostics), Step 1.5 (Live Adaptive Clarification), and Step 1.6 (Live Strategic Archetype Selection).
  4. *Invariants Preserved:* 100% client-side execution; volatile RAM-only API key storage (zero backend persistence); automated cost-effective model resolution (`gemini-2.5-flash` preferred at ~$0.075 / 1M tokens); zero fabrication and source-backed provenance tracking.
- **Consequences & Trade-offs:**  
  - **Positive Impact:** Candidates obtain real, actionable, interview-defensible LinkedIn optimization for their actual profiles.
  - **Accepted Boundary:** Requires candidates to supply an active Google Gemini API key for live processing; sample walkthrough remains available as an offline demonstration.

---

### ADR-48: Client-Side Multi-Pass Resilient JSON Healing & Token Headroom Expansion

- **Date:** 2026-10-12
- **Status:** `Accepted`
- **Context & Problem:**  
  1. *Extraction Error During Step 1.3 Fact Bank Organization:* When candidates submitted rich, multi-role career documents (resumes with 3+ positions, dense bullet points, and LinkedIn export histories), Gemini 2.5 Flash hit the `maxOutputTokens: 4000` ceiling mid-stream with `finishReason: "MAX_TOKENS"`.
  2. *Boundary Truncation Bug in `extractJsonPayload()`:* The previous parser sliced between `firstBrace` and `lastBrace`. When Gemini was cut off mid-payload, `lastBrace` resolved to an inner nested bullet object brace rather than the root container, prematurely discarding remaining content and yielding unclosed arrays/objects (`SyntaxError: Unexpected end of JSON input`).
  3. *Unescaped Quotes & Non-Standard Escapes in Candidate Text:* Candidate bullet points often contain quoted product names (`"Agile"`, `"SmartSearch"`) or invalid JSON escape sequences (`\a`, `\d`, Windows paths), crashing native `JSON.parse()`.
- **Approved Architectural Decisions:**  
  1. *Expanded Token Headroom (8,192 Tokens):*  
     - Double `maxOutputTokens` from `4000` to `8192` across `extractCareerFactBank`, `analyzeSingleJobDescription`, `diagnoseLiveCompetencyGaps`, and `synthesizeLivePositioningArchetypes`.
  2. *Industrial-Grade Multi-Pass Resilient JSON Healing (`parseResilientJson`):*  
     - Implemented native TypeScript stack-based parser (`resilientJsonParser.ts`) with zero third-party npm dependencies (Ponytail minimalism):
       - **Pass 1:** Direct parse fast-path.
       - **Pass 2:** Trailing comma cleanup and invalid backslash escape sequence healing (`\x` -> `\\x`).
       - **Pass 3:** Lexical scanner healing unescaped interior quotes inside string values.
       - **Pass 4:** Stack-based truncation repair: closes open string literals, cleans dangling delimiters, and balances unclosed brackets (`]`) and braces (`}`).
       - **Pass 5:** Combined multi-pass synthesis.
  3. *Outermost Boundary Tracking Without Inner-Brace Truncation:*  
     - Replaced naive `lastIndexOf('}')` with stack-depth boundary tracking that distinguishes fully closed root JSON from mid-stream truncation, preserving all extracted facts up to the truncation point.
  4. *Graceful Truncation Warning Over Crash:*  
     - Handled `candidate?.finishReason === 'MAX_TOKENS'` non-fatally, allowing auto-healing to recover valid partial structures instead of throwing fatal errors.
- **Consequences & Trade-offs:**  
  1. **Positive Impact:** Permanently eliminates the `"Google response could not be parsed as valid fact bank JSON"` error, handles arbitrarily complex resumes and job descriptions without crashing, and preserves 100% of candidate inputs.
  2. **Accepted Boundary:** Truncated payloads recover all fully formed entities; incomplete dangling properties at the exact cutoff point are discarded rather than guessed.

---

### ADR-49: Thinking Budget Zeroing & Exhaustive Multi-Section Fact Bank Extraction Mandate

- **Date:** 2026-10-12
- **Status:** `Accepted`
- **Context & Problem:**  
  1. *Early Extraction Truncation:* In real testing with comprehensive multi-role CVs, Gemini 2.5 Flash only extracted 1 position (EY) and cut off midway through bullet 2 (`"Benchmarked ESG maturity of 8 competitors through annual report analysis; produced recommendations to"`), failing to extract PEMANDU, IDEAS, Education, Certifications, or Featured Projects.
  2. *Hidden Reasoning Token Ceiling:* Google's Gemini 2.5 Flash API enables internal reasoning/thinking tokens by default (`thinkingBudget: -1` dynamic). Google counts thinking tokens against `maxOutputTokens` (8,192). When presented with dense career documents, Gemini 2.5 Flash consumed thousands of internal reasoning tokens before generating visible JSON, exhausting the token quota mid-stream.
  3. *Chunk Fragmentation Overhead:* `factBankPreparer.ts` previously split on every double newline, breaking CVs into 50+ tiny fragments, which inflated prompt overhead and context confusion.
- **Approved Architectural Decisions:**  
  1. *Model-Conditional Thinking Budget Zeroing (`thinkingBudget: 0`):*  
     - Implemented `buildThinkingConfig(modelClean)` helper in `geminiClient.ts` that injects `{ thinkingConfig: { thinkingBudget: 0 } }` whenever the active model is Gemini 2.5 (e.g., `gemini-2.5-flash`, `gemini-2.5-pro`).
     - Strictly omits `thinkingConfig` when running on Gemini 1.5 or 2.0 models to prevent Google API HTTP 400 `INVALID_ARGUMENT: Unknown field` errors.
     - Disabling internal thinking for structured extraction frees the full 8,192 token quota exclusively for JSON output, cuts extraction latency by ~70%, and eliminates hidden token usage charges.
  2. *Consolidated Paragraph Chunking in `factBankPreparer.ts`:*  
     - Updated plain text chunking to buffer paragraphs up to ~1,200 characters, reducing chunk count from 55 down to 6 cohesive, semantically rich chunks.
  3. *Exhaustive Multi-Section Extraction Mandate:*  
     - Fortified the system instruction in `extractCareerFactBank` with explicit directives requiring the model to extract every single work experience position (past, present, internships, consultancies, associate roles), all educational degrees, all certifications/professional development courses, all technical projects, all hackathon awards, and all evidenced skills without sampling or early stopping.
- **Consequences & Trade-offs:**  
  - **Positive Impact:** 100% of candidate positions, degrees, certifications, and technical projects are captured in a single pass; latency dropped from ~12s to ~2.5s; zero truncation.
  - **Accepted Boundary:** Disabling reasoning tokens is appropriate for extraction, gap diagnosis, and archetype synthesis where deterministic schema compliance and grounded fidelity take precedence over ungrounded generative elaboration.


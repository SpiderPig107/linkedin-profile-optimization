# Product Requirements Document (PRD)
## Project: Job-Application-Automation (LinkedIn Profile Optimizer MVP)

> **Document Status:** `Approved Baseline (v1.0)`  
> **Document Owner:** Product Management & Rapid  
> **Target Audience:** Engineering, Security Reviewers, QA, Product Stakeholders  
> **Source Intent & Specs:** [`intent/intent.md`](./intent.md) • [`intent/PROCESS_FLOW.md`](./PROCESS_FLOW.md) • [`intent/DECISION_LOG.md`](./DECISION_LOG.md) • [`intent/BACKLOG.md`](./BACKLOG.md)  
> **Security Governance Gate:** Required input for SecReview Gate 1 (STRIDE Threat Model via `appsec-reviewer`)

---

## 1. Executive Summary & Vision

### 1.1 The Problem Space
High-performing mid-career to executive professionals face three catastrophic failure modes when positioning themselves on LinkedIn:
1. **The Recruiter Invisibility Problem:** Recruiters search LinkedIn using strict Boolean queries and standardized taxonomy terms. If a candidate’s profile uses non-standard phrasing (e.g., *"investor model audit"* instead of *"Commercial Due Diligence"*), their profile remains completely invisible in recruiter candidate pools.
2. **The AI Hallucination & Defensibility Trap:** Generic AI tools (e.g., raw ChatGPT) blindly stuff profiles with buzzwords and unverified skills from job descriptions that the candidate never performed. In technical interviews, candidates freeze under questioning on these claims, destroying candidate credibility.
3. **The Robotic AI Cliché Marker:** Modern recruiters instantly recognize and discard profiles saturated with synthetic AI writing clichés (*"spearheaded"*, *"delved"*, *"testament to"*, *"not just X, but also Y"*).

### 1.2 The Solution & Vision
**Job-Application-Automation (Phase 1 MVP)** is a high-converting, recruiter-grade LinkedIn Profile Optimization web application. Grounded in a bottom-up proof architecture, the system parses target job descriptions as an active lens, audits candidate career records against real market demand keywords, eliminates AI writing markers, and delivers 100% interview-defensible profile assets tailored for 1-click clipboard transfer into LinkedIn.

---

## 2. Target Personas & Core User Scenarios

### 2.1 Primary Persona: "The Career Changer & Mid-Career Lead" (e.g., Elena / David / Career Pivoter)
* **Profile:** Career changers and professionals (4–12+ years experience) considering one or more target roles (potentially in different functional areas or industries).
* **Pain Point:** Possesses genuine achievements but struggles to translate non-linear or multidisciplinary experience into punchy, high-ranking recruiter SEO copy without sounding like a generic corporate bot.
* **Core Need:** A tool that respects their factual boundaries, auto-aligns search phrasing across target JDs, and structures their narrative around verifiable Google XYZ proof.

### 2.2 Secondary Persona: "The Evaluating Hiring Manager / Recruiter"
* **Behavior:** Spends 6–8 seconds scanning a profile. Reads the first 2–3 lines (above the fold) of the About section, scans the top 1–2 most recent roles for quantified impact, and filters candidates by the Top 5 Pinned Skills.

---

## 3. Product Architecture & User Journey (4-Stage Pipeline)

```
┌──────────────────────────────────────────────────────────────────────────────────────────────────┐
│  STAGE 1: Market Intelligence & Intake Lens (Instant value <5s, Google XYZ sufficiency audit)    │
│                                              ↓                                                   │
│  STAGE 2: Recruiter SEO Blueprint & Keyword Architecture (Two-sided audit, zero-hallucination)   │
│                                              ↓                                                   │
│  STAGE 3: Bottom-Up Production Rewrites (Inline Anti-AI filter, universal accordion, about gate) │
│                                              ↓                                                   │
│  STAGE 4: Quality Standards Audit & 1-Click Clipboard Export Suite (Zero truncation, copy drawers)│
└──────────────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 4. Functional Requirements (FRD)

### Phase 1: Market Intelligence & Background Intake (Stage 1)

#### FR-1: 2-Card Goal-Led Onboarding Gate & Progressive Setup Disclosure
* **FR-1.1:** The application home screen presents exactly 2 distinct user-goal pathways ([`ADR-26`](./DECISION_LOG.md#adr-26-transition-from-3-door-gate-to-2-door-gate-decommissioning-hosted-server-trial), [`ADR-28`](./DECISION_LOG.md#adr-28-interactive-offline-sample-demo-superseding-video-walkthrough--volatile-ram-only-storage-standard)):
  1. *Card 1: Try a sample:* Explore the app with an example profile. Helper note: "No setup or API key needed." Action: "Explore sample". Interactive offline sample-data walkthrough using the prepared Alex Rivera baseline (`DS-01`; Maya Chen preserved as internal regression fixture). Requires no API key, no personal resume upload, no live AI inference, and zero owner key fallback. Displays persistent indicator: `"Demo mode · Sample profile · No live AI processing"`. *(Status: Implemented & Tested).*
  2. *Card 2: Optimize my profile:* Use your own background and target jobs. Requirement: "Requires your own Google Gemini API key" prominently visible. Helper note: "Don’t have one? We’ll show you how to get it." Secondary inline link "What’s an API key?" expanding: *"An API key lets this app use Google Gemini through your Google account."* Action: "Connect API key & proceed". *(Status: Implemented & Tested for Stage 1 BYOK; Stages 2–4 remain on hold).*
* **FR-1.2:** Progressive Disclosure Setup View: Clicking "Connect API key" opens the connection verification modal ([`ADR-44`](./DECISION_LOG.md#adr-44-candidate-facing-model-automation--resilient-json-boundary-extraction)):
  - Header with "Back to welcome" button.
  - Active preview input for Google Gemini API key with Show/Hide toggle.
  - Direct links to Google AI Studio (`https://aistudio.google.com/apikey`) and official setup guide.
  - Live connection verification against Google (`verifyGeminiConnection`) with automated cost-effective model resolution (`gemini-2.5-flash` preferred at ~$0.075 / 1M tokens; Gemma excluded).
  - Setup instructions, note that Google usage charges/limits may apply, and volatile session-only memory handling explanation.
  - Unobtrusive link to full Stage 0 Security & Privacy supporting page.
* **FR-1.3:** Decommissioned Hosted Server Trial: The application contains zero hosted proxy servers, zero backend databases, and zero server-side developer credentials. No fallback to the owner's paid key is permitted ([`ADR-26`](./DECISION_LOG.md#adr-26-transition-from-3-door-gate-to-2-door-gate-decommissioning-hosted-server-trial)).

#### FR-2: Target Roles & JDs Pre-Ingestion Lens (<5s Time-to-Value)
* **FR-2.1:** Sequence Inversion: The application prompts the candidate to input their target role titles and job descriptions *first* (Step 1.1), before requesting any personal CV data ([`ADR-02`](./DECISION_LOG.md#adr-02-target-roles--jds-pre-ingestion-lens)).
* **FR-2.2:** Immediate Market Intelligence Output: Upon submitting target JD(s), the system generates and displays ([`ADR-42`](./DECISION_LOG.md#adr-42-stage-1-single-jd-live-market-intelligence-architecture), [`ADR-45`](./DECISION_LOG.md#adr-45-standard-competency-taxonomy-hardsoft-skill-bipartition--control-character-json-sanitization), [`ADR-46`](./DECISION_LOG.md#adr-46-removal-of-accepted-market-baseline-keyword-block-from-candidate-facing-market-intelligence-report)):
  - *Step 1.1.1: Competency Matrix (O\*NET / SHRM Aligned):* Maximum 15 competencies partitioned into **Technical & Domain (Hard Skills)** and **Leadership & Interpersonal (Soft Skills)**, backed by verbatim source quotes and validation badges. Flowery AI-invented jargon is banned.
  - *Step 1.1.2: Ideal Candidate Narrative:* Full-width narrative synthesis of the aggregate hiring manager's dream hire with key focus areas.
  - *Step 1.1.3: Deterministic Keyword Grounding:* Grounding auditor verifies non-negated keywords directly against submitted JD text in memory for downstream blueprinting. Raw internal auditor keyword lists ("Accepted Market Baseline", "Needs Review", "Excluded") are excluded from the candidate report UI ([`ADR-46`](./DECISION_LOG.md#adr-46-removal-of-accepted-market-baseline-keyword-block-from-candidate-facing-market-intelligence-report)). *(Status: Implemented & Tested).*

#### FR-3: Multi-Source Intake & Entity Deduplication
* **FR-3.1:** Multi-Source Background Intake: Candidates provide their background via:
  1. *CV / Resume Import:* Direct text paste, `.txt`, `.docx` (via `mammoth`), and `.pdf` (via `pdfjs-dist`) processed 100% in-browser ([`ADR-29`](./DECISION_LOG.md#adr-29-increment-b1-docx-plain-text-extraction-spec), [`ADR-30`](./DECISION_LOG.md#adr-30-increment-b1-pdf-plain-text-extraction-spec), [`ADR-31`](./DECISION_LOG.md#adr-31-increment-b1-plain-text-extraction-certification)). *(Status: Implemented & Tested).*
  2. *LinkedIn Data Export Import:* Folder selection (`webkitdirectory`) or multi-CSV upload (`Profile.csv`, `Positions.csv`, `Education.csv`, `Certifications.csv`, `Skills.csv`, `Projects.csv`) with quote-aware RFC 4180 parsing, link extraction, and 100% verbatim multi-byte encoding preservation ([`ADR-32`](./DECISION_LOG.md#adr-32-increment-b21-linkedin-folder--multi-csv-intake-strict-alignment--verbatim-encoding)). *(Status: Implemented & Tested).*
  *(Note: Live LinkedIn URL scraping was rejected/deferred due to login wall and anti-bot boundaries).*
* **FR-3.2:** Entity Resolution & Fact Bank Extraction: Extracted records compile into a structured career fact bank. Triangulation merges identical roles and surfaces source-backed vs. user-confirmed provenance ([`ADR-37`](./DECISION_LOG.md#adr-37-milestone-3-real-llm-career-fact-bank-extraction), [`ADR-43`](./DECISION_LOG.md#adr-43-milestone-3-live-fact-bank-extraction-acceptance-gate)). *(Status: Implemented & Tested up to Preview Boundary).*

#### FR-4: Factual Verification Choice Fork
* **FR-4.1:** Candidates must be presented with an explicit choice fork ([`ADR-05`](./DECISION_LOG.md#adr-05-factual-verification-choice-fork-trust-vs-audit)):
  - *Choice A (Trust & Fast-Track):* Instant progression to profile generation.
  - *Choice B (Inspect Parsed Facts):* Review an interactive parsed fact bank with editable metric tags and confidence scores.

#### FR-5: Google XYZ Sufficiency Scoring & Optional Clarification Gate
* **FR-5.1:** The engine must audit candidate accomplishments against the Google XYZ formula: `Accomplished [X] as measured by [Y], by doing [Z]` ([`ADR-09`](./DECISION_LOG.md#adr-09-google-xyz-sufficiency-scoring--optional-clarification-gate)).
* **FR-5.2:** Auto-Bypass Rule: If core roles contain complete [X], [Y], and [Z] elements, the interview stage is **automatically bypassed** with a verified green badge.
* **FR-5.3:** Optional Clarification Fork: If deficient, the system must give the user the explicit choice to answer 1–2 laser-focused multiple-choice questions or proceed as-is without forced interrogation.

#### FR-6: Strategic Positioning Archetype Selector
* **FR-6.1:** Generates 3 distinct positioning lenses:
  - *Archetype 1:* Specialist Focus A (Deep vertical domain leadership).
  - *Archetype 2:* Specialist Focus B (Technical/Quantitative operational execution).
  - *Archetype 3:* The Balanced Hybrid Translator (Bridge between technical rigor and commercial strategy).
* **FR-6.2:** The user must explicitly select one archetype to lock the positioning direction for Stages 2 and 3.

---

### Phase 2: Recruiter SEO Blueprint (Stage 2)

#### FR-7: JD-Grounded Title Lineage (Zero-Hallucination Titles)
* **FR-7.1:** The system is strictly prohibited from displaying fabricated monthly search volume numbers or unverified taxonomy badges ([`ADR-11`](./DECISION_LOG.md#adr-11-elimination-of-synthetic-search-volume--enforcing-jd-grounded-titles)).
* **FR-7.2:** Recommended title anchors must be derived directly from the candidate's target input:
  - *Option 1:* Target JD #1 Verbatim Title.
  - *Option 2:* Target JD #2 Verbatim Title.
  - *Option 3:* Synthesized Hybrid Title bridging both real JDs.
  - *Option 4:* Custom Write-in.

#### FR-8: Low-Cognitive-Load Two-Sided Keyword Audit
* **FR-8.1:** Benchmarks candidate career evidence against the 10–15 Market Demand Keywords ([`ADR-10`](./DECISION_LOG.md#adr-10-two-sided-keyword-architecture-market-demand-vs-candidate-supply)):
  1. *Satisfied Keywords:* Directly verified with concrete metrics in CV; mapped to primary anchors.
  2. *Adjacent Keywords:* Synonymous capabilities automatically aligned to high-volume recruiter vocabulary (e.g., *"investor model audit"* &rarr; *"Commercial Due Diligence"*) with zero configuration ([`ADR-13`](./DECISION_LOG.md#adr-13-low-cognitive-load-1-click-verification-for-keyword-gaps--synonyms)).
  3. *Missing Tool/Regulation Checks:* Unlisted hard requirements present a lightweight 1-click prompt: `"Target role mentions [Tool]. Have you worked with this? [Yes, add it] [No, leave it out]"`.
* **FR-8.2:** Zero Hallucination Rule: Unconfirmed missing keywords are strictly omitted from generated copy.

#### FR-9: Tier 1 Skills-to-Proof Mapping & Approval Gate
* **FR-9.1:** Maps the 10–15 satisfied core demand keywords directly to source nodes (Company, Role, Degree, Project) to unlock LinkedIn's verified badge: `"Used in: [Company X]"`.
* **FR-9.2:** Candidate UI explicitly communicates that this step focuses solely on the top 10–15 demand triggers, with the full 100-skill bank compiled in Stage 3.
* **FR-9.3:** Requires explicit candidate sign-off on the SEO Blueprint before copywriting commences.

---

### Phase 3: Bottom-Up Production Rewrites (Stage 3)

#### FR-10: Mandatory Inline Anti-AI Compilation Filter
* **FR-10.1:** All text generated across Steps 3.1 through 3.7 must pass an automated inline regex and syntactic validator against [`.agents/skills/linkedin-profile-optimization/references/SIGNS_OF_AI_WRITING.md`](../.agents/skills/linkedin-profile-optimization/references/SIGNS_OF_AI_WRITING.md) prior to UI rendering ([`ADR-15`](./DECISION_LOG.md#adr-15-inline-anti-ai-quality-filter-in-stage-3-rewrites)):
  - *Vocabulary Blacklist:* Rejects *"spearheaded"*, *"delved"*, *"testament"*, *"tapestry"*, *"beacon"*, *"foster"*, *"holistic"*, *"vibrant"*, *"game-changer"*.
  - *Syntactic Blacklist:* Rejects negative parallelisms (*"not just X, but also Y"*), copulative verb avoidance (*"stands as"*, *"serves as"*), and label inflation (*"Tier-1"*).
  - *Defensibility Standard:* All metrics must be 100% defendable under a 10-minute technical interview.

#### FR-11: Universal Accordion Pattern (Single-Screen Multi-Entry Flow)
* **FR-11.1:** Standardizes the **Universal Accordion UI** across all multi-entry sections ([`ADR-16`](./DECISION_LOG.md#adr-16-unified-accordion-experience-review--8020-recency-weighting), [`ADR-17`](./DECISION_LOG.md#adr-17-universal-accordion-interaction-standard--decoupled-credentials-architecture)):
  - *Single Screen Canvas:* Active entry is expanded for deep editing; pending entries are collapsed with status badges (`🟢 Ready for Review`, `⚪ Pending`, `✅ Approved`).
  - *Progressive Auto-Advance:* Clicking `[Approve & Go to Next Entry]` marks the current item complete, smoothly collapses it, and auto-expands the next entry.
  - *Non-Linear Mobility:* Candidate can click any collapsed header to navigate freely between entries without page reloads.
  - *Max 5 Skills Tagged per Entry:* Strict limit of 5 atomic skills associated per role, degree, or project.

#### FR-12: Work Experience Bullets & 80/20 Recency Weighting (Step 3.1)
* **FR-12.1:** Formatted strictly with the Google XYZ formula: `[Action Verb] + [Context/Problem] + [Methodology/Tool] + [Metric]`.
* **FR-12.2:** 80/20 Recency Weighting:
  - *Recent Primary Roles (Last 3–5 years):* Generates 3–4 deep Google XYZ bullets with scale metrics.
  - *Older / Junior Roles (>5 years ago):* Streamlined to 1–2 tight summary bullets.

#### FR-13: Decoupled Education (Step 3.2) & Standalone Projects (Step 3.3)
* **FR-13.1:** Education entries standardize degree credentials, honors/GPAs, and thesis focus without AI fluff.
* **FR-13.2:** Standalone Projects format technical problem, architecture, and quantified impact.
* **FR-13.3:** Conditional 1-Click Skip: Candidates without standalone portfolio projects can cleanly bypass Step 3.3 with 1 click (`[No Projects to Add → Skip to Skills Bank]`).

#### FR-14: Dynamic Organic Skills Bank (Step 3.4)
* **FR-14.1:** Automatically harvests all atomic skills tagged across Experience, Education, and Projects.
* **FR-14.2:** Organic Ceiling ("Up to 100"): Eliminates artificial backfilling. Organizes verified skills into LinkedIn categories (*Industry Knowledge*, *Tools & Technologies*, *Interpersonal Skills*) without hallucinating filler.
* **FR-14.3:** Locks the **Top 5 Pinned Skills** for the profile intro widget.

#### FR-15: Executive About Section Strategy Gate & Synthesis (Step 3.5)
* **FR-15.1:** Step 3.5.1 Strategy Gate: User selects two parameters before text is written ([`ADR-18`](./DECISION_LOG.md#adr-18-about-section-personalization-gate-narrative-angle--length-clamping)):
  - *Parameter 1 (Narrative Angle):* Non-Linear Synthesizer, Industry Thesis Contrarian, First-Principles Builder, or Custom 1-sentence prompt.
  - *Parameter 2 (Target Length):* Concise & Punchy (~1,100–1,400 chars / ~160–200 words), Balanced Executive (~1,500–1,800 chars / ~220–270 words), or Deep Storyteller (~1,900–2,200 chars / ~280–330 words).
* **FR-15.2:** The 3-Line Fold Hook Rule: Guarantees that the first 250–300 characters (~35–45 words) create an irresistible hook before LinkedIn cuts off text with `...see more`.
* **FR-15.3:** Step 3.5.2 Tailored Synthesis: Synthesizes the full narrative bottom-up using the chosen angle, clamped length, and verified metrics from Steps 3.1–3.4.

#### FR-16: Search-Calibrated Headlines (Step 3.6)
* **FR-16.1:** Generates 2–3 headline variations clamped strictly under LinkedIn's 220-character limit, distilled from the target role title + scale metrics + core tech stack.

#### FR-17: Dynamic Featured Showcase & Fallback Blueprint (Step 3.7)
* **FR-17.1:** Adapts featured cards dynamically to the candidate's real assets (no rigid 5-card mandate) ([`ADR-14`](./DECISION_LOG.md#adr-14-bottom-up-profile-synthesis-dynamic-featured-showcase-and-organic-skill-association)).
* **FR-17.2:** Proactive Fallback Blueprint: For candidates lacking visual media, automatically generates a 1-click **4-Slide Executive PDF Briefing Deck Outline** exportable as a native LinkedIn carousel.

---

### Phase 4: Quality Audit & Export Station (Stage 4)

#### FR-18: Final Quality Standards Audit & Character Clamping
* **FR-18.1:** Verifies zero mobile/desktop UI truncation across Headline (≤220 chars), About (clamped to selected bracket), and Bullets.
* **FR-18.2:** Executes a final pass confirming 100% interview defensibility and zero ungrounded claims.

#### FR-19: 1-Click Clipboard Export Suite
* **FR-19.1:** Provides individual 1-click copy drawers tailored to each specific LinkedIn field: Headline, About, Role 1 Bullets, Role 2 Bullets, Education, Skills, and Featured outline.
* **FR-19.2:** Provides a Master Action: `[Copy Entire Profile Markdown]`.

---

## 5. Non-Functional Requirements (NFR)

### 5.1 Security & Candidate Privacy (SecReview Mandate)
* **NFR-1 (Ephemeral BYOK Security):** Candidate Google AI Studio API keys must strictly be held in ephemeral browser memory (never committed, logged, or transmitted to any backend database) ([`ADR-06`](./DECISION_LOG.md#adr-06-zero-retention-ephemeral-byok-security--guided-onboarding)).
* **NFR-2 (Zero Backend CV Retention):** Candidate CV text and personal data must remain client-side, communicating directly with Google AI Studio via TLS 1.3 HTTPS.
* **NFR-3 (Historical / Superseded — Zero Server Quota Liability):** Legacy hosted trial edge rate-limiting is superseded by [`ADR-26`](./DECISION_LOG.md#adr-26-transition-from-3-door-gate-to-2-door-gate-decommissioning-hosted-server-trial) and [`ADR-28`](./DECISION_LOG.md#adr-28-interactive-offline-sample-demo-superseding-video-walkthrough--volatile-ram-only-storage-standard). The application operates with zero server proxies and zero owner API key fallback; the interactive demo runs 100% offline in browser memory at 0 tokens, and live optimization runs on direct BYOK client egress. *(Status: Implemented & Certified via demoModeIsolation tests).*

### 5.2 Quality & Anti-AI Standards
* **NFR-4 (Automated Vocabulary & Grammar Linting):** 100% automated enforcement of `SIGNS_OF_AI_WRITING.md`. Zero instances of blacklisted vocabulary or negative parallelisms in output.
* **NFR-5 (Defensibility Guarantee):** Zero hallucinated tools, metrics, or credentials. Missing metrics must remain flagged or omitted.

### 5.3 Performance & Ergonomics
* **NFR-6 (Response Latency):** Intermediate generation steps (headlines, single role accordion) must stream or return within <3 seconds.
* **NFR-7 (Responsive UI):** All rendered profile previews must support high-fidelity desktop and mobile viewports.

---

## 6. Success Metrics & Key Performance Indicators (KPIs)

1. **Pipeline Completion Rate:** >75% of users who complete Stage 1 reach the Stage 4 Export Station.
2. **Time-to-First-Value:** <5 seconds to display the Competency Matrix & Ideal Archetype in Step 1.1.
3. **Interview Defensibility Bar:** 100% of generated bullet points backed by verified candidate inputs.
4. **Anti-AI Quality Pass Rate:** 100% zero-tolerance pass rate on automated `SIGNS_OF_AI_WRITING.md` validation.
5. **1-Click Copy Engagement:** >90% of completed sessions trigger at least 2 clipboard export actions.

---

## 7. Out-of-Scope Boundaries (Phase 1 MVP)

The following capabilities are formally deferred to [`intent/BACKLOG.md`](./BACKLOG.md) to preserve Phase 1 engineering focus:
1. **Multi-Agent CV & Cover Letter Spokes:** 2-page tailored CVs, ATS scorecards, and cover letters ([`ADR-01`](./DECISION_LOG.md#adr-01-radical-scope-reduction-linkedin-first-mvp)).
2. **Social Proof Playbook:** Automated recommendation request generation ([`ADR-19`](./DECISION_LOG.md#adr-19-radical-scope-discipline-deferring-social-proof-playbook-to-backlog)).
3. **Binary File Parser:** Native `.pdf` and `.docx` file drag-and-drop parsers.
4. **Automated LinkedIn Bot Actions:** Direct scraping or automated posting to LinkedIn accounts (violates LinkedIn TOS).

---

## 8. Stage-Gate Milestones & Next Steps

1. **Gate 1 Prerequisite (Current Step):** Formal approval of this PRD.
2. **Next Step:** Author [`intent/TECH_SPEC.md`](./TECH_SPEC.md) detailing system architecture, data models, frontend state machines, prompt pipelines, and BYOK security flows.
3. **SecReview Gate 1 (STRIDE Audit):** Mandatory threat model audit conducted by `appsec-reviewer` on `PRD.md` and `TECH_SPEC.md` against all 6 STRIDE pillars prior to writing any application code ([`ADR-07`](./DECISION_LOG.md#adr-07-stage-gate-governance-stride-threat-modeling--outcome-based-tdd), [`ADR-12`](./DECISION_LOG.md#adr-12-system-enforced-secreview-gates--dedicated-auditor-skill)).

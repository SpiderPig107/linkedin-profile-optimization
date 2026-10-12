# Master Process Flow Blueprint: LinkedIn Profile Optimizer

> **Document Status:** Live Working Blueprint  
> **Stage 1 Status:** ✅ LOCKED & APPROVED  
> **Stages 2, 3, 4 Status:** ⏳ IN PROGRESS  
> **Source Intent:** [`intent/intent.md`](./intent.md)  
> **Companion Backlog:** [`intent/BACKLOG.md`](./BACKLOG.md)  

---

## 🗺️ End-to-End System Flow Overview

```mermaid
graph TD
    subgraph STAGE1["STAGE 1: Onboarding, Intake & Competency Diagnostic (LOCKED)"]
        S1_0["1.0 Landing Page 2-Card Gate (ADR-28)<br/>• Card 1: Explore the Demo (Interactive, 0 tokens)<br/>• Card 2: Use Your Own Gemini API Key (BYOK)"]
        --> S1_1["1.1 Target Roles & JDs Ingestion<br/>• Proactive permission for diverse roles (e.g. Data + PM + Mktg)<br/>• Requires actual JD text or verified link"]
        --> S1_1_Out["1.1 Immediate Market Intelligence Output<br/>• 1.1.1 Common Competency Matrix (Hard, Strategic, Domain)<br/>• 1.1.2 The Ideal Candidate Archetype (North Star dream hire)"]
        --> S1_2["1.2 Background Intake & Verbatim Parsing<br/>• Ingests CV/Resume text through target market lens<br/>• Zero fabrication, flags missing metrics"]
        --> S1_3{"1.3 Optional Factual Verification Gate<br/>• Choice A: One-Click Trust & Proceed<br/>• Choice B: Inspect parsed facts & dates"}
        --> S1_4["1.4 Competency Diagnostic & Gap Analysis<br/>• Matches candidate facts against Ideal Archetype<br/>• Identifies genuine market doubts & skill gaps"]
        --> S1_5["1.5 Targeted Clarification Interview<br/>• 1 adaptive question at a time (MC + Write-in)<br/>• Resolves ONLY high-leverage gaps that matter"]
        --> S1_6{"1.6 Strategic Archetype Selection<br/>• Choice of 3 positioning angles:<br/>  - Specialist Focus A<br/>  - Specialist Focus B<br/>  - The Balanced Hybrid Translator"}
    end

    subgraph STAGE2["STAGE 2: Recruiter SEO Blueprint & Keyword Architecture (UPCOMING)"]
        S2_1["2.1 Standard Recruiter Title Taxonomy"]
        --> S2_2["2.2 Boolean Keywords Matrix"]
        --> S2_3["2.3 Skills-to-Proof Mapping Matrix"]
    end

    subgraph STAGE3["STAGE 3: Bottom-Up Production Rewrites (LOCKED)"]
        S3_1["Phase 1: Proof-Building (Headlines, About, Google XYZ Bullets)"]
        --> S3_2["Phase 2: Master 100-Skill Evidence Bank"]
    end

    subgraph STAGE4["STAGE 4: Quality & Anti-AI Filter (UPCOMING)"]
        S4_1["Wikipedia Standard Filter (Anti-Cliché, Defensibility Audit)"]
        --> S4_2["Final Delivery Dashboard & 1-Click Clipboard Export"]
    end

    STAGE1 --> STAGE2
    STAGE2 --> STAGE3
    STAGE3 --> STAGE4
```

---

## 1. Detailed Stage 1 Specifications (LOCKED)

### Step 1.0: Landing Page Onboarding Gate (The 2-Card Goal-Led Model, ADR-27, ADR-28, ADR-44)
To provide an immediate, zero-friction introduction while strictly protecting against unauthorized token burn, the application greets every visitor with two distinct user-goal options:

| Option | Target Persona | Mechanics & Guardrails | Cost / Token Impact | Status |
| :--- | :--- | :--- | :---: | :---: |
| **Card 1: Try a sample** | Visiting recruiters, evaluators, curious candidates | Hands-on, interactive offline walk-through using the prepared Alex Rivera benchmark profile (`DS-01`; Maya Chen preserved as internal fixture).<br/>• Identical 21-screen UI layout.<br/>• Zero API key, zero personal uploads, zero live AI calls.<br/>• Persistent indicator: `"Demo mode · Sample profile · No live AI processing"`.<br/>• Controls: Restart demo, Exit demo, Switch to BYOK. | 0 tokens ($0) | **Implemented & Certified** |
| **Card 2: Optimize my profile** | Job seekers & career changers optimizing their profile | User optimizes their profile using their own background and target jobs.<br/>• Requires candidate's own Google Gemini API key held strictly in volatile RAM.<br/>• Live connection verification against Google API with automated model resolution (`gemini-2.5-flash` preferred at ~$0.075 / 1M tokens; Gemma excluded).<br/>• Connects directly to Stage 1 Single-JD Market Intelligence and Career Fact Bank extraction. | User's quota ($0) | **Implemented & Tested (Stage 1 BYOK)** |

---

### Step 1.1: Target Roles & JDs Intake + Instant Market Intelligence

#### Ingestion Requirements:
1. **Explicit Support for Diverse Roles:** The UI explicitly guides the user:
   > *"Don't worry if your target roles seem very different (for example: Data Analyst, Marketing Specialist, and Project Manager). Paste them all in! The AI will analyze the hidden intersection, shared competencies, and transferrable value connecting all of them."*
2. **Mandatory JD Grounding:** Every target role must be accompanied by actual Job Description text or a direct link to prevent ungrounded AI hallucinations.

#### Immediate Market Intelligence Deliverables (Generated Before Asking for CV):
- **1.1.1 Competency Matrix (O\*NET / SHRM Aligned):** Maximum 15 competencies partitioned into two distinct categories ([`ADR-45`](./DECISION_LOG.md#adr-45-standard-competency-taxonomy-hardsoft-skill-bipartition--control-character-json-sanitization)):
  - *Technical & Domain Competencies (Hard Skills)* (e.g., Python, SQL, financial cash-flow modeling).
  - *Leadership & Interpersonal Competencies (Soft Skills)* (e.g., stakeholder management, cross-functional collaboration).
  - Backed by verbatim source quotes, qualification level tags (Mandatory vs. Preferred), and validation checkmarks. Synthetic AI buzzwords are strictly banned.
- **1.1.2 The Ideal Candidate Narrative:** A rich, full-width narrative synthesizing the hiring manager's dream profile and key focus areas.
- **1.1.3 Grounded Keyword Architecture:** Deterministic client-side auditor verifies non-negated keywords against the submitted JD text in memory for downstream blueprinting. Raw auditor cards ("Accepted Market Baseline", "Needs Review", "Excluded") are excluded from the candidate report UI to eliminate confusion ([`ADR-46`](./DECISION_LOG.md#adr-46-removal-of-accepted-market-baseline-keyword-block-from-candidate-facing-market-intelligence-report)).
- **1.1.4 In-Memory Session State Baseline:**  
  Maintains the complete Stage 1 market diagnosis in client session memory. Downstream stages consume this consistent market baseline throughout the active session. Cross-session persistence is excluded; refreshing the browser clears the session.

---

### Step 1.2: Multi-Source Background Intake & Verbatim Extraction
The user provides their background via flexible client-side options ([`ADR-29`](./DECISION_LOG.md#adr-29-increment-b1-docx-plain-text-extraction-spec), [`ADR-30`](./DECISION_LOG.md#adr-30-increment-b1-pdf-plain-text-extraction-spec), [`ADR-31`](./DECISION_LOG.md#adr-31-increment-b1-plain-text-extraction-certification), [`ADR-32`](./DECISION_LOG.md#adr-32-increment-b21-linkedin-folder--multi-csv-intake-strict-alignment--verbatim-encoding)):
1. **Option 1: CV / Resume Import** — Direct text paste, `.txt`, `.docx` (via `mammoth`), or `.pdf` (via `pdfjs-dist`) parsed entirely in-browser.
2. **Option 2: LinkedIn Profile Export Import** — Folder selection (`webkitdirectory`) or multi-CSV upload (`Profile.csv`, `Positions.csv`, `Education.csv`, `Certifications.csv`, `Skills.csv`, `Projects.csv`) with quote-aware delimiter detection, link extraction, and 100% verbatim multi-byte encoding preservation.
3. **Option 3: Both CV + LinkedIn Export (Recommended Power Combo)** — Ingests both sources simultaneously to construct a comprehensive 360-degree Master Record.

#### Extraction & Deduplication Protocol:
- **Intelligent Entity Resolution:** When both CV and LinkedIn data are provided, the engine matches roles by employer and dates. It extracts quantified bullet metrics from the CV and pairs them with the skills, certifications, and recommendations from LinkedIn, cleanly eliminating duplicate entries.
- **Surface Area Coverage:** Ingests facts verbatim across 12 LinkedIn surface areas.
- **Zero Hallucination:** Only verified dates, companies, metrics, and tools are recorded. Missing metrics are flagged as `[Metric missing in source]`.

---

### Step 1.3: The Optional Factual Verification Gate (User Choice Fork)
Instead of forcing every user to read an exhaustive 12-section data audit, the UI presents an interactive fork:
- **Choice A (Fast-Track / Trust & Proceed):** User bypasses the factual audit and immediately moves to diagnostic analysis.
- **Choice B (Inspect Parsed Data):** Power users and perfectionists can expand a clean summary drawer to verify dates, employers, and numbers before proceeding.

---

### Step 1.4: Competency Diagnostic & Google XYZ Sufficiency Audit
- The system benchmarks the candidate's verified background (from Step 1.2) against the **Ideal Candidate Archetype** (from Step 1.1).
- Uncovers the **Market Skepticism / Primary Recruiter Filter** (e.g., *"Does this candidate have the commercial contract acumen to match their quantitative modeling depth?"*).
- **The Google XYZ Sufficiency Scoring Engine:** Audits all core experience bullets against the triplet:
  1. `[X] Action / Scope:` Clear, active verb and verifiable project boundaries.
  2. `[Y] Quantified Metric:` Hard numerical value, percentage, scale, or budget.
  3. `[Z] Method / Tool:` Named tool, model, framework, or standard.
- **The Automatic Bypass Threshold:**
  - *If 100% Sufficient (All XYZ components present):* The interview step is **automatically bypassed**. A green badge is displayed (*"Record 100% Sufficient: All Google XYZ metrics verified"*) and the flow moves directly to Step 1.6.
  - *If Deficient (Missing Y or Z on core roles):* Advances to the Step 1.5 Optional Clarification Gate.

---

### Step 1.5: The Optional Clarification Gate (User Choice Fork)
Instead of forcing the candidate into an involuntary interrogation, the system presents an explicit choice:
- **Choice A (Sharpen Profile):** Answer 1–2 laser-focused clarifying questions (1 question at a time, adaptive dynamic branching, multiple-choice options with write-in field) to resolve the specific missing metrics.
- **Choice B (Fast-Track As-Is):** Skip the interview and immediately generate the profile using only the facts already present in the background.

---

### Step 1.6: Strategic Archetype Selection Gate
Synthesizes 3 distinct positioning lenses for the candidate:
1. **Archetype 1 (Specialist Focus A):** Maximizes vertical depth in the primary domain.
2. **Archetype 2 (Specialist Focus B):** Maximizes operational/quantitative delivery in the secondary domain.
3. **Archetype 3 (The Balanced Hybrid / The Translator):** Positions the candidate as a high-leverage bridge between technical depth and commercial strategy.
- **Gate:** The user selects their preferred archetype to lock the strategic direction for Stage 2 and Stage 3.

---

## 2. Stage 2: Recruiter SEO Blueprint & Keyword Architecture (LOCKED)

> **Mandatory Upstream Lineage Contract:**  
> `SEO_BLUEPRINT.md` is strictly compiled from the market demand baseline in `MARKET_INTELLIGENCE.md` and candidate evidence from `LINKEDIN_PROFILE_DATA.md`. The agent is strictly prohibited from generating target titles, competencies, or keywords that contradict, bypass, or invent requirements outside `MARKET_INTELLIGENCE.md`.

### Step 2.1: JD-Grounded Title Lineage (Zero-Hallucination Titles)
- **Elimination of Synthetic Metrics:** Strictly bans ungrounded search counts (e.g., *"48,000 monthly searches"*) and unverified taxonomy badges.
- **JD-Grounded Title Options:** Generates 3 title options derived directly from user input:
  1. *Option 1 (Target JD #1 Verbatim):* Exact title from the first target role (e.g., *Senior Strategy & Operations Analyst*).
  2. *Option 2 (Target JD #2 Verbatim):* Exact title from the second target role (e.g., *Commercial Operations & Quantitative Analyst*).
  3. *Option 3 (Synthesized Hybrid):* A standard hybrid title directly bridging both roles (e.g., *Strategy & Commercial Operations Manager*).
- **Candidate Ownership:** User selects which title acts as the primary role anchor for their Headline and About section.

### Step 2.2: Candidate Supply Audit & Keyword Triangulation (Low-Cognitive-Load UX)
The engine benchmarks the candidate's verified career history against the 10–15 Market Demand Keywords extracted in Step 1.1.3, categorizing every term into three distinct buckets while minimizing candidate friction:
1. **Satisfied Keywords (Direct Proof):** Keywords directly verified in the candidate's history with measurable evidence. These become the primary anchors of the Headline, About section, and Top 5 Pinned Skills.
2. **Adjacent / Transferable Keywords (Auto-Aligned Phrasing):** Related capabilities that are legitimately transferable (e.g., *"investor model audit"* vs. *"Commercial Due Diligence"*). The system automatically bridges these using standard recruiter search vocabulary and displays a frictionless confirmation badge (`"✨ 2 Phrasings Upgraded for Recruiter Visibility"`), requiring zero manual configuration.
3. **Missing / Stretch Keywords (1-Click Binary Verification):** Hard software tools or regulatory frameworks found in target JDs but absent in candidate CV (e.g., `Anaplan`, `EnWG`).
   - **Low-Cognitive-Load 1-Click Fork:** To avoid confusing or fatiguing the user with industry acronyms or nested option trees, the UI presents a lightweight 5-second card:
     > *"Target role mentions [Tool/Regulation]. Have you worked with this?"*  
     > `[ Yes, add it ]` `[ No, leave it out ]`
   - **Zero-Hallucination Mandate:** If the user selects *"No"*, the keyword is omitted entirely to protect 100% interview defensibility. If *"Yes"*, it is added to the candidate's verified skills bank.

### Step 2.3: Skills-to-Proof Mapping Matrix (Tier 1: Strategic Core Keywords)
- **Scope:** Strictly maps the **10–15 satisfied Market Demand Keywords** identified in Step 2.2.
- **Candidate UI Guidance:** The interface explicitly reassures the user:
  > *"💡 Note: In this step, we focus exclusively on verifying your top 10–15 Market Demand Keywords—the high-priority terms that directly trigger recruiter searches. All supporting tools, methodologies, and secondary skills from your past roles will be harvested and mapped up to LinkedIn's 100-skill ceiling in Stage 3."*
- **Verification Mapping:** Anchors each of the 10–15 core keywords directly to a verified source node (Company, Role, Degree, or Project) to establish LinkedIn's verified badge: *"Used in: [Company X]"*.

### Step 2.4: SEO Blueprint Approval Gate & State Persistence (`SEO_BLUEPRINT.md`)
- Displays the **Keyword Audit & Proof Matrix** in a clean visual table.
- Integrates the candidate's chosen **Strategic Archetype** (from Step 1.6) and **Locked Headline Anchor Title** (from Step 2.1).
- Generates the **Per-Role Keyword Allocation Map**: explicitly links verified target keywords to specific past positions while designating unaligned roles as `[Zero-Blueprint Roles]`.
- User can toggle keywords, promote specific strengths, or approve the blueprint before the AI begins copywriting in Stage 3.
- **State Artifact Persistence (`SEO_BLUEPRINT.md`):** Automatically saves the approved strategy to `SEO_BLUEPRINT.md` / `seo_blueprint.json` as the immutable guiding plan for all Stage 3 production rewrites.

---

## 3. Stage 3: The 4-Phase Bottom-Up Production Rewrites (Sequential Gating)

> **Mandatory Upstream & Downstream Lineage Invariant:**  
> All copywriting and suggested edits across Stage 3 MUST strictly execute the approved `SEO_BLUEPRINT.md` (which itself was compiled from `MARKET_INTELLIGENCE.md`):  
> 1. **Experience Bullets (Step 3.1):** Governed strictly by the *Per-Role Keyword Allocation Map* (integrating keywords into mapped roles; preserving honest omission on Zero-Blueprint roles).  
> 2. **Master Skills Bank (Step 3.4):** Must pin the *Top 5 Pinned Skills* locked in the blueprint.  
> 3. **About Section (Step 3.5):** Must frame the narrative around the *Selected Strategic Archetype* locked in the blueprint.  
> 4. **Headlines (Step 3.6):** Must lead with the exact *Target Role Anchor Title* locked in the blueprint.  
> 
> *Fatal Pipeline Defect:* Generating rogue titles, unapproved keywords, or unanchored personal narratives not in `SEO_BLUEPRINT.md` is strictly prohibited.

> **Mandatory Inline Anti-AI Compilation Filter:**  
> All generated text across Steps 3.1 through 3.7 must automatically compile and pass through the quality filter defined in [`.agents/skills/linkedin-profile-optimization/references/SIGNS_OF_AI_WRITING.md`](../.agents/skills/linkedin-profile-optimization/references/SIGNS_OF_AI_WRITING.md) **before** rendering to the user interface:
> - **Vocabulary Blacklist:** Regex-blocks robotic AI vocabulary (*"spearheaded"*, *"delved"*, *"testament"*, *"tapestry"*, *"beacon"*, *"foster"*, *"holistic"*, *"vibrant"*).
> - **Syntactic Blacklist:** Blocks negative parallelisms (*"not just X, but also Y"*), copulative inflation (*"stands as"*, *"serves as"*), and label inflation (*"Tier-1"*).
> - **Defensibility Bar:** Every metric and claim must be 100% defendable under a 10-minute technical interview.

### Phase 1: Proof-Building & Bottom-Up Copywriting
- **Step 3.1: Work Experience Bullets Rewrite (Unified Accordion & 80/20 Recency Weighting):**
  - **Google XYZ Standard:** Formatted strictly with `[Action Verb] + [Context/Problem] + [Methodology/Tool] + [Quantified Metric]`.
  - **Role-Level Relevance Gating & The Honest Omission Invariant:**
    - The rewrite engine strictly looks up the role's assigned keywords from `SEO_BLUEPRINT.md`.
    - **Mapped Roles:** Seamlessly incorporates the assigned keywords with verifiable impact.
    - **Zero-Blueprint Roles:** If a historical role has zero assigned blueprint keywords (e.g., legacy internship, non-technical past job, unrelated domain), the agent is **strictly prohibited from force-feeding target keywords or inventing synthetic relevance**. The role is polished solely for active voice, clarity, and historical accuracy. Honest omission is protected as 100% compliant.
  - **Unified Accordion UI:** All detected career positions are rendered on a single screen. Only the *active role* is expanded for deep editing; pending roles are collapsed below with clear status badges (`🟢 Ready for Review`, `⚪ Pending`, `✅ Approved`).
  - **Progressive Auto-Advance:** Clicking `[Approve & Go to Next Role]` marks the current role complete (`✅ Approved`), smoothly collapses it, and auto-expands the next role without jarring page reloads.
  - **Non-Linear Navigation:** Candidates can click any collapsed position header to jump between roles freely at any time.
  - **80/20 Recency Weighting Rule:**
    - *Recent Primary Roles (Last 3–5 years):* Generates 3–4 deep Google XYZ bullets with high-scale metrics, capturing 80% of recruiter reading focus.
    - *Older / Junior Roles (>5 years ago or internships):* Streamlined to 1–2 high-signal summary bullets to maintain punchy profile flow.
  - **Skill Tagging Rule:** Suggests a **maximum of 5 atomic skills tagged per role** (mirroring LinkedIn's native per-role skill association UX) to prevent skill spam.
- **Step 3.2: Education & Certifications (Universal Accordion):**
  - **Standardized Credentials:** Standardizes degrees, coursework, GPAs/honors, and professional certifications without AI fluff (Consortia rule for joint degrees).
  - **Universal Accordion UI:** All degree and certification entries appear on a single screen. Active credential expanded; pending credentials collapsed with status badges (`🟢 Ready for Review`, `⚪ Pending`, `✅ Approved`).
  - **Progressive Auto-Advance:** `[Approve & Go to Next Credential]` marks complete and smoothly expands the next entry.
  - **Non-Linear Navigation:** Free jumping between credential headers without page reloads.
  - **Skill Tagging Rule:** Suggests a **maximum of 5 atomic skills tagged per credential entry**.
- **Step 3.3: Standalone Technical Projects (Universal Accordion & Conditional Skip):**
  - **Project Portfolios:** Formatted with Problem, Technical Architecture, and Quantified Business Impact.
  - **1-Click Conditional Skip:** Non-technical candidates or those without standalone portfolio projects can cleanly bypass with 1 click (`[No Projects to Add → Skip to Skills Bank]`).
  - **Universal Accordion UI:** Active project expanded; pending projects collapsed with progressive auto-advance.
  - **Skill Tagging Rule:** Suggests a **maximum of 5 atomic skills tagged per project entry**.
- **Step 3.4: Dynamic Organic Skills Bank:**
  - *Harvest Upstream Skills:* Collects all atomic skills tagged across Experience (Step 3.1), Education (Step 3.2), and Projects (Step 3.3).
  - *Organic Ceiling ("Up to 100"):* Removes artificial pressure to force 100 skills. Ranks and organizes genuine skills up to LinkedIn's 100-skill ceiling without hallucinating filler.
  - *Categorization & Top 5 Pinned Skills:* Categorizes skills into LinkedIn buckets (*Industry Knowledge*, *Tools & Technologies*, *Interpersonal Skills*) and locks the 5 highest-converting anchors for the intro widget matching `SEO_BLUEPRINT.md`.

### Phase 2: Master Narrative Synthesis
- **Step 3.5: Executive About Section (Strategy Gate & Tailored Synthesis):**
  - **Step 3.5.1: About Section Strategy Gate (User Personalization Controls):**
    - *The 3-Line Fold Hook Rule:* Guarantees the opening 250–300 characters (~35–45 words) form an irresistible hook before LinkedIn cuts off text with `...see more`.
    - *Narrative Angle Options:*
      1. *The Non-Linear / Multidisciplinary Synthesizer:* Highlights intellectual exploration, cross-industry bridges, and unconventional paths.
      2. *The Industry Thesis / Market Contrarian:* Direct point-of-view on market failure modes and commercial solutions.
      3. *The First-Principles Builder / Quantitative Operator:* Focuses on mathematical modeling depth and operational ground truth.
      4. *Custom 1-Sentence Hook Prompt:* Candidate writes in their own narrative thesis.
    - *Target Length & Density Selector:*
      1. *Concise & Punchy:* ~1,100–1,400 chars (~160–200 words • ~25s read) — High-velocity, bullet-heavy.
      2. *Balanced Executive (Recommended):* ~1,500–1,800 chars (~220–270 words • ~45s read) — Hook + value prop + 4 proof bullets + tech stack.
      3. *Deep Storyteller:* ~1,900–2,200 chars (~280–330 words • ~60s read) — Extended narrative arc for complex career transitions.
  - **Step 3.5.2: Tailored Executive About Synthesis:**
    - Generates the complete About section strictly matching the candidate's chosen angle and length bracket, anchoring directly to the **Strategic Archetype locked in `SEO_BLUEPRINT.md`**, backed by verified Phase 1 metrics (XYZ bullets) and passing the inline Anti-AI compilation filter.
- **Step 3.6: Search-Calibrated Headlines:**
  - 2–3 variations under LinkedIn's 220-character limit, leading with the **exact Target Role Anchor Title locked in `SEO_BLUEPRINT.md`**, combined with core methodologies and verified scale metrics.
  - Stage 3 terminates here and advances directly to Stage 4. (Note: Step 3.7 Dynamic Featured Showcase is deferred to [`intent/BACKLOG.md`](./BACKLOG.md) per ADR-27).

---

## 4. Stage 4: Final Profile Audit & 1-Click Clipboard Export Suite
- **Character-Count Clamping:** Verifies zero mobile UI truncation across all sections.
- **Visual Presentation Preview:** Renders an interactive, high-fidelity LinkedIn profile preview.
- **1-Click Formatted Copy Drawers:** Individual, 1-click copy widgets tailored for each LinkedIn profile field (Intro, About, Experience positions, Education, Skills).

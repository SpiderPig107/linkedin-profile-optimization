---
name: linkedin-profile-optimization
description: >-
  Recruiter-grade LinkedIn profile optimization, SEO keyword architecture, and conversion-engineered rewriting for high-impact roles. Use this skill whenever the user types /linkedin-profile-optimize, or asks to audit, rewrite, or optimize a LinkedIn profile.
---

# LinkedIn Profile Optimization Skill (`linkedin-profile-optimization`) [v2.1 Synchronized Baseline]

> **Version:** `2.1 (Synchronized Baseline)`  
> **Source Intent & Specifications:** [`intent/PROCESS_FLOW.md`](../../../intent/PROCESS_FLOW.md) • [`intent/PRD.md`](../../../intent/PRD.md) • [`intent/DECISION_LOG.md`](../../../intent/DECISION_LOG.md)  
> **Legacy Archive:** [`SKILL_v1_BACKUP.md`](./SKILL_v1_BACKUP.md)

This skill transforms any professional's LinkedIn profile into a recruiter-magnified, proof-backed, and conversion-optimized career asset. It treats a LinkedIn profile not as an online resume, but as an **information architecture of hard proof**.

---

## 🛑 Quality & Anti-AI Compilation Standards (Wikipedia Standard)

All generated profile copy across all stages **MUST** adhere to strict provenance, factual grounding, and narrative quality standards:

1. **Factual Grounding vs. Style Separation Invariant:**
   - **Style rules govern generated narrative only:** Stylistic restrictions (e.g. banning purple prose, cliché buzzwords, negative parallelisms) apply *strictly* to synthesized narrative phrasing.
   - **Factual immunity:** Real company names, accredited institutions, technical tools, verbatim source quotations, and necessary skill lists are immune from prose linting. Truthful architectural trade-off comparisons (e.g. *"configured for asynchronous processing rather than blocking I/O"*) are explicitly permitted.
2. **Zero AI Cliché Vocabulary:** In synthesized narrative, avoid inflated buzzwords (*"spearheaded"*, *"delved"*, *"testament"*, *"tapestry"*, *"beacon"*, *"foster"*, *"holistic"*, *"vibrant"*, *"game-changer"*). Prefer direct, active verbs and concrete scope.
3. **Historical Job Title & Credential Integrity Guard:** Past employer titles, institution names, and credentials MUST match the candidate's raw evidence verbatim. Never rename, inflate, or upgrade historical titles (e.g. never change *"Dev Java full stack"* to *"Senior Backend Engineer"*). Target titles belong exclusively in the Headline and About section.
4. **Qualitative Metric Standard (Zero Synthetic Percentages / SLAs):** If a bullet has evidenced numbers, convert to Google XYZ. If unquantified, describe verified qualitative scope or insert an explicit review note: `[Metric: specify %]`. Unresolved placeholders are review notes only and must never be copied as finished LinkedIn claims. If clarification is skipped, use supported qualitative content or omit the unsupported claim.
5. **Provenance Distinctions:** Source-backed evidence and candidate-confirmed details are tracked as distinct provenance types. Neither is ever labeled "independent verification" or claimed to provide "100% defensibility".

---

## 1. Stage 1: Market Intelligence & Background Intake

### Step 1.0: Two-Card Landing Gate
The application provides two clear onboarding pathways:
1. *Interactive Sample Demonstration:* Uses Alex Rivera as the sole public demonstration (Maya Chen is preserved as an internal regression fixture only; no scenario selectors in public UI). Sample mode makes zero AI-provider requests. (Normal website resource loading and external links are separate).
2. *Local BYOK Connection Prototype:* Direct client-to-Google HTTPS connection with user-supplied key held strictly in session memory. No hosted trial sandbox.

### Step 1.1: Target Roles & JD Intake
- Accepts 1–3 target roles and job description text.
- **Single-JD Limitation:** If running in single-JD prototype mode, label that limitation clearly; do not synthesize cross-role commonalities from a single document.
- **No Forced Keyword Count:** Extracts authentic, supported keywords directly from the JD text up to the intended range; never invents filler to satisfy arbitrary counts.
- **Session-Only Working State:** All analysis results remain in client session memory; zero automatic disk writes.

### Step 1.2: Background Intake & Multi-Source Triangulation
Accepts candidate career history through supported formats:
- **CV Import:** Text paste, `.txt`, `.docx` (via `mammoth`), and `.pdf` (via `pdfjs-dist`) processed in-browser per Increment B1.
- **LinkedIn Import:** Text paste, `.txt`, multiple CSVs, and extracted-folder import (supporting Profile, Positions, Education, Certifications, Skills, Projects, Volunteer experience, and relevant source links) per Increment B2.1. ZIP archive import remains deferred.

### Step 1.3: Optional Factual Inspection
Presents an optional choice fork:
- *Fast-Track:* Proceed directly with parsed source-backed records.
- *Inspect Parsed Facts:* Candidate reviews the extracted career record bank and confirms or edits provenance.

### Step 1.4: Google XYZ Sufficiency Scoring & Clarification Bypass
Evaluates accomplishment bullets from the current fact bank against `[Action Verb] + [Context/Problem] + [Methodology/Tool] + [Metric]`:
- *Completeness Bypass:* If accomplishment bullets already contain sufficient structure and metrics, the system cleanly bypasses clarification questions. Completeness is a diagnostic completeness metric, not an independent verification badge.
- *Deficient Bullets:* Routes to Step 1.5.

### Step 1.5: Optional Clarification Gate
Presents 1–2 adaptive questions to capture missing context or scale metrics. The candidate may answer or fast-track as-is:
- *Saved User-Confirmed Clarification:* Confirmed answers update the active fact bank with user-confirmed provenance.
- *Skipped Clarification:* Skipped answers introduce zero new facts. The system proceeds using only source-backed qualitative scope or omits ungrounded claims.

### Step 1.6: Strategic Archetype Selection Gate
Synthesizes 3 distinct positioning lenses evaluated strictly against the current fact bank (including saved user-confirmed clarifications):
1. *Specialist Focus A:* Vertical domain leadership.
2. *Specialist Focus B:* Technical / Quantitative execution.
3. *Balanced Hybrid Translator:* Bridge between technical rigor and commercial strategy.
Candidate selects one archetype to govern downstream blueprinting and drafting.

---

## 2. Stage 2: Recruiter SEO Blueprint & Keyword Architecture

> **Mandatory Lineage Contract:** `SEO_BLUEPRINT` is compiled strictly from the accepted market baseline from Stage 1 and verified candidate evidence. The engine is strictly prohibited from generating target titles, competencies, or keywords that contradict or invent requirements outside the accepted baseline.

### Step 2.1: JD-Grounded Title Lineage
Derives recommended title anchors directly from candidate input:
- Option 1: Target JD #1 Verbatim Title.
- Option 2: Target JD #2 Verbatim Title.
- Option 3: Synthesized Hybrid Title bridging real JDs.
- Option 4: Custom write-in.
(Prohibits synthetic search volume numbers).

### Step 2.2: Two-Sided Keyword Audit (Market Demand vs. Candidate Supply)
Benchmarks candidate evidence against accepted market demand keywords:
1. *Satisfied Keywords:* Backed by verified proof; core profile anchors.
2. *Adjacent Keywords:* Synonymous phrasing aligned to recruiter terminology.
3. *Missing Tool Checks:* Binary candidate confirmation: `"Target role mentions [Tool]. Have you worked with this? [Yes] [No]"`. Unconfirmed tools are strictly omitted.

### Step 2.3: Skills-to-Proof Mapping & Per-Role Keyword Map
- Maps verified market demand keywords to source career nodes (Company, Role, Degree, Project).
- **Per-Role Keyword Allocation Map:** Identifies which past roles have evidence for specific target keywords.
- **Strict Honest Omission:** Designates unevidenced positions as `[Zero-Blueprint Roles]`. Never force-feeds target keywords into unrelated past roles.
- Identifies **up to five supported approved pinned skills** from verified evidence (up to five is a ceiling; exactly five is not a rigid schema or validation requirement).

### Step 2.4: SEO Blueprint Approval Gate
Presents the compiled blueprint for explicit candidate review and approval before copywriting begins. Working state is held in session memory.

---

## 3. Stage 3: The 3-Phase Bottom-Up Production Rewrites

All copywriting across Stage 3 is governed strictly by the approved SEO Blueprint:

### Phase 1: Proof-Building & Bottom-Up Copywriting

#### Step 3.1: Work Experience Bullets (Universal Accordion & 80/20 Recency)
- **Governed by Blueprint Map:** Mapped roles weave in assigned target skills; zero-blueprint roles are polished for clarity and historical voice only.
- **Historical Title Integrity:** Past employer titles match raw evidence verbatim.
- **Qualitative Scope Standard:** If unquantified, write qualitative impact or insert a review placeholder: `[Metric: specify %]`. Unresolved placeholders are never copied as finished LinkedIn claims.
- **80/20 Recency Weighting:** Recent roles (last 3–5 years) receive 3–4 deep bullets; older roles receive 1–2 tight summaries. Max 5 skills tagged per role.

#### Step 3.2: Education (Universal Accordion)
- Decoupled institutional credentials: degrees, honors, coursework, activities.
- Background evidence only; no LinkedIn-ready description editor. Max 5 skills tagged per entry.

#### Step 3.3: Certifications & Licenses (Universal Accordion)
- Decoupled professional licenses and certifications with issuing authorities and credential IDs.
- Background evidence only; no description editor. Max 5 skills tagged per entry.

#### Step 3.4: Standalone Technical Projects (Conditional Skip)
- Architecture, problem statement, tools used, and quantified outcomes.
- 1-click skip for candidates without standalone projects. Max 5 skills tagged per project.

#### Step 3.5: Master Skills Bank
- Harvests atomic skills tagged across Steps 3.1–3.4.
- Locks **up to five supported approved pinned skills** matching the blueprint.
- Organizes remaining skills organically without artificial filler.

### Phase 2: Master Narrative Synthesis

#### Step 3.6: Executive About Section
- **Step 3.6.1: Style & Length Controls:**
  - *Target Length Brackets:*
    1. Concise & Punchy: ~1,100–1,400 characters (~160–200 words).
    2. Balanced Executive: ~1,500–1,800 characters (~220–270 words) [Recommended].
    3. Deep Storyteller: ~1,900–2,200 characters (~280–330 words).
  - *Opening Hook Target:* The first 250–300 characters must deliver a self-contained value proposition targeting the mobile/desktop fold before `...see more`. This is a writing design target, not a character-count guarantee.
- **Step 3.6.2: Tailored Synthesis & Review:**
  - Synthesizes candidate-evidenced stack anchored directly to the selected Strategic Archetype.
  - Inline Anti-AI style constraints: direct active voice, zero purple verbs (*"stands as"*), no cliché tokens, no compulsive triplets.

#### Step 3.7: Search-Calibrated Headlines
- Generates 2–3 calibrated headline variations clamped strictly under 220 characters.
- Formula: `[Target Title locked in Blueprint] | [Domain Focus & Scale Metric] | [Core Methodology & Stack]`.
- Asymmetrical 2-part focal phrasing; avoids repetitive three-part lists.

*(Note: The former Featured functionality is completely excluded from the application scope).*

---

## 4. Stage 4: Quality Standards Audit & Field-Specific Clipboard Suite

1. **Character-Count Checking:** Verifies actual character counts against platform limits (Headline $\le$ 220, About $\le$ 2,600, bullet lengths) without silently truncating or rewriting approved text.
2. **Provenance & Review Audit:** Highlights ungrounded claims or unresolved tags for candidate review before copying.
3. **Field-Specific 1-Click Clipboard Drawers:** Dedicated copy buttons for each individual LinkedIn field (Headline, About, individual Role bullets, Education, Certifications, Skills, Projects).
4. **Session-Only Working State:** All state lives in ephemeral client memory; no automatic disk writes. (Optional Markdown file export is not approved).

---

## 5. Reference Knowledge Base

* **Writing Style & Banned Tokens:** [`references/SIGNS_OF_AI_WRITING.md`](./references/SIGNS_OF_AI_WRITING.md)
* **Hook Architectures:** [`references/HOOK_BANK.md`](./references/HOOK_BANK.md)
* **Deferred Features (Backlog):** [`intent/BACKLOG.md`](../../../intent/BACKLOG.md) (Featured showcase, ZIP archive streaming import, Stage 2/3 live generation, cross-session persistence).

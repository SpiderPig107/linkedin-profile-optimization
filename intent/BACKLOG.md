# Product Feature Backlog & KIV (Keep In View)

> **Document Status:** Active Parking Lot  
> **Purpose:** Captures high-value features, optimizations, and edge-case capabilities deferred from the Phase 1 MVP to maintain engineering focus and fast time-to-market.  
> **Source Intent:** [`intent/intent.md`](./intent.md)  
> **Process Blueprint:** [`intent/PROCESS_FLOW.md`](./PROCESS_FLOW.md)  

---

## 📌 Deferred Features for Future Sprints

### 1. Career Trajectory Intent: Ladder Advancement vs. Career Pivot / Transition
- **Concept:** In the onboarding or intake phase, prompt the candidate to declare their explicit trajectory intent:
  - *Option A: Vertical Ladder Advancement* (e.g., Senior Operations Analyst &rarr; Director of Strategy & Operations in the same industry).
  - *Option B: Horizontal Function Pivot* (e.g., Software Engineer &rarr; Technical Product Manager).
  - *Option C: Industry Transition* (e.g., Oil & Gas Management &rarr; Renewable Energy CleanTech).
- **Why Deferred:** Adds additional branching logic to the prompt matrix in Stage 1; keeping Stage 1 focused on target roles first achieves 90% of this value with zero friction.
- **Future Implementation:** When activated, this will dynamically skew the Competency Convergence Matrix and Archetype generator to emphasize transferable skills (for pivots) versus domain tenure and scale of budget (for ladder climbing).

---

### 2. Multi-Format CV Parser (PDF / DOCX File Uploader) — [IMPLEMENTED & CERTIFIED]
- **Status:** `Completed & Accepted in Increment B1` ([`ADR-29`](./DECISION_LOG.md#adr-29-increment-b1-docx-plain-text-extraction-spec), [`ADR-30`](./DECISION_LOG.md#adr-30-increment-b1-pdf-plain-text-extraction-spec), [`ADR-31`](./DECISION_LOG.md#adr-31-increment-b1-plain-text-extraction-certification)).
- **Delivered Capabilities:** Client-side binary file parsers extract plain text from `.docx` (via `mammoth`) and `.pdf` (via `pdfjs-dist`) 100% in-browser, with character truncation safeguards, link extraction, and comprehensive unit test coverage (`documentParsers.test.ts`).

---

### 3. Tailored 2-Page CV & Cover Letter Spokes (Phase 2 & 3)
- **Concept:** Expanding the platform into the full multi-agent suite originally scoped in `SPECIFICATION.md`:
  - *Spoke 2:* Precision CV Tailor (2-page character-bounded Word/PDF export).
  - *Spoke 3:* ATS Screener & Match Scorecard.
  - *Spoke 4:* Executive Value-Fit Cover Letter.
- **Why Deferred:** Deliberately parked until the LinkedIn Profile Optimizer is completely built, tested, and validated as a standalone high-converting product.

---

### 4. Social Proof Playbook (Ghostwritten Recommendation Templates)
- **Concept:** Automated generation of 3 targeted, 2-to-3 sentence recommendation draft templates tailored for former managers, cross-functional peers, and academic advisors.
- **Why Deferred:** Recommendations represent external networking/outreach collateral rather than direct self-authored fields that candidates paste into their LinkedIn profile editor. Deferring to Phase 2 keeps the core profile optimizer fast, focused, and frictionless.

---

### 5. Dynamic Featured Showcase (Slide Deck Carousel & Media Outlines - Step 3.7)
- **Concept:** Automated generation of 1-page executive slide deck outlines (exportable as PDF carousels), article concept outlines, and technical portfolio blueprints for the LinkedIn Featured section.
- **Why Deferred (ADR-27):** Featured carousels are supplementary visual assets rather than core, recruiter-searchable LinkedIn profile fields (Headlines, About, Experience bullets, Skills, and Education). Parking this in Phase 2 removes extraneous prompt complexity and allows Stage 3 to terminate cleanly at Step 3.6 (Headlines), flowing directly into final profile export.

---

### 6. Multi-AI Provider Architecture & Feasibility Assessment (On Hold)
- **Concept:** Allowing candidates to supply API keys for alternative model providers (e.g., Anthropic Claude, OpenAI ChatGPT) alongside Google Gemini.
- **Why Deferred & On Hold (ADR-39):**
  - **Browser Transport & CORS Constraints:** Unlike Google Gemini, which officially supports direct browser-to-API HTTPS fetch calls with API keys, other providers (such as Anthropic and OpenAI) enforce browser CORS origin restrictions or discourage direct client-side key exposure.
  - **No Architecture Changes or Security Bypasses:** Architecture will *not* introduce unauthorized intermediary backend proxies or browser security bypasses (e.g. disabling CORS or web security).
  - **No Hidden Owner-Funded Fallback:** Each provider integration must be explicitly candidate-configured and candidate-funded under BYOK principles.
  - **Status:** Firmly on hold. Future activation requires a dedicated threat modeling review (SecReview) and explicit user approval before any code or schema changes.

---

### 7. Streaming ZIP Archive Import (Increment B2.2 - On Hold)
- **Concept:** Direct `.zip` file upload for full LinkedIn export archives with client-side streaming decompression, memory ceilings, and zip-bomb safeguards.
- **Why Deferred & On Hold:** Folder selection (`webkitdirectory`) and multi-CSV selection (`multiple .csv`) provide full archive coverage without decompression overhead or binary memory bloat. Streaming ZIP parsing remains parked until core pipeline is fully released.


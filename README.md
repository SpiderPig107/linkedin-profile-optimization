# LinkedIn Profile Optimizer (Client-Side Functional MVP)

> A privacy-first, 100% client-side React SPA that transforms raw CVs and LinkedIn archives into recruiter-grade, search-optimized LinkedIn profiles using Google Gemini AI, deterministic rule linting, and automated Google XYZ accomplishment scoring.

[![TypeScript](https://img.shields.io/badge/TypeScript-5.5-blue?logo=typescript)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-5.4-646CFF?logo=vite)](https://vitejs.dev/)
[![Vitest](https://img.shields.io/badge/Vitest-283%20Passed-green?logo=vitest)](https://vitest.dev/)
[![YouTube Demo](https://img.shields.io/badge/YouTube-Video%20Demo-FF0000?logo=youtube&logoColor=white)](https://www.youtube.com/watch?v=UqzupKwdW4o)
[![Security: Zero Server Retention](https://img.shields.io/badge/Security-Zero%20Server%20Retention-success)](#ephemeral-client-privacy-byok)

---

## 📺 Video Demo Walkthrough

[![LinkedIn Profile Optimizer Demo Walkthrough](https://img.youtube.com/vi/UqzupKwdW4o/maxresdefault.jpg)](https://www.youtube.com/watch?v=UqzupKwdW4o)

> 🎥 **[Watch the full product walkthrough on YouTube (3 mins)](https://www.youtube.com/watch?v=UqzupKwdW4o)** to see the 4-stage pipeline, real-time linters, and Google XYZ scoring in action.

---

## 🎯 Executive Overview & Functional MVP Framing


This project was engineered to solve the primary failure modes of generic LLM resume writing: **ungrounded hallucinations**, **synthetic AI cliches** ("testament to", "spearheaded", "tapestry"), and **candidate PII exposure to third-party databases**.

Built strictly as a **Functional Client-Side Prototype / MVP**, the application demonstrates how complex multi-agent workflows, citation-backed grounding, and resilient LLM extraction can be executed entirely in browser RAM without a costly backend server infrastructure.

---

## 🏛️ System Architecture

```mermaid
flowchart TD
    subgraph BrowserClient["Browser Client (100% Volatile RAM)"]
        UI["React 18 SPA (22-Screen State Machine)"]
        KeyStore["Volatile In-Memory Key State (Zero Storage)"]
        Parsers["Local Parsers (DOCX / CSV / LinkedIn ZIP)"]
        
        subgraph Engine["Deterministic Quality Engines"]
            Audit["Grounding Auditor (Deterministic Citation Engine)"]
            Linter["Anti-AI Regex Linter (18 Cliché Rules)"]
            Scorer["Google XYZ Accomplishment Scorer"]
            Healer["Multi-Pass Resilient JSON Parser (Stack Healing)"]
        end
    end

    subgraph GoogleCloud["External Provider (Direct Egress)"]
        GeminiAPI["Google Gemini 2.5 Flash API (REST Endpoint)"]
    end

    UI --> KeyStore
    UI --> Parsers
    Parsers --> Engine
    
    KeyStore -.->|"x-goog-api-key (Header TLS)"| GeminiAPI
    UI -->|"Direct HTTPS POST (No Backend Proxy)"| GeminiAPI
    GeminiAPI -->|"Raw JSON Streaming / Token Cutoff"| Healer
    Healer --> Engine
    Engine --> UI

    classDef browser fill:#f8fafc,stroke:#334155,stroke-width:2px,color:#0f172a;
    classDef cloud fill:#eff6ff,stroke:#2563eb,stroke-width:2px,color:#1e3a8a;
    classDef engine fill:#f0fdf4,stroke:#16a34a,stroke-width:1.5px,color:#14532d;
    
    class BrowserClient browser;
    class GoogleCloud cloud;
    class Engine engine;
```

---

## ⚡ Key Engineering Achievements

### 1. Ephemeral Client Privacy & BYOK Architecture
* **Direct Browser-to-Google TLS Egress:** AI requests communicate directly with `https://generativelanguage.googleapis.com` via client-side `fetch()`, using standard `x-goog-api-key` headers.
* **Zero Storage Persistence:** API keys, candidate career histories, and resumes live exclusively in ephemeral React state (`useState`). They are **never persisted** to `localStorage`, `sessionStorage`, cookies, IndexedDB, or URL parameters (verified by 9 automated regression tests).
* **Zero Backend Server Attack Surface:** Eliminates multi-tenant database compromise risks, data-at-rest encryption vulnerabilities, and candidate PII compliance burdens (GDPR/CCPA).

### 2. Resilient LLM JSON Healing (`parseResilientJson`)
* **The Challenge:** When extracting dense, multi-year resumes, LLMs frequently hit token ceilings (`finishReason: "MAX_TOKENS"`) or produce unescaped double-quotes within corporate project descriptions, crashing native `JSON.parse()`.
* **The Solution:** Implemented a zero-dependency, stack-based lexical healer (`web/src/utils/resilientJsonParser.ts`) operating across 5 repair passes:
  1. **Pass 1:** High-speed native parse fast-path.
  2. **Pass 2:** Trailing comma elimination and invalid backslash escape normalization (`\a` → `\\a`).
  3. **Pass 3:** Lexical scanner detecting and escaping unescaped internal quotes inside JSON string literals.
  4. **Pass 4:** Stack-depth boundary tracking that isolates the true root container, cleans dangling keys, and automatically closes unclosed string literals, brackets (`]`), and braces (`}`).
  5. **Pass 5:** Multi-pass error recovery pipeline recovering 100% of valid entities generated prior to token exhaustion.

### 3. Deterministic Recruiter-Grade Rule Engines
* **Anti-AI Cliché Linter (`antiAILinter.ts`):** Enforces a deterministic client-side regex engine blocking 18 banned AI markers ("testament to", "spearheaded", "tapestry", "delve", "navigating the complex landscape", "passionate about").
* **Google XYZ Accomplishment Scorer (`xyzScorer.ts`):** Algorithmic verification checking candidate bullet points for:
  $$\text{Accomplished } [X] \rightarrow \text{Measured by } [Y] \rightarrow \text{By doing } [Z]$$
  Validates active action verbs, quantitative metrics (percentages, dollar amounts, headcounts), and concrete technical methodology.
* **Market Grounding Auditor (`jdGroundingAuditor.ts`):** Verifies that extracted competencies and keywords strictly align with O*NET and SHRM corporate taxonomies, preventing synthetic AI skill hallucinations.

### 4. Multi-Stage Pipeline State Machine
* **22-Screen Guided Architecture:** Coordinates a 4-stage pipeline:
  * **Stage 1 (Intake & Market Alignment):** Target Role definition, JD Market Intelligence extraction, Background intake (DOCX/CSV/ZIP), Competency Gap Diagnosis, Adaptive Impact Clarification, and Strategic Archetype synthesis.
  * **Stage 2 (Profile Blueprinting):** Primary Target Title locking, Hard Skill / Keyword fit, Provenance-backed Career History allocation, and Blueprint Sign-off.
  * **Stage 3 (Section Craftsmanship):** Experience accordion, Education, Certifications, Standalone Projects, Skills Bank, About Section generation (3 length brackets), and Search-Optimized Headlines.
  * **Stage 4 (Final Export):** Verification and one-click clipboard copying.
* **Approval Invalidation Invariant:** Upstream changes (e.g., editing target titles or pinned skills in Stage 2) deterministically invalidate downstream generated drafts in Stage 3, enforcing end-to-end data integrity.

### 5. Multi-Agent Governance & Agentic Engineering (`.agents/` & `AGENTS.md`)
Unlike naive prompt-wrapper tools, this system was engineered using a structured **Autonomous Multi-Agent Architecture**:
* **Specialized Agent Skills (`.agents/skills/`):**
  * **`appsec-reviewer`:** Automated cybersecurity agent enforcing STRIDE threat modeling and pre-deploy OWASP audits.
  * **`decision-scribe`:** Automated Architecture Decision Record (ADR) scribe formalizing Big Tech documentation (ADR-01 through ADR-49 in `intent/DECISION_LOG.md`).
  * **`google-agents-cli-eval`:** LLM evaluation runbooks and Quality Flywheel scoring engines (`evals/`).
  * **`intent`:** Product and engineering requirement elicitation interviewers (`intent/PRD.md`, `intent/TECH_SPEC.md`).
* **Deterministic Agent Behavioral Guardrails (`AGENTS.md`):**
  * **Rule #1 (Plan-First Gate):** Enforces human-in-the-loop approval before modifying files or executing plans.
  * **Rule #2 (Security Gates):** Mandatory STRIDE threat-model verification before coding and before release.
  * **Rule #3 (Decision Sentinel):** Enforces ADR formalization on architectural or scope changes.
  * **Rule #4 (Ponytail Minimalism):** Senior-developer ladder enforcing YAGNI, standard library reuse, and shortest working diffs.

---

## ⚖️ Engineering Trade-offs & Scope Boundaries

As an intentional engineering decision, this project prioritized **architectural correctness, parsing resilience, security, and verification** over consumer application embellishments:

| Area | Decision & Rationale | Accepted Trade-off |
| :--- | :--- | :--- |
| **Persistence** | Volatile RAM only (ADR-28). Zero local storage of candidate resumes or API keys. | Refreshing the page clears the session; candidate must re-run intake or keep tab open. |
| **Backend Architecture** | 100% Client-Side SPA (ADR-41). Direct browser TLS egress to Google AI. | Requires the user to bring their own free-tier Google Gemini API key (BYOK). |
| **UI Polish vs. Data Integrity** | Focused engineering capacity on 283 unit/integration tests and parsing healing over dynamic micro-interactions. | UI utilizes clean, functional CSS components rather than complex 3D or physics-based canvas animations. |
| **Demonstration Mode** | Certified offline benchmark scenario (Alex Rivera - Lead Systems Architect) hardcoded as a zero-token test fixture. | Sample mode demonstrates the exact 22-screen flow instantly without consuming candidate API quota. |

---

## 🛠️ Local Development & Testing

### Prerequisites
* Node.js 18.x or higher
* npm 9.x or higher

### Installation
```bash
# Clone the repository
git clone https://github.com/your-username/job-application-automation.git
cd job-application-automation/web

# Install dependencies (strictly minimal, native libraries preferred)
npm install
```

### Running the Application
```bash
# Start the local Vite development server
npm run dev
# -> Local server available at http://localhost:5173/
```

### Running the Test Suite
```bash
# Run all 23 Vitest test suites (283 unit and integration tests)
npm test

# Run TypeScript typechecks
npx tsc --noEmit
```

---

## 📄 License
MIT License. Created as an engineering portfolio demonstration.

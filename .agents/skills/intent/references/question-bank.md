# Intent Elicitation: Domain Question Bank

Use this question bank during Stages 2, 3, and 4 of the intent interview to probe deeply into technical domains.

---

## 🎨 1. Frontend & UI/UX Intent Questions

- **Layout & Interaction:**
  - Is this desktop-first, mobile-first, or responsive across all viewports?
  - Should navigation be multi-page routing, single-page multi-tab, or a linear step-by-step wizard?
  - Are there animations, skeleton loaders, or micro-interactions required for a premium feel?
- **State & Data Handling:**
  - Where should ephemeral UI state live (local component state, React context, Zustand/Redux)?
  - Should user work be autosaved in `localStorage` / `sessionStorage` so a page refresh never loses progress?
- **Visual Design:**
  - What design aesthetic is desired (e.g., sleek dark mode, clean enterprise minimalism, glassmorphic accents)?
  - What icon library is preferred (Lucide, Heroicons, Radix)?

---

## ⚙️ 2. Backend & System Architecture Questions

- **Execution Model:**
  - Serverless functions (e.g., Next.js API Routes, Vercel Serverless) or long-running stateful Node.js container?
  - Should heavy processing be synchronous with streaming response (SSE / chunked), or asynchronous via job queues?
- **Data Persistence:**
  - Is data completely client-side (no database), ephemeral in-memory, or persistent (PostgreSQL, Supabase, Prisma, Redis)?
  - What are the backup, retention, and migration policies?
- **API Contracts:**
  - REST, GraphQL, or tRPC?
  - Are request/response payloads strictly validated with Zod schemas?

---

## 🤖 3. AI & Multi-Agent Pipeline Questions

- **Model Selection & Cost/Latency Tradeoffs:**
  - Which models for which tasks (e.g., Gemini 1.5 Flash for high-speed UI/streaming vs. Gemini 1.5 Pro for deep reasoning)?
  - What is the token budget per interaction?
- **Agent Orchestration:**
  - Is the agent topology sequential chain, hub-and-spoke, hierarchical delegator, or independent parallel workers?
  - What is the single source of truth passed between agents (e.g., JSON Master Vault, structured memory)?
- **Prompt Engineering & Safeguards:**
  - What are the zero-hallucination and grounding rules?
  - How are structured JSON outputs enforced (e.g., `responseSchema`, Zod parsing)?
  - What fallback happens if an LLM returns malformed JSON or triggers safety filters?

---

## 🛡️ 4. Security, Auth & Rate Limiting Questions

- **Authentication:**
  - Is this public without login, authenticated with OAuth (Google/GitHub/Clerk/NextAuth), or API key protected?
- **Abuse & Rate Limiting:**
  - What prevents users or bots from exhausting API token quotas (e.g., Upstash Redis IP rate limiter, CAPTCHA)?
- **Data Privacy & Compliance:**
  - Are resumes, PII, or confidential candidate notes transmitted to third-party endpoints?
  - Is data retained or anonymized?

---

## 🧪 5. Testing & Verification Questions

- What automated test coverage is required (Vitest unit tests, Playwright E2E tests, API contract tests)?
- What is the definition of "Done" for each phase?

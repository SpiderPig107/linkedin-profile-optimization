---
name: intent
description: >-
  Facilitates a structured Product & Engineering Intent Elicitation interview.
  Use this skill whenever the user types /intent, asks to conduct an intent interview,
  clarify requirements, define user journeys, uncover technical constraints and edge cases,
  or align on architecture before building features or systems.
---

# Product & Engineering Intent Elicitation Skill

A battle-tested, Socratic framework designed to uncover implicit assumptions, nail down exact technical and product boundaries, and formulate an executable, unambiguous Intent Specification before writing code.

---

## 🎯 Core Principles

1. **Understand "Why" Before "How"**: Do not jump to coding until the problem space, user goals, and success metrics are explicitly defined.
2. **One Step at a Time**: Never overwhelm the user with a wall of 10 questions. Ask **1 to 2 targeted questions per turn**, providing recommended options or concrete tradeoffs.
3. **Probe for the Unspoken**: Proactively surface edge cases, failure states, performance targets, rate limits, and non-goals that users rarely mention upfront.
4. **Iterative Alignment**: Summarize validated decisions at each milestone so both human and agent remain perfectly aligned.
5. **Output Tangible Artifacts**: Conclude every intent interview with a formalized, structured Intent Specification markdown artifact based on the [Intent Spec Template](./references/intent-spec-template.md).

---

## 🧭 The 5-Stage Intent Interview Workflow

```mermaid
graph TD
    S1["Stage 1: Problem & North Star<br/>(Pain point, target user, success metric, non-goals)"]
    --> S2["Stage 2: Critical User Journeys<br/>(Happy path, user actions, key inputs & outputs)"]
    --> S3["Stage 3: Tech Constraints & Stack<br/>(Libraries, APIs, data model, performance budgets)"]
    --> S4["Stage 4: Edge Cases & Failure Modes<br/>(Errors, rate limits, offline states, fallback behavior)"]
    --> S5["Stage 5: Synthesis & Decision Record<br/>(Generate Intent Specification & Acceptance Criteria)"]
```

---

### Stage 1: Problem Definition & North Star

**Goal**: Establish the core problem, user personas, primary objective, and non-goals.

- **Key Questions**:
  1. *What specific problem are we solving, and who experiences this pain most acutely?*
  2. *What does exceptional success look like (e.g., measurable outcome, latency, conversion, UX feel)?*
  3. *What are the explicit non-goals (things we are intentionally NOT building in this version)?*

- **Agent Guidance**:
  - If the user provides a vague idea (e.g., "Build a dashboard"), immediately ask them to clarify the primary user persona and the top 3 decisions or actions that user must take when viewing it.

---

### Stage 2: Critical User Journeys & Core Flows

**Goal**: Trace the step-by-step experience from entry point to desired outcome.

- **Key Questions**:
  1. *What is the user's initial entry point and state when they arrive?*
  2. *What is the ideal "Happy Path" step-by-step journey from start to finish?*
  3. *What data or input does the user provide, and what is the exact expected feedback or deliverable at each step?*

- **Agent Guidance**:
  - Map out the flow as a concise sequence or Mermaid diagram.
  - Ask: *"Does this flow reflect your expected user experience, or would you adjust any step?"*

---

### Stage 3: Technical Boundaries & System Constraints

**Goal**: Lock in technology preferences, architectural patterns, and external dependencies.

- **Key Questions**:
  1. *What tech stack, runtime, frameworks, or styling libraries are required or preferred?*
  2. *Are there existing APIs, databases, authentication systems, or microservices we must integrate with?*
  3. *Are there strict performance, bundle size, latency, or compliance requirements (e.g., <2s TTFB, zero data leaks, GDPR, local storage only)?*

- **Agent Guidance**:
  - Refer to [Question Bank](./references/question-bank.md) for deep-dive questions specific to Frontend, Backend, AI/LLM, or DevOps.
  - Propose opinionated, modern architectural choices when the user has no preference.

---

### Stage 4: Edge Cases, Failure Modes & Resilience

**Goal**: Eliminate surprises during development and production.

- **Key Questions**:
  1. *What should happen when external dependencies fail, rate limit, or timeout?*
  2. *How should empty states, zero-data views, or malformed inputs be handled in the UI?*
  3. *Are there permissions, concurrency, or data conflicts to anticipate?*

- **Agent Guidance**:
  - Offer standard resilient patterns (e.g., optimistic UI updates with rollback, exponential backoff, graceful degradation, fallback skeletons).

---

### Stage 5: Synthesis & Intent Specification Artifact

**Goal**: Formalize all decisions into an immutable, executable blueprint.

1. Generate a structured specification document using the [Intent Spec Template](./references/intent-spec-template.md).
2. Save or present the spec with:
   - **Executive Summary & Scope**
   - **User Stories & Acceptance Criteria** (format: `Given [context], When [action], Then [outcome]`)
   - **Architecture & Data Contract**
   - **Implementation Roadmap** (Phased checklist with dependencies)
3. Request the user's explicit sign-off before proceeding to implementation.

---

## ⚡ Interactive Execution Rules

1. **Keep it Interactive**: Use the `ask_question` tool when there are distinct architectural forks or design tradeoffs to help the user decide quickly.
2. **Do Not Hallucinate Decisions**: If a decision point is ambiguous, stop and ask rather than guessing.
3. **Progressive Confirmation**: Keep a "Locked Decisions" log in chat to maintain momentum:
   > **Locked Decisions so far:**
   > - ✅ Target user: Recruiters and job seekers
   > - ✅ Stack: Next.js 14 App Router + Tailwind CSS + Gemini 1.5 Flash
   > - 🔄 Currently resolving: Edge case handling for API rate limits

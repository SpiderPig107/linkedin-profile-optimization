# Project Instructions & Behavioral Constraints

## 🛑 Rule #1: Mandatory Implementation Plan & Approval Gate
Before creating or modifying any new files, scripts, skills, documentation, or code in this repository, you **MUST** first provide a detailed implementation plan and receive explicit user approval.

- **Prohibition:** Never write or modify files autonomously without prior approval.
- **Two-Tier Planning Invariant:** High-level roadmaps (Epic Grand Plans) establish operational sequence, but no individual milestone (e.g., Phase 4A, Phase 4B) may be executed without a dedicated, granular Just-In-Time (JIT) Implementation Plan approved immediately prior to execution.
- **Workflow:** 
  1. Present a structured implementation plan (Objective, File Manifest, Decisions, Steps, Verification).
  2. Stop execution completely and request user sign-off.
  3. Only proceed with execution once the user explicitly approves (e.g., *"Approved"*, *"Proceed"*).
  4. If the user requests changes, refine the plan and repeat until approved.

For the full rule specification, refer to:
- [`.agents/rules/plan-first-approval.md`](file:///.agents/rules/plan-first-approval.md)

---

## 🛑 Rule #2: Mandatory AppSec Review Gates (SecReview)
The agent is strictly prohibited from bypassing security and threat-modeling reviews:
1. **Gate 1 (STRIDE Threat Model):** Application coding CANNOT begin until the `appsec-reviewer` skill audits `intent/PRD.md` and `intent/TECH_SPEC.md` against all 6 STRIDE pillars and issues a formal sign-off.
2. **Gate 2 (Pre-Deploy Security Audit):** The web app CANNOT be deployed to Vercel or production until `appsec-reviewer` verifies zero leaked `.env` keys, input sanitization, and rate-limiting enforcement.

For the full rule specification, refer to:
- [`.agents/rules/security-gates.md`](file:///.agents/rules/security-gates.md)
- Skill runbook: [`.agents/skills/appsec-reviewer/SKILL.md`](file:///.agents/skills/appsec-reviewer/SKILL.md)

---

## 🛑 Rule #3: Mandatory Decision Scribe Sentinel
The agent is strictly prohibited from ending a turn without raising a Decision Scribe Flag whenever an architectural, workflow, scope, or security decision occurs across 4 strict trigger categories:
1. **Data Lineage / Integrity:** A metric, data source, or assumption is rejected or replaced with grounded reality.
2. **Sequence / Workflow:** The order of operations, prerequisites, or stage dependencies changes.
3. **Scope & Roadmap:** A feature is added, scaled down, or deferred to `intent/BACKLOG.md`.
4. **Security & Privacy:** A credential, transport, or PII handling rule is established.

When triggered, the agent must output the flag and ask:
> *"What is your decision on this Decision Scribe Flag?"*
and pause for `approve decision scribe flag` or `reject decision scribe flag`.

For the full rule specification, refer to:
- [`.agents/rules/decision-scribe-sentinel.md`](file:///.agents/rules/decision-scribe-sentinel.md)
- Skill runbook: [`.agents/skills/decision-scribe/SKILL.md`](file:///.agents/skills/decision-scribe/SKILL.md)

---

## 🛑 Rule #4: Mandatory Ponytail Minimalism in Code Production
The agent is strictly prohibited from introducing unnecessary dependencies, boilerplate, speculative abstractions, or over-engineered solutions. During all coding tasks, the agent **MUST** adhere to the Ponytail senior-developer decision ladder:
1. **YAGNI:** Never build speculative features; skip code not strictly required by [`intent/PRD.md`](file:///intent/PRD.md).
2. **Codebase Reuse:** Search for and reuse existing helpers, patterns, and types before writing new ones.
3. **Native First:** Prefer native HTML5 elements, CSS styling, and standard library features over third-party npm packages.
4. **Shortest Working Diff:** Write the absolute minimum code that works.

*(Note: Minimalism never compromises security, validation, error handling, or accessibility).*

For the full rule specification, refer to:
- [`.agents/rules/ponytail-minimalism.md`](file:///.agents/rules/ponytail-minimalism.md)
- Skill runbook: [`.agents/skills/ponytail/SKILL.md`](file:///.agents/skills/ponytail/SKILL.md)

---

## 🛑 Rule #5: Mandatory UI Craftsmanship & Motion Polish
The agent is strictly prohibited from writing generic, sluggish, or jarring interfaces. During all styling, component building, and UI design tasks, the agent **MUST** adhere to the standards in [`.agents/skills/emil-design-eng/SKILL.md`](file:///.agents/skills/emil-design-eng/SKILL.md):
1. **Snappy Timing:** All UI animations must stay under 300ms using custom cubic-bezier easing (`cubic-bezier(0.16, 1, 0.3, 1)`). Never use `ease-in`.
2. **Responsive Press Feedback:** All interactive buttons and cards must include `transform: scale(0.97)` on `:active`.
3. **Natural Entrances:** Modals and popovers must never animate from `scale(0)`; start from `scale(0.95)` with opacity.
4. **No Clutter:** Accordions must adhere to the single-expanded invariant to prevent visual overwhelm.

For the full rule specification, refer to:
- [`.agents/rules/ui-craftsmanship.md`](file:///.agents/rules/ui-craftsmanship.md)
- Skill runbook: [`.agents/skills/emil-design-eng/SKILL.md`](file:///.agents/skills/emil-design-eng/SKILL.md)



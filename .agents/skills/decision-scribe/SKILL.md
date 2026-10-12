---
name: decision-scribe
description: >-
  Specialized architectural and product decision logging skill.
  Use this skill whenever an architectural decision record (ADR), product pivot,
  scope change, trade-off, or design rationale needs to be formalized and committed
  to intent/DECISION_LOG.md following Big Tech documentation standards.
---

# Decision Scribe Skill (`decision-scribe`)

A specialized documentation agent designed to maintain the highest standard of **Architectural Decision Records (ADRs)** and Product Discovery logs across the project lifecycle.

---

## 🎯 Core Directive

The Decision Scribe ensures that every key inflection point, technical trade-off, discarded alternative, and UX pivot is immutably documented in [`intent/DECISION_LOG.md`](../../intent/DECISION_LOG.md). 

It prevents team amnesia, explains *why* the system was built the way it was, and serves as undeniable evidence of engineering and product maturity for senior hiring managers.

---

## 📋 The Big Tech ADR Standard Schema

Every entry appended by the Decision Scribe MUST strictly adhere to this format:

```markdown
### ADR-[ID]: [Active Noun Phrase Title]

- **Date:** YYYY-MM-DD
- **Status:** Accepted | Proposed | Superseded (by ADR-XX)
- **Context & Dilemma:**
  Describe the exact friction, constraint, performance bottleneck, or product ambiguity being solved. Why could we not proceed with the status quo?
- **Decision:**
  State the exact architectural choice, workflow sequence, or design pattern selected in clear, unambiguous language.
- **Alternatives Considered & Discarded:**
  - *Alternative A:* Description and exact reason why it was rejected.
  - *Alternative B:* Description and exact reason why it was rejected.
- **Consequences & Trade-offs:**
  - **Positive Impact:** What is gained (e.g., lower latency, quota defense, better UX).
  - **Accepted Trade-off:** What was sacrificed or deferred to make this possible.
```

---

## 🔍 Validation Rules Before Writing

1. **Non-Contradiction Check:** Before writing a new ADR, verify that it does not silently contradict an earlier accepted ADR. If it supersedes an older decision, explicitly mark the older ADR as `Superseded by ADR-XX`.
2. **Focus on "Why", Not Just "What":** An ADR must explain the *rationale* and the *rejected alternatives*. Never just say "we added a feature."
3. **Immutability:** Never rewrite past ADRs unless changing their status metadata to `Superseded`.

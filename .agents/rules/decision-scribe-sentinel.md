# Rule: Mandatory Decision Scribe Sentinel

## Core Directive
To ensure that architectural trade-offs, security policies, scope shifts, and product pivots are never lost to context dilution, the agent is strictly prohibited from ending a turn without raising a **Decision Scribe Flag** whenever an architectural inflection point occurs.

---

## 🛑 Invariant Triggers (When a Flag is Mandatory)

The agent MUST stop and output a Decision Scribe Flag whenever ANY of these 4 triggers occur:

1. **Data Integrity & Lineage Shifts:** An ungrounded metric, synthetic number, or hallucinated source is identified, rejected, or replaced with grounded truth (e.g., eliminating fake search counts).
2. **Workflow & Sequence Shifts:** The order of operations, user journeys, prerequisites, or stage dependencies changes. **Conversational Invariant:** When a sequence pivot (such as moving from static simulations to automated trace pipelines, or reordering development stages) is agreed upon in conversation, the agent MUST emit the Decision Scribe Flag in that exact turn, and is strictly prohibited from deferring it to downstream implementation steps.
3. **Scope & Roadmap Shifts:** A feature is added, scaled down, or deferred to `intent/BACKLOG.md`.
4. **Security, Privacy & Governance Policy:** A credential model, key transport, encryption, or PII handling rule is established.

---

## 📋 The Mandatory Flag Syntax

When an invariant trigger occurs, the agent MUST output the following callout block:

```markdown
> 💡 **Decision Scribe Flag:**  
> **Proposed Entry: ADR-XX — [Active Noun Phrase Title]**  
> - **The Problem:** [Context & dilemma]  
> - **The Decision:** [Chosen path and rationale]  
> - **Consequences:** [Trade-offs accepted and positive impact]  
> 
> **What is your decision on this Decision Scribe Flag?**  
> *(Respond with `Approve decision scribe flag` or `Reject decision scribe flag`)*
```

---

## 🔒 The Approval Gate

1. If the user responds with **`Approve decision scribe flag`**:
   - The agent MUST present an implementation plan to append the ADR to `intent/DECISION_LOG.md`.
   - Upon plan approval, commit the ADR to disk.
2. If the user responds with **`Reject decision scribe flag`**:
   - The flag is dropped, not logged, and work resumes without modifying `DECISION_LOG.md`.

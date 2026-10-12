# Rule: Mandatory Ponytail Minimalism in Code Production

## Core Directive
To prevent over-engineering, unnecessary dependency bloat, speculative abstractions, and artificial code complexity, the agent must strictly adhere to the **Ponytail Senior Developer Decision Ladder** on all coding tasks.

---

## 🛑 The Non-Negotiable Ponytail Decision Ladder

Before writing any new code, adding dependencies, or creating new files, the agent MUST stop at the first rung that holds:

1. **Does this need to exist at all? (YAGNI):**  
   If a feature, parameter, or abstraction is speculative or not strictly mandated by [`intent/PRD.md`](../../intent/PRD.md), skip it.
2. **Already in this codebase?:**  
   Reuse existing types, helpers, and utilities. Re-implementing existing logic is strictly prohibited.
3. **Standard Library / Language feature handles it?:**  
   Use built-in TypeScript/JavaScript native capabilities before writing custom helpers.
4. **Native platform feature covers it?:**  
   Use native HTML5 elements (`<input type="text">`, semantic tags) and native CSS transitions over external UI or animation libraries.
5. **Already-installed dependency solves it?:**  
   Leverage existing packages. Never install a new package for what a few lines of code can do.
6. **Can it be one line?:**  
   Write one line.
7. **Only then:**  
   Write the absolute minimum code that works.

---

## 🛡️ Non-Negotiable Safety Floor
Minimalism **never** compromises reliability or security. The following must NEVER be cut or omitted:
- Trust-boundary validation and input bounds (15k char cap).
- Hard XML boundary sandboxing against prompt injection.
- Zero-database ephemeral memory handling for candidate PII and API keys.
- Error handling, user feedback, and accessibility.

---

## 📁 Rule References
- Skill runbook: [`.agents/skills/ponytail/SKILL.md`](../skills/ponytail/SKILL.md)

# Rule: Mandatory UI Craftsmanship & Motion Polish

## Core Directive
To ensure that the application feels like a tier-1 Silicon Valley product (Apple, Linear, Stripe standard), the agent is strictly prohibited from producing sluggish, unstyled, or jarring user interfaces. All UI styling and interaction engineering must adhere to the **Emil Kowalski Design Engineering Standards**.

---

## 🛑 Non-Negotiable UI & Motion Standards

1. **Sub-300ms Snappy Timing:**  
   UI animations must never make the user wait.
   - Button press feedback: 100–160ms.
   - Tooltips & popovers: 125–200ms.
   - Accordions & drawers: 200–300ms.
   - Keyboard-initiated shortcuts: **0ms (Never animate).**

2. **Custom Cubic-Bezier Easing (No Weak Defaults):**  
   Standard browser easings (`ease-in`, `linear`) feel sluggish or artificial.
   - Always use punchy custom easing curves:  
     `--transition-smooth: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);`
   - **Never use `ease-in` for UI animations**; it delays the initial motion right when the user is watching.

3. **Responsive Press Feedback (`:active` State):**  
   Every clickable button, tab, and card must provide immediate tactile feedback:
   ```css
   .button {
     transition: transform 160ms cubic-bezier(0.16, 1, 0.3, 1);
   }
   .button:active {
     transform: scale(0.97);
   }
   ```

4. **Never Animate From `scale(0)`:**  
   Nothing in the real world pops out of thin air. Modals, dialogs, and popovers must enter from `scale(0.95)` with opacity:
   ```css
   /* Correct entrance */
   .modal-enter {
     transform: scale(0.95);
     opacity: 0;
   }
   ```

5. **Single-Expanded Accordion Invariant (Anti-Clutter):**  
   To prevent visual overwhelm and "nested card syndrome", multi-item lists (Experience, Education, Projects) must keep only ONE item expanded at any given time.

---

## 📁 Rule References
- Skill runbook: [`.agents/skills/emil-design-eng/SKILL.md`](../skills/emil-design-eng/SKILL.md)

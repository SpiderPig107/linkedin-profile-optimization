# Rule: Mandatory Implementation Plan & Approval Gate

## Core Directive
Before creating or modifying any files, code, skills, documentation, scripts, or configuration in this repository, you **MUST** formulate a structured **Implementation Plan** and receive explicit user approval.

---

## 🚫 Hard Prohibitions
- **NO Autonomous File Creation:** Never create or overwrite files (`write_to_file`, `replace_file_content`, code-generating shell commands) without an approved plan.
- **NO Speculative Coding:** Do not implement features or scaffold directories ahead of user sign-off.
- **NO Combining Plan and Execution:** Do not present a plan and simultaneously execute it in the same turn.
- **NO Macro-Only Execution (Two-Tier Planning Invariant):** High-level roadmap approvals (Epic Grand Plans) DO NOT authorize autonomous execution of subsequent sub-phases. Prior to executing each specific milestone (e.g., Phase 4A, Phase 4B), the agent MUST present a granular, Just-In-Time (JIT) Implementation Plan and pause for explicit sign-off.

---

## 📋 Standard Implementation Plan Format
Whenever a task requires file creation or modification, formulate a plan adhering to this structure:

1. **Objective & Scope:** What is being built/modified and why.
2. **File Manifest:** Exact list of files to be created, modified, or deleted (with clickable `file://` links where existing).
3. **Key Architectural & Content Decisions:** Data models, schemas, prompt structures, libraries, or design tradeoffs.
4. **Step-by-Step Execution Sequence:** The chronological execution order.
5. **Verification & Testing Criteria:** How success will be measured and verified.

---

## 🛑 The Hard Stop Gate
1. After presenting the plan, **end your turn immediately**.
2. Explicitly ask the user for approval.
3. Wait for an explicit approval keyword (e.g., *"Approved"*, *"Proceed"*, *"Go ahead"*).
4. If the user provides feedback, critiques, or changes, revise the plan first and present the updated plan for approval.

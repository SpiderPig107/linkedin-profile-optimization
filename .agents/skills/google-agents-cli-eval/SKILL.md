---
name: google-agents-cli-eval
description: >-
  This skill should be used when the user wants to "run an evaluation",
  "evaluate my agent", "evaluate my ADK agent", "write an eval dataset",
  "analyze eval failures", "compare eval results", "optimize agent", or needs
  guidance on the Agent Platform eval methodology and the Quality Flywheel.
  Covers eval metrics, dataset schema, LLM-as-judge scoring, and common failure causes.
  Applies to any agents-cli project, whatever framework the agent is written in.
metadata:
  author: Google
  license: Apache-2.0
  version: 1.8.0
---

# Agent Evaluation Guide (`google-agents-cli-eval`)

The official evaluation methodology and Quality Flywheel for testing, scoring, and benchmarking AI agents against golden ground-truth datasets using LLM-as-a-judge rubrics.

---

## 🔄 The Quality Flywheel

Improving agent quality is iterative. The 4 stages describe the evaluation loop:

```mermaid
graph TD
    Data["1. Prepare Data<br/>(Golden Datasets in evals/datasets/)"]
    Run["2. Run the Eval<br/>(Inference against prompt engine)"]
    Analyze["3. Analyze Failures<br/>(Score against Rubrics & LLM-as-Judge)"]
    Optimize["4. Optimize & Fix<br/>(Refine instructions & prompts)"]

    Data --> Run
    Run --> Analyze
    Analyze --> Optimize
    Optimize --> Run
```

### 1. Prepare Data
Define ground-truth evaluation cases in `evals/datasets/*.json`. Each case defines:
- **`input`**: Candidate target role, job description, and raw resume text.
- **`expected_behavior`**: Required components, allowed tone, and constraints.
- **`rubrics`**: Explicit evaluation criteria (Anti-AI compliance, XYZ sufficiency, zero hallucination).

### 2. Run the Eval
Execute the agent prompt engine (`linkedin-profile-optimization`) against each evaluation case, recording the full generated outputs (Headline, About, Experience Bullets, Skills).

### 3. Analyze Failures & LLM-as-a-Judge Scoring
Grade the generated output across 4 strict dimensions:
- **`anti_ai_compliance`**: Binary pass/fail against `SIGNS_OF_AI_WRITING.md` regex engine (zero *"spearheaded"*, *"delved"*, *"testament"*, *"tapestry"*).
- **`xyz_metric_sufficiency`**: Google XYZ formula compliance (`[Action] + [Context] + [Tool] + [Metric]`).
- **`hallucination_and_grounding`**: Verification that no metrics, employers, or credentials were fabricated.
- **`character_clamping`**: Verification that Headline <= 220 chars and About 3-line fold <= 300 chars.

### 4. Optimize & Refine
If any case scores below threshold, refine the system prompts in `linkedin-profile-optimization/SKILL.md` and re-run until all cases achieve 100% pass rate.

---

## 📋 Evaluation Output Schema

All evaluation results must be recorded in `evals/EVAL_REPORT.md` with:
1. Per-dataset execution traces.
2. Individual metric scores and judge rationales.
3. Summary scorecard showing pass rates.

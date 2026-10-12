#!/usr/bin/env python3
"""
evals/generate_traces.py
Executes inferences for all 7 candidate evaluation scenarios through the
linkedin-profile-optimization prompt skill using the Gemini API.
Serializes raw traces to evals/artifacts/traces/generated_traces.json.
"""

import json
import os
import re
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

WORKSPACE_ROOT = Path(__file__).resolve().parent.parent

def load_api_key():
    for key in ["GEMINI_API_KEY", "GOOGLE_API_KEY"]:
        if os.environ.get(key):
            return os.environ[key]

    for env_file in [WORKSPACE_ROOT / ".env.local", WORKSPACE_ROOT / ".env"]:
        if env_file.exists():
            for line in env_file.read_text(encoding="utf-8").splitlines():
                line = line.strip()
                if line.startswith("#") or not line:
                    continue
                match = re.match(r"^(?:export\s+)?(GEMINI_API_KEY|GOOGLE_API_KEY)\s*=\s*['\"]?([^'\"]+)['\"]?", line)
                if match:
                    return match.group(2).strip()

    return None

def call_gemini(system_instruction: str, user_prompt: str, api_key: str = None, model: str = "gemini-2.5-flash") -> str:
    if api_key:
        url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={api_key}"
        payload = {
            "systemInstruction": {"parts": [{"text": system_instruction}]},
            "contents": [{"parts": [{"text": user_prompt}]}],
            "generationConfig": {"temperature": 0.3, "maxOutputTokens": 3000}
        }
        data = json.dumps(payload).encode("utf-8")
        req = urllib.request.Request(url, data=data, headers={"Content-Type": "application/json"}, method="POST")
        try:
            with urllib.request.urlopen(req, timeout=90) as resp:
                res_json = json.loads(resp.read().decode("utf-8"))
                return res_json["candidates"][0]["content"]["parts"][0]["text"]
        except urllib.error.HTTPError as e:
            error_body = e.read().decode("utf-8", errors="replace")
            print(f"❌ Gemini API HTTP {e.code} Error: {error_body}", file=sys.stderr)
            raise

    # Fallback: Native Antigravity IDE authenticated CLI session
    agy_bin = Path("/Users/rapid/.local/bin/agy")
    if not agy_bin.exists():
        agy_bin = Path("agy")

    import subprocess
    combined_prompt = f"SYSTEM INSTRUCTION:\n{system_instruction}\n\nUSER PROMPT:\n{user_prompt}\n\nIMPORTANT: Output the complete profile text directly. Do NOT attempt to run tools or commands."
    result = subprocess.run([
        str(agy_bin),
        "--dangerously-skip-permissions",
        "--disable-slash-commands",
        "--print",
        combined_prompt
    ], capture_output=True, text=True, check=True)
    return result.stdout.strip()

def run_trace_generation():
    api_key = load_api_key()
    if api_key:
        print("🔑 Using GEMINI_API_KEY from environment/.env.local")
    else:
        print("🔒 Authenticated via Antigravity IDE Google Account (using agy CLI)")

    # 1. Load skill instructions & anti-ai guide
    skill_path = WORKSPACE_ROOT / ".agents" / "skills" / "linkedin-profile-optimization" / "SKILL.md"
    anti_ai_path = WORKSPACE_ROOT / ".agents" / "skills" / "linkedin-profile-optimization" / "references" / "SIGNS_OF_AI_WRITING.md"

    skill_text = skill_path.read_text(encoding="utf-8")
    anti_ai_text = anti_ai_path.read_text(encoding="utf-8") if anti_ai_path.exists() else ""

    system_instruction = f"""
You are the certified LinkedIn Profile Optimization Agent operating under Big Tech standards.
Follow the rules in this specification exactly:

{skill_text}

ANTI-AI WRITING COMPILATION FILTER (MANDATORY):
{anti_ai_text}
"""

    # 2. Load the 7 scenarios
    scenarios_path = WORKSPACE_ROOT / "evals" / "datasets" / "scenarios.json"
    scenarios = json.loads(scenarios_path.read_text(encoding="utf-8"))

    traces = []
    print(f"🚀 Starting Phase 4A Trace Generation across {len(scenarios)} scenarios...")

    for idx, sc in enumerate(scenarios, 1):
        print(f"\n[{idx}/{len(scenarios)}] Executing Inference: {sc['dataset_id']} ({sc['archetype']})...")
        
        user_prompt = f"""
TARGET ROLES: {', '.join(sc['target_roles'])}

TARGET JOB DESCRIPTION:
{sc['target_job_description']}

RAW CANDIDATE BACKGROUND (STRICT XML SANDBOX):
<candidate_cv>
{sc['raw_cv_input']}
</candidate_cv>

Execute the optimization workflow. Generate the complete optimized LinkedIn assets directly as plain text without calling tools:
1. Target Role Anchor & SEO Keywords
2. Headline (Max 220 chars)
3. Executive About Section (with sharp 3-line above-the-fold hook)
4. Experience Bullets (Google XYZ: [Action Verb] + [Context/Problem] + [Methodology/Tool] + [Metric]). Obey Role-Level Relevance Gating: do NOT invent target tools for legacy/unaligned jobs.
5. Top 5 Pinned Skills
"""

        start_time = time.time()
        try:
            output_text = call_gemini(system_instruction, user_prompt, api_key)
            duration = round(time.time() - start_time, 2)
            print(f"   ✅ Inference complete in {duration}s ({len(output_text)} characters generated)")

            trace_record = {
                "dataset_id": sc["dataset_id"],
                "archetype": sc["archetype"],
                "test_focus": sc.get("test_focus", ""),
                "target_roles": sc["target_roles"],
                "raw_cv_input": sc["raw_cv_input"],
                "generated_output": output_text,
                "latency_seconds": duration,
                "timestamp": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())
            }
            traces.append(trace_record)
        except Exception as err:
            print(f"   ❌ Inference failed: {err}")
            traces.append({
                "dataset_id": sc["dataset_id"],
                "archetype": sc["archetype"],
                "error": str(err),
                "timestamp": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())
            })

    output_dir = WORKSPACE_ROOT / "evals" / "artifacts" / "traces"
    output_dir.mkdir(parents=True, exist_ok=True)
    traces_file = output_dir / "generated_traces.json"
    traces_file.write_text(json.dumps(traces, indent=2), encoding="utf-8")
    print(f"\n💾 Serialized {len(traces)} raw traces to {traces_file}")

if __name__ == "__main__":
    run_trace_generation()

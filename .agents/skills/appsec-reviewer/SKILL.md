---
name: appsec-reviewer
description: >-
  Specialized cybersecurity and application security audit skill.
  Use this skill at SecReview Gate 1 (STRIDE Threat Model post-PRD/Tech Spec)
  and Gate 2 (Pre-Deploy Security Audit) to inspect data flows, OWASP LLM Top 10 risks,
  BYOK credential safety, rate-limiting, and candidate PII protection.
---

# AppSec Reviewer Skill (`appsec-reviewer`)

A specialized cybersecurity engineering skill designed to enforce Big Tech security, privacy, and threat-modeling standards across the application lifecycle.

---

## 🎯 Role & Trigger Invocations

The `appsec-reviewer` operates as a **Stage-Gate Security Sentinel** invoked at two mandatory checkpoints:

```mermaid
graph LR
    PRD["PRD & Tech Spec"] --> Gate1["🛑 GATE 1: STRIDE Threat Model<br/>(Pre-Coding Sign-off)"]
    Gate1 --> Code["Application Coding"]
    Code --> Gate2["🛑 GATE 2: Pre-Deploy Audit<br/>(Secret Leaks & Sanitization)"]
    Gate2 --> Deploy["Production Deploy"]
```

---

## 🛡️ Gate 1: The STRIDE Architectural Threat Model

**When Invoked:** Immediately following the completion of the PRD (`intent/PRD.md`) and Technical Architecture (`intent/TECH_SPEC.md`), **before application coding begins**.

### The 6 STRIDE Audit Pillars:
1. **S - Spoofing:**
   - Can unauthorized users impersonate other sessions?
   - For BYOK: Is the client-provided API key validated before making outbound calls?
2. **T - Tampering:**
   - Can malicious users tamper with prompt templates to alter system instructions?
   - Are user inputs separated from system instructions using clear boundary framing?
3. **R - Repudiation:**
   - Are errors logged cleanly without leaking sensitive user data?
   - Can system abuse or token exhaustion be traced to a specific IP or session?
4. **I - Information Disclosure:**
   - Are API keys stored strictly in ephemeral browser memory (React in-memory state only, never `localStorage`, `sessionStorage`, or cookies)?
   - Are candidate resumes and PII (names, phone numbers, emails, addresses) shielded from server-side persistence?
   - Do browser-to-Google BYOK calls travel over encrypted HTTPS without proxy interception?
5. **D - Denial of Service (DoS):**
   - Is there strict client-side and server-side rate limiting on the hosted trial sandbox (e.g., 8 runs per IP/session per 24 hours)?
   - Are input payloads bounded by character caps (e.g., max 15,000 characters per resume) to prevent token-exhaustion bombs?
6. **E - Elevation of Privilege:**
   - Can a user on the trial sandbox bypass the 8-run limit to access unlimited free calls on the developer's key?

**Output of Gate 1:** A formalized **Threat Model & Security Sign-Off** document appended to `intent/TECH_SPEC.md` or saved to `intent/SECURITY_REVIEW.md`.

---

## 🔍 Gate 2: The Pre-Deployment Security Audit

**When Invoked:** Immediately after the React 18 / Vite code is written and verified locally, **before public deployment to Vercel**.

### Pre-Deploy Verification Checklist:
- [ ] **Zero Leaked Secrets in Git:** Verify `.env*` files are strictly added to `.gitignore`. No hardcoded API keys exist in client or server files.
- [ ] **Input Sanitization:** Verify user-pasted text is sanitized against XSS (Cross-Site Scripting) and HTML injection before rendering.
- [ ] **Rate Limiter Functionality:** Verify that the 8-run cap on the hosted sandbox properly halts further calls and redirects to Pathway 3 (BYOK).
- [ ] **Network Egress Audit:** Confirm that for BYOK users, network requests travel directly from the client browser to Google's API (`generativelanguage.googleapis.com`), bypassing server storage.

---

## 📋 Standard SecReview Sign-off Template

When completing an audit, output the following structured report:

```markdown
### 🛡️ AppSec Review Sign-Off: Gate [1 | 2]
- **Auditor:** `appsec-reviewer` Agent
- **Date:** YYYY-MM-DD
- **Target Artifact:** [intent/TECH_SPEC.md | Codebase]
- **Status:** APPROVED | BLOCKED (Remediation Required)

#### Findings & Risk Matrix:
| Risk / Vulnerability | STRIDE Category | Severity (Low/Med/High) | Remediation Applied |
| :--- | :---: | :---: | :--- |
| e.g. Resume PII leak | Information Disclosure | High | Ephemeral memory only; zero DB retention |
| e.g. Token drainage | Denial of Service | Medium | 8-run rate limiter + 15k char cap |

#### Final Verdict:
[Green light to proceed to next phase / List of blockers to fix]
```

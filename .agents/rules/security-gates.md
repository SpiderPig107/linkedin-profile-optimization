# Rule: Mandatory AppSec Review Gates (SecReview)

## Core Directive
To prevent security vulnerabilities, token quota exhaustion, and PII leaks, the agent must strictly execute security reviews at two mandatory checkpoints.

---

## 🛑 The Two Non-Negotiable Gates

### Gate 1: STRIDE Threat Model (Pre-Coding Gate)
- **Condition:** Occurs after the PRD (`intent/PRD.md`) and Technical Specification (`intent/TECH_SPEC.md`) are drafted.
- **Hard Prohibition:** The agent **CANNOT write application code, initialize components, or build API routes** until the `appsec-reviewer` skill executes the STRIDE audit and produces a signed-off threat model.

### Gate 2: Pre-Deployment Security Audit (Pre-Release Gate)
- **Condition:** Occurs after the Next.js application is built and verified locally.
- **Hard Prohibition:** The agent **CANNOT deploy to Vercel, push to production, or declare the build complete** until `appsec-reviewer` verifies:
  1. No secret keys or `.env` files are tracked in git.
  2. Input payloads are bounded and sanitized against XSS.
  3. The 3-run rate limiter for hosted sandbox mode is functional.
  4. BYOK keys remain strictly client-side and ephemeral.

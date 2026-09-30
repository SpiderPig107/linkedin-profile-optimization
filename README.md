# Job-Application-Automation: Multi-Agent Career Platform

[![Architecture: Multi-Agent](https://img.shields.io/badge/Architecture-Multi--Agent%20Pipeline-4285F4?logo=google&logoColor=white)]()
[![Model: Google Gemini 1.5 Flash](https://img.shields.io/badge/Model-Gemini%201.5%20Flash-34A853?logo=google&logoColor=white)]()
[![Framework: Next.js](https://img.shields.io/badge/Framework-Next.js%2014+-000000?logo=next.js&logoColor=white)]()
[![Styling: Tailwind CSS](https://img.shields.io/badge/Styling-Tailwind%20CSS-06B6D4?logo=tailwindcss&logoColor=white)]()
[![Deploy: Vercel](https://img.shields.io/badge/Deploy-Vercel-black?logo=vercel&logoColor=white)]()
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

An orchestrated multi-agent career acceleration platform that transforms raw career experience into a high-converting **LinkedIn Profile, Tailored 2-Page CV, ATS Scorecard, and Executive Cover Letter**.

Built for live recruiter interaction, high-speed demonstration, and verifiable career proof.

---

## 🏗️ System Architecture

The application uses a **Hub-and-Spoke multi-agent architecture** centered around a persistent **Master Career Vault**:

```mermaid
graph TD
    User["User Career Input<br/>(Resume, LinkedIn, Notes)"] --> A1["Agent 1: Intake & Health Diagnostic"]
    
    subgraph IntakeFlow["Intake & Gap Resolution"]
        A1 --> Check{"Missing Details?"}
        Check -->|Yes| Fork["3-Way Resolution Fork<br/>• Continue As-Is<br/>• Google XYZ Guided Interview<br/>• Direct Write-In"]
        Check -->|No| Vault
        Fork --> Vault
    end

    subgraph Hub["Central Hub"]
        Vault[("🧠 Master Career Vault<br/>• Experience & Metrics<br/>• 100-Skill Evidence Bank<br/>• Media & Credentials")]
    end

    subgraph Spokes["Specialized Agent Spokes"]
        Vault --> A2["Agent 2: LinkedIn Optimizer"]
        
        JD["Target Job Description"] --> A3["Agent 3: Precision CV Tailor"]
        Vault --> A3
        
        A3 --> A4["Agent 4: ATS Auditor & Scorecard"]
        JD --> A4
        
        Vault --> A5["Agent 5: Cover Letter Strategist"]
        JD --> A5
    end

    subgraph Outputs["Interactive Dashboard"]
        A2 --> O2["LinkedIn View"]
        A3 --> O3["CV Tailor View"]
        A4 --> O4["ATS Scorecard View"]
        A5 --> O5["Cover Letter View"]
    end
```

---

## 🤖 The 5 Specialized Agents

1. **Intake & Health Diagnostic Agent**: Normalizes multi-source data verbatim, computes a Career Vault Health Score (0–100%), and resolves gaps via an interactive **Google XYZ Formula** interview (*"Accomplished [X], as measured by [Y], by doing [Z]"*).
2. **LinkedIn Optimizer Agent**: Compiles a verified 100-skill bank with *"Used in: [Role]"* trust badges, high-ranking search headlines (<220 chars), About narrative, and interactive featured portfolio cards.
3. **Precision CV Tailor Agent**: Extracts the top 30% most relevant achievements from the vault and formats them into a strict 2-page Word document under character length constraints.
4. **ATS Auditor & Scorecard Agent**: Deconstructs target job descriptions, computes algorithmic match scores (%), and flags knockout criteria risks.
5. **Cover Letter Strategist Agent**: Crafts market-grounded, 3-paragraph executive cover letters with verifiable proof points.

---

## ⚡ Instant Recruiter Showcase (0 Tokens, 0ms Delay)

To ensure recruiters and hiring managers can test the system in under 60 seconds without latency or API token consumption:
* **Pre-Computed Case Studies**: Includes instant-load case studies (e.g. *Management Consultant* and *Energy Transition Specialist*) that populate the entire multi-agent dashboard with 0ms delay.
* **Live Custom Mode**: Allows visitors to upload their own resume and job description to run the live Google Gemini agent pipeline.

---

## 📖 Complete Specification

For the full architectural blueprint, agent prompt schemas, Google XYZ interview mechanics, and step-by-step implementation roadmap, refer to:

👉 **[SPECIFICATION.md](./SPECIFICATION.md)**

---

## 🚀 Getting Started (Development)

### Prerequisites
* Node.js 18+ installed
* Google Gemini API Key (from [Google AI Studio](https://aistudio.google.com/))

### Installation
```bash
# Clone the repository
git clone https://github.com/SpiderPig107/Job-Application-Automation.git
cd Job-Application-Automation

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env.local
# Add: GEMINI_API_KEY="your_api_key_here"

# Start the local development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 📄 License

Distributed under the [MIT License](./LICENSE).

import { describe, it, expect } from 'vitest';
import { prepareFactBankPayload } from '../src/utils/factBankPreparer';

const CV_TEXT = `Candidate · candidate@example.com | Available Immediately | Eligible for Netherlands Orientation Year (Zoekjaar) Residence Permit

PROFILE SUMMARY

Systems Science (MSc) graduate and former management consultant with 4+ years of experience developing and implementing initiatives with public and private sector stakeholders. Proven track record in translating complex business challenges and data into actionable decisions for executive leadership. Proficient in Python, R, SQL and VBA, with projects in data science and AI, adept at bridging business stakeholders with technical delivery teams.

SKILLS

Agile Delivery: Requirements Gathering, User Stories Development, Process & Data Mapping, Agile, Stakeholder Management

AI: RAG, LLM Orchestration, LLM Evaluation & Guardrails (Prompt-Injection Detection, Threat Modelling – STRIDE)

Programming & Tools: Python, R, SQL, Excel & VBA, Google ADK, Chroma DB, Langsmith

WORK EXPERIENCE

Ernst & Young (EY)	Dublin, Ireland

Intern, Climate Change and Sustainability Services (CCaSS)	Sep 2025 – Sep 2025

Advised an energy client on renewable energy strategy and market opportunities in wind and solar; aligned decarbonisation and gas phase-out initiatives with EU and Irish regulatory targets and assessed risks to guide strategic decisions.

Benchmarked ESG maturity of 8 competitors through annual report analysis; produced recommendations to align client's sustainability reporting with industry best practices.

PEMANDU Associates	Kuala Lumpur, Malaysia | Kigali, Rwanda

Senior Associate, Management Consultant 	Dec 2022 – Aug 2024

Led cross-functional teams to reform a national retirement savings product (2.7M members, ~$37M AUM); developed the commercial case, financial models, and policy frameworks that secured executive approval of an early withdrawal mechanism, while bridging siloed business and IT teams by introducing Agile practices (user stories, sprint planning).

Conducted root cause analysis on a medical insurance product to resolve operational bottlenecks, designing workflow enhancements prioritised in the organisation’s Agile PI planning cycle.

Developed the commercial case for a FinTech partnership (projected ~USD 369K first-year revenue); built revenue forecasts and pricing strategy, managed C-suite stakeholder engagement, and secured executive approval. 

Structured $186M of greenfield investment theses across logistics and packaging; conducted sector feasibility and financial modelling, developed go-to-market strategy, and engaged industry operators to validate commercial viability and target FDI · [CNBC coverage]

Associate, Management Consultant 	Feb 2022 – Nov 2022

Led scenario modelling of Malaysia's EV adoption to design 30 investment and tax incentive proposals; analysed business-as-usual projections, quantified fuel subsidy rationalisation savings and incentive costs.

Directed the OEM workstream and engaged with local and international manufacturers to identify adoption barriers, validate proposed incentives, and ensure recommendations reflected industry input.

IDEAS (Research Institute)	Kuala Lumpur, Malaysia

Researcher 	Mar 2020 – Dec 2021

Managed donor-funded research projects end-to-end, overseeing budgets, contracts, and deliverables; produced policy reports and engaged with stakeholders including World Bank and UNICEF to inform government budget consultations.	

FEATURED AI & TECHNICAL PROJECTS

Automated Hiring RAG · [Demo] – Built a Python agentic RAG system using Gemini for orchestration, local Llama for compute-intensive processing, Chroma DB for multi-representation indexing, and LangSmith for tracing. 

Expense Approval Agent · [Demo] – Built a Python event-driven AI workflow using Google ADK, Gemini and FastAPI to automate expense routing, with PII redaction, prompt-injection detection and LLM-based evaluation.

Shopping Assistant Agent – Built a Python AI agent using Google ADK, Gemini and FastAPI, applying STRIDE threat modelling, Semgrep security scans and Test-Driven Development (TDD) to secure and evaluate agent workflows.

Soil Moisture Analysis · [Demo] – Built a Python / Streamlit geospatial tool processing Copernicus satellite data to quantify soil moisture and classify site-level risk for planning authorities.

Electricity Price Forecast – Built time series models (SARIMA, TBATS, DHR) in R for hourly Irish electricity prices; with TBATS achieving the lowest 1-year RMSE and DHR incorporating wind and demand drivers.

Data Wrangling – Built an ETL pipeline in R integrating 7 years of energy data, converting 15-minute raw data into a clean, unified hourly dataset of generation, demand, wind and spot prices.

EDUCATION

University College Dublin	Dublin, Ireland

MSc in Transition, Innovation and Sustainability Environments (Erasmus Mundus Joint Masters) 	Sep 2024 – Aug 2026

Master’s in system science, focused on computational modelling through a systems-thinking lens.

Recipient of Erasmus Mundus scholarship, funded by European Commission (from 600+ applicants, <4% acceptance).

Thesis: The Impact of Ireland’s Proposed LDES Procurement Mechanism on Battery Storage Deployment: A System Dynamics Simulation (Vensim) · [Slides]

Modules: Quantitative Methods; Data Mining in R; VBA; Agent-Based Modelling; Digital Methods (Web Scraping & Social Network Analysis); Research Methods (Qualitative)

Global Campus of Human Rights	Venice, Italy

MA in Human Rights and Democratisation	Sep 2017 – Aug 2018

Queen’s University Belfast	Belfast, Northern Ireland

Bachelor of Law (LLB)	Sep 2014 – Jul 2017

ADDITIONAL PROFESSIONAL DEVELOPMENT

Intensive Vibe-Coding Course — Google / Kaggle | 2026

Supervised Learning with scikit-learn — DataCamp | 2026

Google Data Analytics Professional Certificate — Google | 2025

AI Agents Intensive Course — Google / Kaggle | 2025

Data Analysis in Python — Poznań University of Economics and Business | 2025

Time Series Forecasting & ARIMA Models in R — Datacamp | 2025

AWS Cloud Practitioner Essentials — AWS | 2023

Certified Sustainability Reporting Specialist — ICSP | 2023

Additional certifications and professional development available on LinkedIn.	

AWARDS

Winner, Europe Tech Hackathon 2026 | ViennaUP / Sustainista · [LinkedIn]	Built an AI-powered prototype connecting Digital Product Passport battery data with ERP workflows within 48 hours, addressing upcoming EU regulatory requirements.

Winner, EY Student Sustainability Challenge 2025 | EY Ireland · [Pitch Deck] · [Financial Model]	Developed the commercial case and financial model and co-developed the winning pitch for a business producing banana-fibre menstrual pads to address period poverty.
`;

describe('Gamaliel Kan CV Payload Diagnosis', () => {
  it('prepares and checks payload chunks for Gamaliel Kan', () => {
    const payload = prepareFactBankPayload({
      cvText: CV_TEXT,
      modelUsed: 'models/gemini-2.5-flash',
    });

    console.log('Total Chunks:', payload.sourceChunks.length);
    payload.sourceChunks.forEach((c) => {
      console.log(`[${c.id}] ${c.label} (${c.text.length} chars): ${c.text.substring(0, 60)}...`);
    });

    expect(payload.sourceChunks.length).toBeGreaterThan(0);
  });
});

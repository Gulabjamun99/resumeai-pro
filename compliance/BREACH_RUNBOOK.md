# BREACH RESPONSE RUNBOOK — ResuFrame

*Designed to align with DPDP Act, 2023 Sec 8(6) & DPDP Rules, 2025 Rule 7.*

## 1. Detection & Triage
- **Sources:** Vercel function error spikes, GitHub secret-scanning alerts, abnormal `/api/cv/update` traffic, user grievance reports (`{{GRIEVANCE_EMAIL}}`).
- **Decision Owner:** `{{DEVELOPER_NAME}}` / `{{GRIEVANCE_OFFICER_NAME}}`.
- **Containment (Immediate):** Rotate affected API keys in Vercel Env Vars (`GEMINI_API_KEYS`, `GROQ_API_KEYS`, `OPENROUTER_API_KEYS`), restrict CORS/rate limits, preserve Vercel logs.

## 2. User Notification Template (Without Delay — Rule 7(1))
> **Subject:** Important Security & Data Notice — ResuFrame
> **What happened:** [Brief plain-language description, date/time detected]
> **Data involved:** [e.g., Resume text / contact details — note: ResuFrame does not store passwords, Aadhaar, PAN, or card numbers]
> **Potential impact & what we have done:** [Containment steps, key rotation, endpoint hardening]
> **What you can do:** [Clear local data / review resume / watch for phishing]
> **Contact:** `{{GRIEVANCE_OFFICER_NAME}}` — `{{GRIEVANCE_EMAIL}}`

## 3. Data Protection Board Intimation (Rule 7(2))
1. **Without Delay:** Description of nature, extent, timing, and likely impact.
2. **Within 72 Hours:** Detailed report covering facts, root causes, mitigation taken, findings on person responsible, remedial measures, and confirmation of user intimations.

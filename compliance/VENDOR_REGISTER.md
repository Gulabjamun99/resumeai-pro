# VENDOR REGISTER — ResuFrame (Web & Android)

*Designed to align with the DPDP Act, 2023 (Sec 8(1), 8(2), Sec 16) and DPDP Rules, 2025.*

| Vendor | Platforms | Data Received | Purpose | Region | Role | DPA / Terms Status | Minimization Config |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Vercel Inc.** | Web + API | HTTP headers, IP (edge logs), API payloads | Static hosting & Serverless Functions | Global / US / BOM | Processor | Vercel DPA available | No server DB; zero PII logging in `api/*.js` |
| **Google Gemini API** | Web + Android (via `/api/cv/update`) | Resume work/education/skills text (contact email/phone & photo stripped) | AI CV parsing, rewriting, JD tailoring | US / Global | Processor | Google Cloud / Gemini API Terms | Only invoked on explicit user AI action + AI consent |
| **Groq Inc.** | Web + Android (fallback) | Resume work/education/skills text (contact email/phone & photo stripped) | Fallback LLM inference | US | Processor | Groq Terms / DPA | Invoked only if Gemini fails/rate-limits |
| **OpenRouter** | Web + Android (2nd fallback) | Resume work/education/skills text (contact email/phone & photo stripped) | Secondary fallback LLM inference | US / Global | Processor | OpenRouter Privacy Policy | Invoked only if Gemini + Groq fail |
| **Google AdMob** | Android App | Advertising ID (AAID), IP, device info, ad interaction | Banner ads on Home & My Info tabs | Global / US | Separate Fiduciary / Processor | Google Ads Data Processing Terms | Gated behind consent; `nonPersonalizedAds: true` when declined or <18 |

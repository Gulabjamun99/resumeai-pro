# APP PROFILE — ResuFrame Web & Vercel Serverless API (`resume_ai_clean`)

## 1. App Context
- **APP_NAME:** ResuFrame (Web Studio & Serverless API)
- **PLATFORMS:** Web (Vercel), Serverless Backend (Vercel Functions)
- **STACK:** React 19, Vite 8, TailwindCSS, jsPDF, html2canvas, docx, pdfjs-dist, mammoth, Vercel Node.js (`api/`)
- **PURPOSE:** Assistive AI & deterministic resume builder, 230+ ATS/Photo templates, 100-point ATS audit, JD tailoring, and <2MB PDF / Word (.docx) export.
- **TARGET USERS:** Job seekers, fresh graduates, college students, and experienced professionals (India & global; 18+ or mixed student audience).
- **MONETIZATION:** Early-access coupon/pass endpoint (`/api/entitlements/verify`); no payment gateway SDK active yet.
- **LOGIN METHOD:** None (local-first browser session).
- **DOES IT TAKE DATA OF OTHER PEOPLE?:** No (self-service for candidate's own resume; Terms prohibit uploading third-party confidential data without authorization).
- **KNOWN VENDORS/SDKs:** Vercel (Hosting/Serverless), Google Gemini API (`generativelanguage.googleapis.com`), Groq API (`api.groq.com`), OpenRouter API (`openrouter.ai`).
- **LIVE ON PLAY STORE?:** No (Web at `https://resumeai-pro-silk.vercel.app`).

## 2. Data Inventory

| Data Element | Where Collected | Why (Purpose) | Where Stored | Who Can Access | Retention Now | Encrypted? | Shared With Whom | Needed / Optional |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| Candidate Name, Title, Summary | `FresherWizardModal.jsx`, `ManualEditPanel.jsx`, `documentParser.js` | Resume formatting, ATS scoring, PDF/DOCX export | Browser memory / `localStorage` (not persisted in server DB) | User's browser only (sent to AI only on user-triggered AI edit/parse) | Session / until cleared | TLS in transit; browser local storage | Gemini / Groq / OpenRouter (only when AI feature invoked) | Needed (Title/Summary optional) |
| Contact (Email, Phone, Location, LinkedIn, GitHub, Website) | `FresherWizardModal.jsx`, `ManualEditPanel.jsx`, `documentParser.js` | Display on resume & clickable PDF/DOCX links | Browser memory (sent to AI on AI edit/tailor) | User's browser | Session / until cleared | TLS in transit | AI providers (when AI edit/parse invoked) | Optional (except user chooses what to include) |
| Work Experience, Education, Projects, Skills, Custom Sections | Uploaded CV (`documentParser.js`) / `ManualEditPanel.jsx` / `FresherWizardModal.jsx` | Core resume content & ATS matching | Browser memory | User's browser | Session / until cleared | TLS in transit | AI providers (when AI edit/parse/tailor invoked) | Needed for resume |
| Optional Profile Photo (JPEG Data URL, <=280x280) | `ManualEditPanel.jsx`, `InteractiveLiveStudio.jsx`, `FresherWizardModal.jsx`, `photoUtils.js` | Optional portrait on Photo Modern templates | Browser memory (stripped or kept local) | User's browser | Session / until removed | TLS in transit | None (client-side canvas & PDF/DOCX) | Optional |
| Target Job Description (JD) | `InteractiveLiveStudio.jsx` (`tailorCvToJd`) | Match % analysis & keyword alignment | Browser memory | User's browser | Session | TLS in transit | AI providers (when Tailor button clicked) | Optional |
| User-supplied API Key (`RESUMEAI_GEMINI_KEY`) | `Header.jsx`, `geminiService.js:21` | Optional BYOK power-user mode | `window.localStorage` | User's browser | Until cleared | Plain in `localStorage` | Google Gemini API directly | Optional |
| Consent Choices & Ledger (`resuframe_consent_v1`) | Proposed `PrivacyNoticeBanner.jsx` | DPDP Sec 6(10) proof of notice & consent | `window.localStorage` | User's browser | Until erased | Local storage | None | Needed for compliance |

## 3. Permissions & Browser Storage Audit
- No OS permissions; standard browser File Picker (`<input type="file">`) triggered strictly on user click.
- `localStorage` used only for optional BYOK key (`RESUMEAI_GEMINI_KEY`) and compliance consent ledger.

## 4. Vendor / SDK Register

| Vendor | Data Received | Purpose | Processing Region | Role | DPA / Terms | Configurable for Less Data? |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Vercel** | HTTP request metadata, IP (edge logs), API payloads | Hosting & Serverless Functions (`/api/cv/update`, `/api/ats/score`, `/api/entitlements/verify`) | Global / US / BOM edge | Processor | Vercel DPA | Yes (no server DB, zero PII logging in function code) |
| **Google Gemini API** | Resume text / prompt / scanned CV image (only when AI feature invoked) | CV parsing, AI rewriting, JD tailoring | US / Global | Processor | Google Cloud / Gemini API Terms | Yes (skip AI via `Edit` tab + deterministic parser; strip photo before chat) |
| **Groq API** | Resume text / prompt (only on Gemini fallback) | Fallback LLM inference | US | Processor | Groq DPA / Terms | Yes (fallback only) |
| **OpenRouter API** | Resume text / prompt (only on Gemini+Groq fallback) | Secondary fallback LLM inference | US / Global | Processor | OpenRouter Privacy/Terms | Yes (fallback only) |

## 5. Role, Sensitivity & Children Risk
- **Role:** **Data Fiduciary** (Sec 2(i)) — determines purpose & means of processing candidate resume data.
- **Children Risk:** **Medium** — Freshers/college students (including 17-year-old incoming undergraduates) may use the Fresher Wizard or ATS Checker.
- **Sensitivity Rating:** **High** — Resumes contain rich PII (name, phone, email, address, work/education history, optional face photo).

## 6. Applicable Modules (Section 6 Selector)
- **Applicable:** `U1–U15` (Universal Baseline), `M-CHILD` (Mixed audience / 18+ notice + zero behavioural tracking), `M-HR-RESUME`, `M-MEDIA-AI` (AI prompt minimization + opt-in consent + photo TTL), `M-ANALYTICS-CRASH` (none currently installed — keep clean), `M-WEB` (security headers, privacy/terms/deletion/grievance footer & modals), `M-LOCAL-ONLY` (local-first client storage + Erase All Data).
- **Skipped (with reason):** `M-AUTH` (no login/accounts), `M-B2B` (B2C self-service only), `M-PAYMENT` (no payment gateway SDK active yet; coupon endpoint only), `M-FINANCE-PERSONAL` (not a finance app), `M-ASTRO-PROFILE` (not astrology), `M-LOCATION` (no GPS), `M-CONTACTS-MEDIA-PERMS` (no contacts/SMS/call-log/mic), `M-UGC-CHAT` (no user-to-user chat/public profiles), `M-NOTIFY-MARKETING` (no push/marketing sends), `M-ADMIN` (no admin dashboard), `M-SDF-WATCH` (early-stage scale, well below Third Schedule thresholds).

## 7. Current Security Posture
- HTTPS via Vercel; zero private server keys in client bundle (`api/cv/update.js` keeps `GEMINI_API_KEYS`, `GROQ_API_KEYS`, `OPENROUTER_API_KEYS` server-side).
- Prompt injection & 50KB payload guard in `api/cv/update.js:28-38`.
- **Gaps found:** Wildcard `Access-Control-Allow-Origin: *` on `api/*.js`; no `vercel.json` HTTP security headers (CSP, HSTS, `X-Content-Type-Options`, `Referrer-Policy`); no PII-stripping before sending resume contact fields to LLM in `refineCvWithAi` / `tailorCvToJd`; no explicit AI-processing consent gate before calling `/api/cv/update`.

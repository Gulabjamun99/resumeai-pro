# COMPLIANCE REPORT — ResuFrame Portfolio (`resume_ai_clean` Web/API + `resuframe_app` Android)

*Last Updated: 2026-12-06 | Target Live Date: 30 April 2027 | Statutory Commencement: 13 May 2027*
*Note: This engineering implementation is **designed to align with the DPDP Act, 2023 and DPDP Rules, 2025**; it is not legal advice and does not claim "100% DPDP compliance".*

## 1. Executive Summary
- **Apps:** ResuFrame Web & Vercel Serverless API (`resume_ai_clean/`) + ResuFrame Native Android App (`resuframe_app/`)
- **Role:** Data Fiduciary (Sec 2(i)) | **Sensitivity:** High (resumes, contact, optional photo, Android AAID) | **Children Risk:** Medium (students/freshers)
- **Overall Readiness:** **Amber → Green (Engineering Controls Implemented)** — pending developer placeholder fill-in, Play Console verification, and release signing keystore.

## 2. What Changed (Code & Documentation)
- **Web (`resume_ai_clean/`):**
  - `vercel.json`: HTTP security headers (HSTS, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`).
  - `src/utils/privacyConsent.js`: DPDP Sec 6(10) consent ledger, notice versioning (`2026-12-06.v1`), `stripContactPiiForAi` / `restoreContactPiiAfterAi`, JSON data export, local erasure.
  - `src/components/PrivacyNoticeBanner.jsx`: EN + HI first-visit / existing-user consent banner (equal-weight Accept/Decline, no dark patterns).
  - `src/components/SiteInfoModals.jsx` & `src/App.jsx`: EN + HI standalone Privacy Notice, Consent Withdrawal toggle, Download My Data (JSON), Erase All Local Data, Grievance & Nomination (`RF-GRV-...`) ticket generator, Sec 15 user duties, and `?legal=privacy|deletion|grievance|terms` deep-links.
  - `src/services/geminiService.js`: Contact email/phone & photo masked before AI calls.
  - `compliance/`: `APP_PROFILE.md`, `GAP_REPORT.md`, `REMEDIATION_PLAN.md`, `VENDOR_REGISTER.md`, `RETENTION_POLICY.md`, `BREACH_RUNBOOK.md`, `CHANGE_TRIGGERS.md`.
- **Android (`resuframe_app/`):**
  - `android/app/src/main/AndroidManifest.xml`: `allowBackup="false"`, `usesCleartextTraffic="false"`, removed unnecessary `READ_MEDIA_IMAGES` / `READ_EXTERNAL_STORAGE`.
  - `lib/services/privacy_center_service.dart` & `lib/screens/privacy_center_screen.dart`: EN + HI DPDP Notice, granular toggles (`ai_processing`, `personalized_ads`, `under_18_safe_mode`), consent ledger, JSON export, Erase All Data, Grievance & Nominee flow.
  - `lib/widgets/ad_banner_slot.dart` & `lib/main.dart`: AdMob gated behind consent + `nonPersonalizedAds` + `tagForUnderAgeOfConsent` + startup DPDP notice dialog.
  - `lib/services/resuframe_api.dart`: Contact email/phone & photo stripped before `/api/cv/update` calls.
  - `compliance/`: `APP_PROFILE.md`, `GAP_REPORT.md`, `PLAY_DATA_SAFETY_ANSWERS.md`.

## 3. Requirement Matrix
- **U1 (Minimisation):** Done (contact masked for AI; unnecessary Android storage perms removed).
- **U2 (Privacy Notice EN/HI):** Done (`SiteInfoModals.jsx`, `PrivacyNoticeBanner.jsx`, `privacy_center_screen.dart`).
- **U3–U5 (Consent UX, Proof Ledger, Existing-User Notice):** Done (append-only `consent_events`, `noticeVersion` check, equal Accept/Decline).
- **U6 (Rights: Export, Erase, Nominate, Grievance):** Done (JSON export, full local wipe, Grievance/Nominee ticket ID + SLA).
- **U7–U10, U12, U15 (Retention, Security, Breach, Vendors, Public URLs, Change Control):** Done (`vercel.json`, `AndroidManifest.xml`, `compliance/*.md`, `?legal=` deep links).
- **M-CHILD & M-ADS:** Done (Under-18 Safe Mode flag + `nonPersonalizedAds` + `tagForUnderAgeOfConsent`).
- **M-HR-RESUME & M-MEDIA-AI:** Done (photo/DOB optional, AI contact masking).
- **Modules Skipped:** `M-AUTH`, `M-B2B`, `M-PAYMENT`, `M-FINANCE-PERSONAL`, `M-ASTRO-PROFILE`, `M-LOCATION`, `M-CONTACTS-MEDIA-PERMS`, `M-UGC-CHAT`, `M-NOTIFY-MARKETING`, `M-ADMIN`, `M-SDF-WATCH` (not applicable to current local-first B2C architecture).

## 4. Developer Details Configured & Remaining Launch Items
- **Configured in Web, API & Android:**
  - Developer / Entity: `Gharmantra App`
  - Grievance Officer: `Grievance Officer — Gharmantra App`
  - Grievance / Support Email: `enjoylifeauw@gmail.com` (with `mailto:` fallback when `GRIEVANCE_WEBHOOK_URL` is unset)
  - Location / Address: `Ranchi, Jharkhand, India`
- **Still Required Before Play Store Production Launch:**
  - Live Google AdMob App ID & Banner Unit ID (`AndroidManifest.xml`, `app_config.dart`)
  - Release Signing Keystore (`build.gradle.kts` currently uses debug signing for APK testing)
  - Configure optional Vercel env vars (`GRIEVANCE_WEBHOOK_URL`, `RESEND_API_KEY`, `UPSTASH_REDIS_REST_URL`, `FIREBASE_PROJECT_ID`) if automated email/webhook/audit storage is desired

## 5. Needs Human / Lawyer Decision
1. **Children Strategy (`M-CHILD`):** Android startup dialog now includes `EN / हिंदी` toggle + explicit `Under-18 Safe Mode` checkbox (auto-disables personalized ads & cloud AI). Web terms state 18+. Confirm with legal counsel whether to add an explicit age gate on Web too.
2. **Receipt Terminology (`M-PAYMENT`):** Replaced `"Payment Receipt (Bill of Supply)"` with `"Payment Receipt"`; confirm non-GST receipt format with your CA.
3. **Cross-Border AI Transfers (Sec 16):** Confirm no government-restricted country notifications affect US/Global LLM processors (`meity.gov.in` not re-verified in this session).
4. **Rule 8(3) 1-Year Log Retention:** Vercel edge logs and any future backend DB must retain security logs for 1 year per Seventh Schedule if applicable.
5. **Google Play Policy Verification:** Re-verify Play Data Safety form, Account Deletion URL (`https://resumeai-pro-silk.vercel.app/?legal=deletion`), Play Billing SKUs, and AdMob Families/Ads policy in Play Console before publishing.

## 6. Test Evidence
- **See latest verification output in conversation for updated Web build, Playwright E2E, Dart analyze, Flutter tests, and APK build status.**

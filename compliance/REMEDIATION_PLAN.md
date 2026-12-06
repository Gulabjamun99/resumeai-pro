# REMEDIATION PLAN — ResuFrame Portfolio (`resume_ai_clean` + `resuframe_app`)

## Priority P0 (Legal / Security / Children / AdMob & AI Gating)
1. **Web Security Headers (`resume_ai_clean/vercel.json`)**: Add HSTS, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: DENY`, and CSP.
2. **PII Stripping Before LLM Calls (`geminiService.js` + `resuframe_api.dart`)**: Mask/strip `contact.email` and `contact.phone` before sending CV JSON to `/api/cv/update` and restore locally.
3. **Android Manifest Hardening (`AndroidManifest.xml`)**: Set `android:allowBackup="false"`, `android:usesCleartextTraffic="false"`, and remove unnecessary `READ_MEDIA_IMAGES` / `READ_EXTERNAL_STORAGE` permissions (SAF/Photo Picker handles file picking without broad storage declarations).
4. **AdMob & Children Gating (`main.dart`, `ad_banner_slot.dart`)**: Gate AdMob initialization and personalized ad requests behind `PrivacyCenterService` consent; force non-personalized ads (`nonPersonalizedAds: true`) and `tagForUnderAgeOfConsent` when personalized ads are declined or user is under 18.

## Priority P1 (Notice, Consent, Rights, Docs)
5. **Web Privacy & Consent Module (`src/utils/privacyConsent.js`, `src/components/PrivacyNoticeBanner.jsx`)**:
   - First-visit & existing-user notice (`noticeVersion: '2026-12-06.v1'`), EN + HI language switch.
   - Granular optional toggles: `ai_processing` (Cloud AI CV/JD refinement). Core `Edit` tab, 230 Templates, Fresher Wizard, and PDF/DOCX export work even if AI consent is declined.
   - Append-only `consent_events` ledger + one-click **Download My Data (JSON)** + **Erase All Local Data** + **Grievance & Nominee** flows in `SiteInfoModals.jsx` (with `?legal=privacy|deletion|grievance|terms` direct URLs).
6. **Flutter Native Privacy Center (`lib/services/privacy_center_service.dart`, `lib/screens/privacy_center_screen.dart`)**:
   - EN + HI standalone Privacy Notice, granular toggles (`personalized_ads`, `ai_processing`), under-18 mode flag, append-only consent ledger, Export My Data (JSON Share), Erase All Local Data, Grievance ticket & Nominee flow, wired into `AccountScreen` + startup notice check in `MainShell`.
7. **Governance Docs**: `VENDOR_REGISTER.md`, `RETENTION_POLICY.md`, `BREACH_RUNBOOK.md`, `CHANGE_TRIGGERS.md`, `PLAY_DATA_SAFETY_ANSWERS.md`.

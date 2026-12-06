# DATA RETENTION & ERASURE POLICY — ResuFrame

*Designed to align with DPDP Act, 2023 Sec 8(7) & DPDP Rules, 2025 Rule 8.*

| Data Class | Storage Location | Retention Period | Purge / Erasure Mechanism |
| :--- | :--- | :--- | :--- |
| Candidate Resume JSON & Optional Photo | Client device only (`SharedPreferences` on Android; browser memory on Web) | Until user taps **Delete All My Data** / **Clear** or uninstalls app | Immediate one-click wipe (`PrivacyCenterService.eraseAllData()` / Web `eraseAllLocalData()`) |
| Consent Ledger (`consent_events`) | Client device (`SharedPreferences` / `localStorage`) | Retained as proof of consent (Sec 6(10)); user-viewable & exportable | Wiped on full local erasure or expires per legal hold |
| Exported PDF / DOCX Temp Files | Android `getTemporaryDirectory()` | Temporary OS cache only (cleared on OS cache cleanup or **Delete All My Data**) | Deleted during `eraseAllData()` |
| AI Inference Payloads | Transient in Vercel serverless memory (`/api/cv/update`) | **0 days server retention** (no server DB) | Not persisted on ResuFrame servers |
| Server/Security Logs | Vercel edge/function logs | Minimal operational logs only (no raw PII/CV text); 1-year Rule 8(3) hold if applicable | Automatic Vercel log rotation |

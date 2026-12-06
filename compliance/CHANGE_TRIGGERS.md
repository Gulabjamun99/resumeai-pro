# COMPLIANCE CHANGE TRIGGERS & PR CHECKLIST

Before merging any PR or releasing a new Web/Android build, check if ANY of the following changed:
- [ ] New third-party SDK, analytics, crash reporter, ad network, or AI provider added?
- [ ] New Android/iOS permission added to `AndroidManifest.xml` / `Info.plist`?
- [ ] New personal data field collected (e.g. login, phone, email, DOB, location, payment)?
- [ ] Target audience expanded to children/minors or B2B recruiters?
- [ ] Server-side database or cloud sync added?

**If YES to any:** Update `APP_PROFILE.md`, `VENDOR_REGISTER.md`, `RETENTION_POLICY.md`, `PLAY_DATA_SAFETY_ANSWERS.md`, bump `NOTICE_VERSION` in `privacyConsent.js` / `privacy_center_service.dart`, and verify EN+HI notice + consent toggles before release.

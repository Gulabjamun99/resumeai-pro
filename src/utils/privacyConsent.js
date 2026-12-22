/**
 * ResuFrame Privacy & Consent Ledger (Web)
 * Designed to align with India's DPDP Act, 2023 (Sec 5, 6, 11-14) and DPDP Rules, 2025.
 */

export const NOTICE_VERSION = '2026-12-06.v1';

const CONSENT_STATE_KEY = 'resuframe_consent_state_v1';
const CONSENT_EVENTS_KEY = 'resuframe_consent_events_v1';
const NOTICE_SEEN_KEY = 'resuframe_notice_seen_version';
const PSEUDONYM_KEY = 'resuframe_pseudonym_id_v1';

export const VENDOR_DISCLOSURES = [
  { name: 'Vercel Inc.', role: 'Processor', region: 'Global / US / India Edge', data: 'HTTP request metadata & transient API routing' },
  { name: 'Google Gemini API', role: 'Processor', region: 'US / Global', data: 'CV upload parsing (transient doc content) & AI Chat/JD Tailor (email, phone & photo masked)' },
  { name: 'Groq Inc. (Fallback)', role: 'Processor', region: 'US', data: 'Resume work/skills text (fallback only when Gemini fails)' },
  { name: 'OpenRouter (Fallback)', role: 'Processor', region: 'US / Global', data: 'Resume work/skills text (secondary fallback only)' },
  { name: 'Google Play Billing (Android App)', role: 'Separate Fiduciary / Processor', region: 'Global', data: 'In-app pass payment tokens & order status (no card/UPI PIN stored by ResuFrame)' },
  { name: 'Google AdMob (Android App)', role: 'Separate Fiduciary / Processor', region: 'Global / US', data: 'Advertising ID & IP for banner ads (Non-Personalized when declined or Under-18)' },
  { name: 'Resend / Upstash / Firebase (Optional)', role: 'Processor', region: 'Global / US', data: 'Used only if server env vars are enabled for non-PII payment receipts & coupon validation' },
];

export function getOrCreatePseudonymId() {
  if (typeof window === 'undefined' || !window.localStorage) return 'anon-web';
  let id = window.localStorage.getItem(PSEUDONYM_KEY);
  if (!id) {
    id = `rf_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
    window.localStorage.setItem(PSEUDONYM_KEY, id);
  }
  return id;
}

export function getConsentState() {
  if (typeof window === 'undefined' || !window.localStorage) {
    return { ai_processing: false, under_18_safe_mode: false };
  }
  try {
    const raw = window.localStorage.getItem(CONSENT_STATE_KEY);
    if (!raw) return { ai_processing: false, under_18_safe_mode: false };
    return { ai_processing: false, under_18_safe_mode: false, ...JSON.parse(raw) };
  } catch {
    return { ai_processing: false, under_18_safe_mode: false };
  }
}

export function getConsentEvents() {
  if (typeof window === 'undefined' || !window.localStorage) return [];
  try {
    const raw = window.localStorage.getItem(CONSENT_EVENTS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function hasSeenCurrentNotice() {
  if (typeof window === 'undefined' || !window.localStorage) return true;
  return window.localStorage.getItem(NOTICE_SEEN_KEY) === NOTICE_VERSION;
}

export function markNoticeSeen() {
  if (typeof window !== 'undefined' && window.localStorage) {
    window.localStorage.setItem(NOTICE_SEEN_KEY, NOTICE_VERSION);
  }
}

export function recordConsentDecision({ purposeId, action, language = 'en', sourceUi = 'banner' }) {
  if (typeof window === 'undefined' || !window.localStorage) return;
  const state = getConsentState();
  state[purposeId] = action === 'granted';
  if (purposeId === 'ai_processing') {
    state.ai_decision_recorded = true;
  }
  if (purposeId === 'under_18_safe_mode' && action === 'granted') {
    state.ai_processing = false;
    state.ai_decision_recorded = true;
  }
  window.localStorage.setItem(CONSENT_STATE_KEY, JSON.stringify(state));

  const events = getConsentEvents();
  events.push({
    purposeId,
    action, // 'granted' | 'denied' | 'withdrawn'
    timestampUtc: new Date().toISOString(),
    noticeVersion: NOTICE_VERSION,
    language,
    platform: 'web',
    sourceUi,
    pseudonymId: getOrCreatePseudonymId(),
  });
  window.localStorage.setItem(CONSENT_EVENTS_KEY, JSON.stringify(events));
  markNoticeSeen();
}

export function isAiConsentGranted() {
  const s = getConsentState();
  return s.ai_processing === true && s.under_18_safe_mode !== true;
}

export function isAiExplicitlyDenied() {
  const s = getConsentState();
  if (s.under_18_safe_mode === true) return true;
  return s.ai_decision_recorded === true && s.ai_processing !== true;
}

export function stripContactPiiForAi(cv) {
  if (!cv || typeof cv !== 'object') return cv;
  const clone = JSON.parse(JSON.stringify(cv));
  if (clone.header) {
    clone.header.photo = '';
  }
  if (clone.contact) {
    clone.contact.email = clone.contact.email ? '[EMAIL_MASKED]' : '';
    clone.contact.phone = clone.contact.phone ? '[PHONE_MASKED]' : '';
  }
  return clone;
}

export function restoreContactPiiAfterAi(updatedCv, originalCv) {
  if (!updatedCv || typeof updatedCv !== 'object') return updatedCv;
  const out = { ...updatedCv };
  if (originalCv?.header?.photo) {
    out.header = {
      ...(out.header || {}),
      photo: originalCv.header.photo,
      photoShape: originalCv.header.photoShape || 'circle',
      showPhoto: originalCv.header.showPhoto !== false,
    };
  }
  if (originalCv?.contact) {
    out.contact = {
      ...(out.contact || {}),
      email: originalCv.contact.email || out.contact?.email || '',
      phone: originalCv.contact.phone || out.contact?.phone || '',
    };
  }
  return out;
}

export function buildUserDataExport(currentCv = null) {
  return {
    exportedAtUtc: new Date().toISOString(),
    noticeVersion: NOTICE_VERSION,
    pseudonymId: getOrCreatePseudonymId(),
    consentState: getConsentState(),
    consentEvents: getConsentEvents(),
    resumeData: currentCv,
    processors: VENDOR_DISCLOSURES,
    retentionSummary: 'Resume data is stored locally in your browser session; 0 days server persistence.',
  };
}

export function eraseAllLocalData() {
  if (typeof window === 'undefined' || !window.localStorage) return;
  [
    'RESUMEAI_GEMINI_KEY',
    'resuframe_web_draft_v1',
    'resuframe_pass_v1',
    CONSENT_STATE_KEY,
    CONSENT_EVENTS_KEY,
    NOTICE_SEEN_KEY,
    PSEUDONYM_KEY,
  ].forEach((k) => window.localStorage.removeItem(k));
}

import React, { useState } from 'react';
import {
  X, ShieldCheck, FileText, Scale, AlertCircle, Mail, CheckCircle2,
  Send, Download, Trash2, Globe
} from 'lucide-react';
import {
  NOTICE_VERSION,
  VENDOR_DISCLOSURES,
  getConsentState,
  recordConsentDecision,
  buildUserDataExport,
  eraseAllLocalData,
} from '../utils/privacyConsent.js';

const TABS = [
  { id: 'terms', label: 'Terms & Conditions', icon: Scale },
  { id: 'privacy', label: 'Privacy & Rights (DPDP)', icon: ShieldCheck },
  { id: 'deletion', label: 'Data Deletion', icon: Trash2 },
  { id: 'disclaimer', label: 'AI & ATS Disclaimer', icon: AlertCircle },
  { id: 'contact', label: 'Contact & Grievance', icon: Mail }
];

export default function SiteInfoModals({
  isOpen,
  initialTab = 'terms',
  onClose,
  currentCv = null,
  onEraseAllData = null,
}) {
  const [activeTab, setActiveTab] = useState(initialTab);
  const [lang, setLang] = useState('en');
  const [aiConsent, setAiConsent] = useState(() => getConsentState().ai_processing === true);
  const [erasedDone, setErasedDone] = useState(false);
  const [ticketId, setTicketId] = useState('');
  const [ticketDelivered, setTicketDelivered] = useState(false);
  const [lastSubmittedTicketMsg, setLastSubmittedTicketMsg] = useState('');
  const [contactForm, setContactForm] = useState({ name: '', email: '', type: 'Grievance', message: '' });

  React.useEffect(() => {
    if (isOpen && initialTab) setActiveTab(initialTab);
    if (isOpen) setAiConsent(getConsentState().ai_processing === true);
  }, [isOpen, initialTab]);

  if (!isOpen) return null;

  const handleToggleAiConsent = () => {
    const nextVal = !aiConsent;
    recordConsentDecision({
      purposeId: 'ai_processing',
      action: nextVal ? 'granted' : 'withdrawn',
      language: lang,
      sourceUi: 'privacy_settings_modal',
    });
    setAiConsent(nextVal);
  };

  const handleDownloadMyData = () => {
    const payload = buildUserDataExport(currentCv);
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `resuframe_my_data_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleEraseAll = () => {
    eraseAllLocalData();
    setAiConsent(false);
    setErasedDone(true);
    if (onEraseAllData) onEraseAllData();
    setTimeout(() => setErasedDone(false), 4000);
  };

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    if (!contactForm.name.trim() || !contactForm.email.trim() || !contactForm.message.trim()) return;
    const payload = {
      name: contactForm.name.trim(),
      email: contactForm.email.trim(),
      type: contactForm.type || 'Grievance',
      message: contactForm.message.trim(),
      platform: 'web',
    };
    let generated = `RF-GRV-${Date.now().toString(36).toUpperCase()}`;
    let delivered = false;
    try {
      const resp = await fetch('/api/privacy/grievance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (resp.ok) {
        const data = await resp.json().catch(() => null);
        if (data?.ticketId) generated = data.ticketId;
        delivered = data?.delivered === true;
      }
    } catch {
      // Fallback to local ticket ID + mailto link when offline or webhook unset
    }
    setTicketId(generated);
    setTicketDelivered(delivered);
    setLastSubmittedTicketMsg(
      `Ticket: ${generated}\nType: ${payload.type}\nName: ${payload.name}\nEmail: ${payload.email}\n\n${payload.message}`
    );
    setContactForm({ name: '', email: '', type: 'Grievance', message: '' });
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/65 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl border border-slate-200 max-w-3xl w-full p-5 sm:p-7 shadow-2xl relative my-auto max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 shrink-0 gap-2">
          <div>
            <h2 className="text-lg font-black text-slate-900">ResuFrame Trust, Privacy &amp; Grievance Center</h2>
            <p className="text-xs text-slate-500">
              Designed to align with India DPDP Act, 2023 &amp; DPDP Rules, 2025 • Notice {NOTICE_VERSION}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setLang((l) => (l === 'en' ? 'hi' : 'en'))}
              className="px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 flex items-center gap-1 cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>{lang === 'en' ? 'हिंदी' : 'English'}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="text-slate-400 hover:text-slate-600 p-1.5 rounded-xl transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap gap-1.5 py-3 border-b border-slate-100 shrink-0">
          {TABS.map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ${
                  activeTab === t.id
                    ? 'bg-slate-900 text-white shadow-2xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto py-4 pr-1 text-xs text-slate-700 leading-relaxed space-y-3">
          {activeTab === 'terms' && (
            <>
              <h3 className="text-sm font-black text-slate-900">Terms &amp; Conditions of Use</h3>
              <p>
                Operated by <strong>Gharmantra App</strong> (Ranchi, Jharkhand, India). By using ResuFrame, you agree to:
              </p>
              <ul className="list-disc pl-5 space-y-2">
                <li>
                  <strong>User Content Ownership &amp; Duties (DPDP Sec 15):</strong> You retain 100% ownership of your resume content. Under Section 15 of the DPDP Act 2023, you must not impersonate another person, submit false/frivolous grievances, or upload another individual&apos;s personal data or Aadhaar/PAN without authorization.
                </li>
                <li>
                  <strong>Age &amp; Student Safety:</strong> Intended for users 18+. Under-18 users must not enable cloud AI processing or personalized ads (use local Edit mode or enable Under-18 Safe Mode in the Android app).
                </li>
                <li>
                  <strong>No Job Guarantee:</strong> ResuFrame is an assistive formatting and ATS readiness tool; it does not guarantee interviews or employment.
                </li>
                <li>
                  <strong>Governing Law:</strong> Laws of India (IT Act 2000, DPDP Act 2023, Consumer Protection Act 2019).
                </li>
              </ul>
            </>
          )}

          {activeTab === 'privacy' && (
            <>
              <h3 className="text-sm font-black text-slate-900">
                {lang === 'hi'
                  ? 'गोपनीयता नोटिस और अधिकार (DPDP Act 2023)'
                  : 'Standalone Privacy Notice & Your Rights (DPDP Act 2023)'}
              </h3>
              <p>
                {lang === 'hi'
                  ? 'यह नोटिस बताता है कि ResuFrame कौन सा डेटा लेता है, क्यों लेता है, कितने समय रखता है, और आप सहमति कैसे वापस ले सकते हैं।'
                  : 'This notice explains what personal data ResuFrame processes, why, how long it is kept, third-party processors, and how to withdraw consent or exercise your rights.'}
              </p>

              {/* Granular Consent & Withdrawal Control */}
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3">
                <div>
                  <span className="font-bold text-slate-900 block">
                    {lang === 'hi' ? 'वैकल्पिक क्लाउड AI प्रोसेसिंग' : 'Optional Cloud AI Processing'}
                  </span>
                  <span className="text-[11px] text-slate-500">
                    {lang === 'hi'
                      ? 'AI Chat / JD Tailor के लिए। बंद होने पर भी Edit Tab और PDF/Word काम करते हैं।'
                      : 'Used only when you invoke AI Parse/Chat/JD Tailor. Core Edit & PDF/Word work even when OFF.'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleToggleAiConsent}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition shrink-0 ${
                    aiConsent
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-200 text-slate-800 hover:bg-slate-300'
                  }`}
                >
                  {aiConsent ? 'Enabled (Withdraw)' : 'Disabled (Enable)'}
                </button>
              </div>

              {/* Itemised Data Table */}
              <div className="overflow-x-auto border border-slate-200 rounded-xl">
                <table className="w-full text-left text-[11px]">
                  <thead className="bg-slate-100 text-slate-800 font-bold">
                    <tr>
                      <th className="p-2">Personal Data</th>
                      <th className="p-2">Specific Purpose</th>
                      <th className="p-2">Retention</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    <tr>
                      <td className="p-2 font-medium">Name, Title, Summary, Work, Education, Skills</td>
                      <td className="p-2">Format resume, compute ATS score, export PDF/DOCX. CV upload parsing sends document text/pages transiently to AI processors.</td>
                      <td className="p-2">Local browser session only (0 days server resume DB)</td>
                    </tr>
                    <tr>
                      <td className="p-2 font-medium">Email, Phone, Links (Optional)</td>
                      <td className="p-2">Render on your CV; masked locally before AI Chat &amp; JD Tailor calls (may appear inside raw file text during initial CV upload parsing).</td>
                      <td className="p-2">Local browser session only</td>
                    </tr>
                    <tr>
                      <td className="p-2 font-medium">Profile Photo (Optional)</td>
                      <td className="p-2">Optional portrait on Photo templates (never sent to AI)</td>
                      <td className="p-2">Until removed / cleared</td>
                    </tr>
                    <tr>
                      <td className="p-2 font-medium">Consent Ledger</td>
                      <td className="p-2">Proof of notice &amp; consent (Sec 6(10))</td>
                      <td className="p-2">Until local data erasure</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div>
                <h4 className="font-bold text-slate-900 mb-1">Third-Party Processors (Cross-Border Disclosure)</h4>
                <ul className="list-disc pl-5 space-y-1 text-[11px]">
                  {VENDOR_DISCLOSURES.map((v) => (
                    <li key={v.name}>
                      <strong>{v.name}</strong> ({v.role}, {v.region}): {v.data}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleDownloadMyData}
                  className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download My Data (JSON)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('deletion')}
                  className="px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Erase My Data</span>
                </button>
              </div>

              <p className="text-[11px] text-slate-500">
                <strong>Grievance &amp; Board Escalation:</strong> Contact Grievance Officer — Gharmantra App at enjoylifeauw@gmail.com first (resolution SLA: within 30 days, max 90 days). If unresolved, you may complain to the Data Protection Board of India.
              </p>
            </>
          )}

          {activeTab === 'deletion' && (
            <div className="space-y-3">
              <h3 className="text-sm font-black text-slate-900">Data Erasure &amp; Account Deletion</h3>
              <p>
                ResuFrame stores your resume and consent preferences locally in your browser (we do not maintain a user account database). Clicking below immediately erases all locally stored API keys, consent records, and active resume session data.
              </p>
              <button
                type="button"
                onClick={handleEraseAll}
                className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                <span>Erase All Local Data Now</span>
              </button>
              {erasedDone && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 font-semibold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>All local session data, keys, and consent preferences have been erased.</span>
                </div>
              )}
              <p className="text-[11px] text-slate-500">
                Need written confirmation or nomination assistance? Submit a request in the <strong>Contact &amp; Grievance</strong> tab or email enjoylifeauw@gmail.com.
              </p>
            </div>
          )}

          {activeTab === 'disclaimer' && (
            <>
              <h3 className="text-sm font-black text-slate-900">AI &amp; ATS Scoring Disclaimer</h3>
              <ul className="list-disc pl-5 space-y-2">
                <li>
                  <strong>Assistive Score:</strong> Our 100-Point ATS Audit evaluates formatting, structure, metrics, and keyword match. Employer ATS platforms use proprietary filters, so scores are advisory.
                </li>
                <li>
                  <strong>Anti-Hallucination &amp; Verification:</strong> You must verify all AI-assisted outputs before applying.
                </li>
              </ul>
            </>
          )}

          {activeTab === 'contact' && (
            <div className="space-y-4">
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200">
                <h3 className="text-sm font-black text-slate-900 mb-1">Grievance Officer, Nomination &amp; Support</h3>
                <p className="text-xs text-slate-600">
                  <strong>Officer:</strong> Grievance Officer — Gharmantra App | <strong>Email:</strong> enjoylifeauw@gmail.com | <strong>Address:</strong> Ranchi, Jharkhand, India
                </p>
                <p className="text-[11px] text-slate-500 mt-1">
                  Acknowledgement: within 48 hours | Target Resolution SLA: within 30 days (DPDP statutory max: 90 days). Use this form for Grievance, Data Correction, Erasure, or Death/Incapacity Nomination (Sec 14).
                </p>
              </div>

              {ticketId ? (
                <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-emerald-800 space-y-2.5 font-semibold">
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                    <span>
                      {ticketDelivered
                        ? `Request sent! Ticket ID: ${ticketId}. Contact: Grievance Officer — Gharmantra App (enjoylifeauw@gmail.com).`
                        : `Ticket ID generated: ${ticketId}. Please tap below to also send this directly via your email app so our Grievance Officer receives it immediately:`}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <a
                      href={`mailto:enjoylifeauw@gmail.com?subject=${encodeURIComponent(`ResuFrame DPDP Request ${ticketId}`)}&body=${encodeURIComponent(lastSubmittedTicketMsg)}`}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold"
                    >
                      <Mail className="w-3.5 h-3.5" />
                      <span>Send via Email App (enjoylifeauw@gmail.com)</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => setTicketId('')}
                      className="px-3 py-2 rounded-xl bg-white border border-slate-300 text-slate-700 text-xs font-semibold cursor-pointer"
                    >
                      Submit Another
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleContactSubmit} className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input
                      type="text"
                      required
                      value={contactForm.name}
                      onChange={(e) => setContactForm((p) => ({ ...p, name: e.target.value }))}
                      placeholder="Your Full Name"
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none focus:border-blue-500"
                    />
                    <input
                      type="email"
                      required
                      value={contactForm.email}
                      onChange={(e) => setContactForm((p) => ({ ...p, email: e.target.value }))}
                      placeholder="Your Email Address"
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none focus:border-blue-500"
                    />
                    <select
                      value={contactForm.type}
                      onChange={(e) => setContactForm((p) => ({ ...p, type: e.target.value }))}
                      className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none focus:border-blue-500"
                    >
                      <option value="Grievance">Grievance (Sec 13)</option>
                      <option value="Nomination">Nomination (Sec 14)</option>
                      <option value="Erasure">Data Erasure</option>
                      <option value="Correction">Data Correction</option>
                    </select>
                  </div>
                  <textarea
                    rows={3}
                    required
                    value={contactForm.message}
                    onChange={(e) => setContactForm((p) => ({ ...p, message: e.target.value }))}
                    placeholder="Describe your request (Grievance, Nominee details, or Data request)"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none focus:border-blue-500 resize-none"
                  />
                  <button
                    type="submit"
                    className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Submit Request</span>
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

import React, { useState } from 'react';
import { ShieldCheck, Globe } from 'lucide-react';
import {
  NOTICE_VERSION,
  hasSeenCurrentNotice,
  recordConsentDecision,
} from '../utils/privacyConsent.js';

const COPY = {
  en: {
    title: 'Your Privacy & Data Control (DPDP Act 2023)',
    body: 'ResuFrame stores your resume locally in your browser. You can use the Manual Editor, 230 Templates, and PDF/Word Export with zero cloud AI. Enable optional Cloud AI Processing only if you want AI parsing, AI Chat, or JD Tailoring.',
    itemised: 'Data processed on opt-in: Resume work/skills text (contact email/phone & photo are masked locally before AI calls).',
    contact: 'Grievance Officer: {{GRIEVANCE_OFFICER_NAME}} ({{GRIEVANCE_EMAIL}})',
    accept: 'Allow Optional AI Processing',
    decline: 'Continue Without AI (Local Only)',
    policy: 'Read Full Notice & Rights',
  },
  hi: {
    title: 'आपकी गोपनीयता और डेटा नियंत्रण (DPDP Act 2023)',
    body: 'ResuFrame आपका रिज़्यूमे आपके ब्राउज़र में ही सुरक्षित रखता है। आप बिना क्लाउड AI के भी Direct Edit, 230 टेम्प्लेट्स और PDF/Word डाउनलोड उपयोग कर सकते हैं। AI Chat या JD Tailor के लिए ही वैकल्पिक AI अनुमति चुनें।',
    itemised: 'वैकल्पिक AI पर भेजा जाने वाला डेटा: केवल कार्य/स्किल्स टेक्स्ट (आपका ईमेल, फ़ोन और फ़ोटो AI को नहीं भेजा जाता)।',
    contact: 'शिकायत अधिकारी: {{GRIEVANCE_OFFICER_NAME}} ({{GRIEVANCE_EMAIL}})',
    accept: 'वैकल्पिक AI की अनुमति दें',
    decline: 'बिना AI के जारी रखें (केवल लोकल)',
    policy: 'पूरा नोटिस और अधिकार पढ़ें',
  },
};

export default function PrivacyNoticeBanner({ onOpenFullNotice }) {
  const [visible, setVisible] = useState(() => !hasSeenCurrentNotice());
  const [lang, setLang] = useState('en');

  if (!visible) return null;
  const t = COPY[lang];

  const handleChoice = (action) => {
    recordConsentDecision({
      purposeId: 'ai_processing',
      action,
      language: lang,
      sourceUi: 'first_visit_banner',
    });
    setVisible(false);
  };

  return (
    <div className="no-print fixed bottom-3 left-3 right-3 z-40 max-w-3xl mx-auto bg-white border border-slate-300 rounded-2xl shadow-2xl p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-blue-600 shrink-0" />
          <h3 className="text-xs sm:text-sm font-black text-slate-900">{t.title}</h3>
        </div>
        <button
          type="button"
          onClick={() => setLang((l) => (l === 'en' ? 'hi' : 'en'))}
          className="px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-[10.5px] font-bold text-slate-700 flex items-center gap-1 shrink-0 cursor-pointer"
        >
          <Globe className="w-3 h-3" />
          <span>{lang === 'en' ? 'हिंदी' : 'English'}</span>
        </button>
      </div>

      <p className="text-[11.5px] text-slate-700 mt-2 leading-relaxed">{t.body}</p>
      <p className="text-[10.5px] text-slate-500 mt-1">{t.itemised}</p>
      <p className="text-[10.5px] text-slate-500 mt-0.5">
        {t.contact} • Notice {NOTICE_VERSION}
      </p>

      <div className="flex flex-wrap items-center gap-2 mt-3">
        <button
          type="button"
          onClick={() => handleChoice('granted')}
          className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer transition"
        >
          {t.accept}
        </button>
        <button
          type="button"
          onClick={() => handleChoice('denied')}
          className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold cursor-pointer transition"
        >
          {t.decline}
        </button>
        <button
          type="button"
          onClick={onOpenFullNotice}
          className="text-xs font-semibold text-blue-700 hover:underline ml-auto cursor-pointer"
        >
          {t.policy}
        </button>
      </div>
    </div>
  );
}

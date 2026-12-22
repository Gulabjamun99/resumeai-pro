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
    body: 'ResuFrame keeps your resume locally in your browser (no permanent resume database). CV upload parsing sends document text/pages transiently to AI processors (Gemini; fallback Groq/OpenRouter). AI Chat & JD Tailor mask your email, phone, and photo locally.',
    itemised: 'Designed to align with India DPDP Act, 2023 & Rules, 2025. Manual Edit & PDF/Word work even without optional AI.',
    contact: 'Grievance Officer: Grievance Officer — Gharmantra App (enjoylifeauw@gmail.com)',
    accept: 'Allow Optional AI',
    decline: 'Continue Without AI',
    policy: 'Privacy & Data Rights',
  },
  hi: {
    title: 'आपकी गोपनीयता और डेटा नियंत्रण (DPDP Act 2023)',
    body: 'ResuFrame आपका रिज़्यूमे आपके ब्राउज़र में लोकली रखता है (कोई स्थायी रिज़्यूमे डेटाबेस नहीं)। CV अपलोड पार्सिंग के दौरान दस्तावेज़ अस्थायी रूप से AI प्रोसेसर (Gemini; फॉलबैक Groq/OpenRouter) को जाता है। AI Chat व JD Tailor में ईमेल, फ़ोन और फ़ोटो लोकली मास्क किए जाते हैं।',
    itemised: 'DPDP Act, 2023 और Rules, 2025 के अनुरूप डिज़ाइन किया गया। बिना AI के भी Manual Edit और PDF/Word काम करते हैं।',
    contact: 'शिकायत अधिकारी: Grievance Officer — Gharmantra App (enjoylifeauw@gmail.com)',
    accept: 'Allow Optional AI',
    decline: 'Continue Without AI',
    policy: 'गोपनीयता और डेटा अधिकार',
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
          className="flex-1 min-w-[140px] px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer transition text-center"
        >
          {t.accept}
        </button>
        <button
          type="button"
          onClick={() => handleChoice('denied')}
          className="flex-1 min-w-[140px] px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-800 text-xs font-bold cursor-pointer transition text-center"
        >
          {t.decline}
        </button>
        <button
          type="button"
          onClick={() => {
            if (onOpenFullNotice) onOpenFullNotice();
          }}
          className="text-xs font-semibold text-blue-700 hover:underline w-full sm:w-auto sm:ml-auto text-center cursor-pointer pt-1 sm:pt-0"
        >
          {t.policy}
        </button>
      </div>
    </div>
  );
}

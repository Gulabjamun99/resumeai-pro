import React, { useState, useRef, useCallback, useEffect } from 'react';
import Header from './components/Header.jsx';
import InteractiveLiveStudio from './components/InteractiveLiveStudio.jsx';
import FresherWizardModal from './components/FresherWizardModal.jsx';
import ResuFrameStoryStage from './components/ResuFrameStoryStage.jsx';
import SiteInfoModals from './components/SiteInfoModals.jsx';
import PrivacyNoticeBanner from './components/PrivacyNoticeBanner.jsx';
import AdminPanel from './components/AdminPanel.jsx';
import { parseDocumentFile } from './services/documentParser.js';
import { refineCvWithAi } from './services/geminiService.js';
import { createEmptyCv, normalizeCvSchema } from './utils/cvNormalizer.js';
import { isAiExplicitlyDenied, recordConsentDecision } from './utils/privacyConsent.js';
import { 
  Upload, Sparkles, Briefcase, FileText, 
  ArrowRight, ShieldCheck, Zap, AlertCircle, RefreshCw, FileCheck, Wand2,
  CheckCircle2, Layers, TrendingUp, Award, Star
} from 'lucide-react';

const HERO_SHOWCASE_SLIDES = [
  {
    id: 'exec',
    label: 'Executive Classic',
    badge: '96% ATS Match',
    accent: '#be185d',
    layout: 'single',
    name: 'Ananya Verma',
    role: 'Senior Product Manager',
    summary: 'Product leader with 6+ years scaling B2B SaaS platforms, driving 42% activation growth and cross-functional delivery.',
    bullets: ['Scaled enterprise onboarding funnel, lifting retention by 34%', 'Led 14-person engineering & design squad across 3 product lines'],
    skills: ['Product Strategy', 'SQL', 'A/B Testing', 'Roadmapping', 'Figma']
  },
  {
    id: 'twocol',
    label: 'Two-Column Modern',
    badge: '1-Page A4 Fit',
    accent: '#2563eb',
    layout: 'two-col',
    name: 'Rohan Kulkarni',
    role: 'Full-Stack Software Engineer',
    summary: 'Full-stack engineer specializing in React, Node.js, and distributed cloud microservices.',
    bullets: ['Reduced API p95 latency by 48% via Redis caching & query tuning', 'Built real-time analytics dashboard serving 85k+ monthly users'],
    skills: ['React', 'TypeScript', 'Node.js', 'PostgreSQL', 'Docker', 'AWS']
  },
  {
    id: 'fresher',
    label: 'Fresher Impact',
    badge: 'Zero Dummy Data',
    accent: '#059669',
    layout: 'single',
    name: 'Priya Nair',
    role: 'Associate Data Analyst',
    summary: 'Computer Science graduate skilled in Python, SQL, Power BI, and statistical modeling.',
    bullets: ['Automated student placement reporting pipeline, cutting manual work by 70%', 'Built interactive churn prediction dashboard on 50k+ records'],
    skills: ['Python', 'SQL', 'Power BI', 'Pandas', 'Excel', 'Git']
  }
];

// 16 Light Cream & Pastel Gradient Waves (rotates every 30s, alternating Top-Left->Bottom-Right and Bottom-Right->Top-Left)
const AMBIENT_THEMES = [
  { name: 'Blush Cream', light: '#FFFDFB', mid: '#FFF1F5', deep: '#FCE7F3', doodle: '#E11D48' },
  { name: 'Peach Silk', light: '#FFFCF9', mid: '#FFF3EB', deep: '#FFEDD5', doodle: '#EA580C' },
  { name: 'Vanilla Butter', light: '#FEFEF8', mid: '#FEF9E7', deep: '#FEF3C7', doodle: '#CA8A04' },
  { name: 'Mint Mist', light: '#F8FDFA', mid: '#ECFDF5', deep: '#D1FAE5', doodle: '#059669' },
  { name: 'Sky Cloud', light: '#F8FBFF', mid: '#EFF6FF', deep: '#DBEAFE', doodle: '#2563EB' },
  { name: 'Lavender Milk', light: '#FCF9FF', mid: '#F5F3FF', deep: '#EDE9FE', doodle: '#7C3AED' },
  { name: 'Rose Petal', light: '#FFF9FA', mid: '#FFF0F3', deep: '#FFE4E6', doodle: '#BE185D' },
  { name: 'Warm Latte', light: '#FCFBF8', mid: '#F8F3EB', deep: '#F3E8D8', doodle: '#B45309' },
  { name: 'Apricot Glow', light: '#FFFAF7', mid: '#FFEDE3', deep: '#FED7AA', doodle: '#C2410C' },
  { name: 'Sage Meadow', light: '#F7FBF8', mid: '#ECFDF3', deep: '#DCFCE7', doodle: '#15803D' },
  { name: 'Periwinkle Mist', light: '#F8FAFF', mid: '#EEF2FF', deep: '#E0E7FF', doodle: '#4338CA' },
  { name: 'Orchid Cream', light: '#FDF8FF', mid: '#FAE8FF', deep: '#F5D0FE', doodle: '#A21CAF' },
  { name: 'Aqua Pearl', light: '#F6FEFD', mid: '#ECFEFF', deep: '#CFFAFE', doodle: '#0E7490' },
  { name: 'Honey Cream', light: '#FFFDF5', mid: '#FEFCE8', deep: '#FEF08A', doodle: '#A16207' },
  { name: 'Coral Blush', light: '#FFF8F7', mid: '#FFF1F0', deep: '#FECDD3', doodle: '#E11D48' },
  { name: 'Almond Ivory', light: '#FCFBF9', mid: '#F5F2EB', deep: '#EAE2D3', doodle: '#78716C' }
];

function CartoonResumeBackdrop({ accentColor }) {
  return (
    <div className="pointer-events-none select-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {/* Top-Left: Cute Cartoon Resume Card with Checkmark */}
      <svg
        className="hidden md:block absolute -top-4 left-4 w-36 h-36 opacity-[0.18] -rotate-12 transition-colors duration-[2000ms]"
        viewBox="0 0 120 120"
        fill="none"
      >
        <rect x="20" y="14" width="76" height="92" rx="14" fill="#FFFFFF" stroke={accentColor} strokeWidth="3" />
        <circle cx="42" cy="36" r="10" fill={accentColor} fillOpacity="0.25" stroke={accentColor} strokeWidth="2.5" />
        <rect x="58" y="30" width="26" height="5" rx="2.5" fill={accentColor} fillOpacity="0.65" />
        <rect x="58" y="39" width="18" height="4" rx="2" fill={accentColor} fillOpacity="0.35" />
        <rect x="32" y="56" width="52" height="5" rx="2.5" fill={accentColor} fillOpacity="0.3" />
        <rect x="32" y="66" width="44" height="5" rx="2.5" fill={accentColor} fillOpacity="0.25" />
        <rect x="32" y="76" width="48" height="5" rx="2.5" fill={accentColor} fillOpacity="0.25" />
        <circle cx="88" cy="88" r="14" fill="#10B981" />
        <path d="M82 88l4 4 8-8" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      </svg>

      {/* Bottom-Left: Cartoon Graduation Cap & Sparkle */}
      <svg
        className="hidden lg:block absolute bottom-8 left-8 w-28 h-28 opacity-[0.16] rotate-6 transition-colors duration-[2000ms]"
        viewBox="0 0 100 100"
        fill="none"
      >
        <path d="M50 22L14 38l36 16 36-16-36-16z" fill={accentColor} fillOpacity="0.22" stroke={accentColor} strokeWidth="3" strokeLinejoin="round" />
        <path d="M26 44v18c0 6 11 12 24 12s24-6 24-12V44" stroke={accentColor} strokeWidth="3" strokeLinecap="round" />
        <path d="M82 40v22" stroke={accentColor} strokeWidth="3" strokeLinecap="round" />
        <circle cx="82" cy="65" r="4" fill={accentColor} />
      </svg>

      {/* Top-Right: Cartoon Briefcase */}
      <svg
        className="hidden md:block absolute top-6 right-6 w-28 h-28 opacity-[0.16] rotate-12 transition-colors duration-[2000ms]"
        viewBox="0 0 100 100"
        fill="none"
      >
        <rect x="16" y="32" width="68" height="48" rx="12" fill="#FFFFFF" stroke={accentColor} strokeWidth="3" />
        <path d="M36 32v-6a8 8 0 018-8h12a8 8 0 018 8v6" stroke={accentColor} strokeWidth="3" />
        <path d="M16 52h68" stroke={accentColor} strokeWidth="2.5" strokeOpacity="0.4" />
        <rect x="44" y="46" width="12" height="10" rx="3" fill={accentColor} fillOpacity="0.35" stroke={accentColor} strokeWidth="2" />
      </svg>

      {/* Bottom-Right: Cartoon ATS Magnifying Glass */}
      <svg
        className="hidden lg:block absolute bottom-6 right-10 w-28 h-28 opacity-[0.16] -rotate-6 transition-colors duration-[2000ms]"
        viewBox="0 0 100 100"
        fill="none"
      >
        <circle cx="44" cy="44" r="24" fill="#FFFFFF" stroke={accentColor} strokeWidth="3" />
        <path d="M62 62l20 20" stroke={accentColor} strokeWidth="5" strokeLinecap="round" />
        <path d="M35 44l6 6 12-12" stroke="#10B981" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  );
}

const WEB_DRAFT_KEY = 'resuframe_web_draft_v1';

export default function App() {
  // App views: 'landing' | 'studio'
  const [view, setView] = useState('landing');
  const [activePersona, setActivePersona] = useState('upload'); // 'upload' | 'fresh' | 'tailor'
  const [isFresherWizardOpen, setIsFresherWizardOpen] = useState(false);
  
  // CV State & Version History for Undo/Redo
  const [cvData, setCvData] = useState(null);
  const [versionHistory, setVersionHistory] = useState([]);
  const [historyIndex, setHistoryIndex] = useState(-1);

  // Ingestion states
  const [isParsing, setIsParsing] = useState(false);
  const [parsingStep, setParsingStep] = useState('');
  const [parseError, setParseError] = useState(null);
  const [lastUploadedFile, setLastUploadedFile] = useState(null);
  const [pendingAiUploadFile, setPendingAiUploadFile] = useState(null);
  const [needsAiReparse, setNeedsAiReparse] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [tailorJdText, setTailorJdText] = useState('');
  const [heroSlide, setHeroSlide] = useState(0);
  const [themeIdx, setThemeIdx] = useState(0);
  const [externalAtsOpenNonce, setExternalAtsOpenNonce] = useState(0);
  const [modeRequestNonce, setModeRequestNonce] = useState(0);
  const [isAndroidApp] = useState(() => {
    if (typeof window === 'undefined') return false;
    return (
      new URLSearchParams(window.location.search).get('app') === 'android' ||
      Boolean(window.__RESUFRAME_APP__)
    );
  });
  const [siteModalTab, setSiteModalTab] = useState(() => {
    if (typeof window === 'undefined') return null;
    const legalParam = new URLSearchParams(window.location.search).get('legal');
    if (!legalParam) return null;
    const map = { privacy: 'privacy', deletion: 'deletion', grievance: 'contact', contact: 'contact', terms: 'terms' };
    return map[legalParam.toLowerCase()] || 'privacy';
  });
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const fileInputRef = useRef(null);

  // Restore saved Web draft ("Start From Where You Left")
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(WEB_DRAFT_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed && parsed.cvData && typeof parsed.cvData === 'object') {
        const restored = normalizeCvSchema(parsed.cvData);
        setCvData(restored);
        setVersionHistory([restored]);
        setHistoryIndex(0);
        if (parsed.tailorJdText) setTailorJdText(String(parsed.tailorJdText));
        if (parsed.view === 'studio') setView('studio');
      }
    } catch {
      // Ignore corrupted draft
    }
  }, []);

  // Android App deep-link & instant zero-reload navigation bridge
  const cvDataRef = useRef(cvData);
  cvDataRef.current = cvData;

  const handleAppAction = useCallback((rawAction) => {
    const action = String(rawAction || '').toLowerCase();
    if (action === 'fresh') {
      setIsFresherWizardOpen(true);
      if (!cvDataRef.current) setView('landing');
    } else if (action === 'upload') {
      setIsFresherWizardOpen(false);
      setActivePersona('upload');
      setView('landing');
    } else if (action === 'ats') {
      setIsFresherWizardOpen(false);
      setExternalAtsOpenNonce((n) => n + 1);
    } else if (action === 'tailor' || action === 'jd') {
      setIsFresherWizardOpen(false);
      if (!cvDataRef.current) {
        const emptyCv = createEmptyCv();
        setCvData(emptyCv);
        setVersionHistory([
          {
            version: 1,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            note: 'New Resume',
            data: JSON.parse(JSON.stringify(emptyCv))
          }
        ]);
        setHistoryIndex(0);
      }
      setActivePersona('tailor');
      setView('studio');
      setModeRequestNonce((n) => n + 1);
    } else if (action === 'templates') {
      setIsFresherWizardOpen(false);
      if (!cvDataRef.current) {
        const emptyCv = createEmptyCv();
        setCvData(emptyCv);
        setVersionHistory([
          {
            version: 1,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            note: 'New Resume',
            data: JSON.parse(JSON.stringify(emptyCv))
          }
        ]);
        setHistoryIndex(0);
      }
      setActivePersona('templates');
      setView('studio');
      setModeRequestNonce((n) => n + 1);
    } else if (action === 'studio') {
      setIsFresherWizardOpen(false);
      if (!cvDataRef.current) {
        const emptyCv = createEmptyCv();
        setCvData(emptyCv);
        setVersionHistory([
          {
            version: 1,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            note: 'New Resume',
            data: JSON.parse(JSON.stringify(emptyCv))
          }
        ]);
        setHistoryIndex(0);
      }
      setActivePersona('upload');
      setView('studio');
      setModeRequestNonce((n) => n + 1);
    }
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    window.__resuframeNavigateApp = handleAppAction;
    if (isAndroidApp) {
      const initialAction = new URLSearchParams(window.location.search).get('action');
      if (initialAction) {
        setTimeout(() => handleAppAction(initialAction), 80);
      }
    }
    return () => {
      if (window.__resuframeNavigateApp === handleAppAction) {
        delete window.__resuframeNavigateApp;
      }
    };
  }, [handleAppAction, isAndroidApp]);

  // Auto-save Web draft when editing in Studio
  useEffect(() => {
    try {
      if (cvData && view === 'studio') {
        window.localStorage.setItem(
          WEB_DRAFT_KEY,
          JSON.stringify({
            cvData,
            tailorJdText,
            view,
            updatedAt: Date.now(),
          })
        );
      }
    } catch {
      // Ignore storage quota errors (e.g. very large base64 photo)
    }
  }, [cvData, tailorJdText, view]);

  const COUPONS = {
    RESUFREE: { discountPct: 100, label: 'Launch Offer: 100% Free Unlock' },
    FRAME50: { discountPct: 50, label: 'Early-Bird 50% Discount' },
    CAMPUS25: { discountPct: 25, label: 'Student 25% Discount' }
  };

  const handleApplyCoupon = (e) => {
    e.preventDefault();
    const code = couponCode.trim().toUpperCase();
    if (COUPONS[code]) {
      setAppliedCoupon({ code, ...COUPONS[code] });
    } else {
      setAppliedCoupon({ code, discountPct: 0, invalid: true });
    }
  };

  useEffect(() => {
    if (view !== 'landing') return undefined;
    const timer = setInterval(() => {
      setHeroSlide((prev) => (prev + 1) % HERO_SHOWCASE_SLIDES.length);
    }, 3200);
    return () => clearInterval(timer);
  }, [view]);

  // Rotate paired light/deep cream ambient theme every 30 seconds
  useEffect(() => {
    if (view !== 'landing') return undefined;
    const themeTimer = setInterval(() => {
      setThemeIdx((prev) => (prev + 1) % AMBIENT_THEMES.length);
    }, 30000);
    return () => clearInterval(themeTimer);
  }, [view]);

  // Push new CV version into history
  const historyRef = useRef({ history: [], index: -1 });
  historyRef.current = { history: versionHistory, index: historyIndex };

  const handleUpdateCv = useCallback((newCv, note = 'AI Update') => {
    const normalized = normalizeCvSchema(newCv);
    setCvData(normalized);

    setVersionHistory(prev => {
      const upToCurrent = prev.slice(0, historyRef.current.index + 1);
      const newHistory = [
        ...upToCurrent,
        {
          version: upToCurrent.length + 1,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          note,
          data: JSON.parse(JSON.stringify(normalized))
        }
      ];
      return newHistory;
    });
    setHistoryIndex(prev => prev + 1);
  }, []);

  // Undo / Redo with ref synchronization
  const handleUndo = useCallback(() => {
    const { history, index } = historyRef.current;
    if (index > 0) {
      const targetIndex = index - 1;
      const snapshot = history[targetIndex];
      if (snapshot && snapshot.data) {
        setCvData(JSON.parse(JSON.stringify(snapshot.data)));
        setHistoryIndex(targetIndex);
      }
    }
  }, []);

  const handleRedo = useCallback(() => {
    const { history, index } = historyRef.current;
    if (index < history.length - 1) {
      const targetIndex = index + 1;
      const snapshot = history[targetIndex];
      if (snapshot && snapshot.data) {
        setCvData(JSON.parse(JSON.stringify(snapshot.data)));
        setHistoryIndex(targetIndex);
      }
    }
  }, []);

  // Start fresh or switch CV (Zero mock retention)
  const handleStartNewResume = () => {
    try {
      window.localStorage.removeItem(WEB_DRAFT_KEY);
    } catch {
      // Ignore storage access errors
    }
    setCvData(null);
    setVersionHistory([]);
    setHistoryIndex(-1);
    setParseError(null);
    setParsingStep('');
    setLastUploadedFile(null);
    setNeedsAiReparse(false);
    setView('landing');
  };

  // Process Document File (Persona 1 & Persona 3)
  const handleProcessFile = async (file, skipConsentPrompt = false) => {
    if (!file) return;
    if (!skipConsentPrompt && isAiExplicitlyDenied()) {
      setPendingAiUploadFile(file);
      return;
    }
    setLastUploadedFile(file);
    setNeedsAiReparse(isAiExplicitlyDenied());
    setIsParsing(true);
    setParseError(null);
    setParsingStep('Reading document structure...');

    try {
      const parsedCv = await parseDocumentFile(file, (status) => {
        setParsingStep(status);
      });

      const normalized = normalizeCvSchema(parsedCv);
      const originalVersion = {
        version: 1,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        note: `Imported from ${file.name} (Original)`,
        data: JSON.parse(JSON.stringify(normalized))
      };

      // Safe CEO-Level Auto-ATS Polish (preserves v1 Original for 1-tap Undo; skips if user denied AI)
      let finalCv = normalized;
      let history = [originalVersion];
      let startIndex = 0;

      if (!isAiExplicitlyDenied()) {
        setParsingStep('Polishing resume into crisp ATS-optimized English...');
        try {
          const polishPromise = refineCvWithAi(
            'Polish this entire parsed resume into clean, recruiter-ready, ATS-optimized Corporate English. Fix grammar, punctuation, broken line wraps, strengthen action verbs, ensure a crisp executive summary, and preserve 100% of real companies, roles, dates, metrics, skills, education, projects, certifications, languages, and personal details without inventing ANY fake facts.',
            normalized,
            []
          );
          const timeoutPromise = new Promise((_, reject) =>
            setTimeout(() => reject(new Error('Auto-ATS polish timeout')), 10000)
          );
          const polishRes = await Promise.race([polishPromise, timeoutPromise]);
          const polished = polishRes?.updatedCv || polishRes?.cv;
          if (polished && typeof polished === 'object') {
            finalCv = normalizeCvSchema(polished);
            history.push({
              version: 2,
              timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              note: 'Auto ATS-Optimized Polish (Undo for v1)',
              data: JSON.parse(JSON.stringify(finalCv))
            });
            startIndex = 1;
          }
        } catch (polishErr) {
          console.warn('Auto-ATS polish skipped cleanly (keeping v1):', polishErr.message);
        }
      }

      setCvData(finalCv);
      setVersionHistory(history);
      setHistoryIndex(startIndex);
      setView('studio');
    } catch (err) {
      console.error('Document parsing error:', err);
      setParseError(err.message || 'Failed to parse resume document. Please try another file.');
    } finally {
      setIsParsing(false);
      setParsingStep('');
    }
  };

  // Launch Persona 2: Fresh CV Builder with AI
  const handleLaunchFresh = (mode = 'fresh') => {
    const emptyCv = createEmptyCv();
    setCvData(emptyCv);
    setVersionHistory([
      {
        version: 1,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        note: 'Fresh Resume Initialization',
        data: JSON.parse(JSON.stringify(emptyCv))
      }
    ]);
    setHistoryIndex(0);
    setActivePersona(mode);
    setView('studio');
  };

  const handleFresherWizardComplete = (synthesizedCv) => {
    const normalized = normalizeCvSchema(synthesizedCv);
    setCvData(normalized);
    setVersionHistory([
      {
        version: 1,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        note: '1-Page Fresher Resume Generated',
        data: JSON.parse(JSON.stringify(normalized))
      }
    ]);
    setHistoryIndex(0);
    setActivePersona('fresh');
    setView('studio');
  };

  // Drag and Drop handlers
  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleProcessFile(e.dataTransfer.files[0]);
    }
  };

  // Hidden owner Admin Panel route (?admin=1) — zero UI link for regular users
  if (typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('admin') === '1') {
    return <AdminPanel />;
  }

  // If in studio view with active CV
  if (view === 'studio' && cvData) {
    return (
      <div className="h-screen bg-slate-100 flex flex-col font-sans overflow-hidden">
        <Header 
          onNewResume={handleStartNewResume}
          onGoHome={() => setView('landing')}
          canUndo={historyIndex > 0}
          canRedo={historyIndex < versionHistory.length - 1}
          onUndo={handleUndo}
          onRedo={handleRedo}
          currentVersion={historyIndex + 1}
          currentCv={cvData}
          externalAtsOpenNonce={externalAtsOpenNonce}
          isAndroidApp={isAndroidApp}
          onLoadCvToStudio={(parsedCv, label) => {
            handleUpdateCv(parsedCv, `Imported from ATS Checker (${label || 'CV'})`);
            setView('studio');
          }}
        />
        <main className="flex-1 min-h-0 flex flex-col overflow-hidden">
          {needsAiReparse && lastUploadedFile && isAiExplicitlyDenied() && (
            <div className="no-print bg-amber-50 border-b border-amber-200 px-4 py-2 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-950">
              <span>
                <strong>Local Parser Mode:</strong> Cloud AI was paused (Privacy Control), so headings/alignment used basic local parsing.
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    recordConsentDecision({
                      purposeId: 'ai_processing',
                      action: 'granted',
                      sourceUi: 'studio_reparse_banner'
                    });
                    setNeedsAiReparse(false);
                    handleProcessFile(lastUploadedFile);
                  }}
                  className="px-3 py-1 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-bold cursor-pointer"
                >
                  Allow AI &amp; Auto-Align CV
                </button>
                <button
                  type="button"
                  onClick={() => setNeedsAiReparse(false)}
                  className="px-2 py-1 rounded-lg text-amber-800 hover:bg-amber-100 font-semibold cursor-pointer"
                >
                  Dismiss
                </button>
              </div>
            </div>
          )}
          <InteractiveLiveStudio
            resume={cvData}
            onUpdateResume={handleUpdateCv}
            versionHistory={versionHistory}
            currentVersion={historyIndex + 1}
            onRollback={handleUndo}
            initialMode={activePersona}
            initialJdText={activePersona === 'tailor' ? tailorJdText : ''}
            modeRequestNonce={modeRequestNonce}
            onUploadCvFile={handleProcessFile}
            isParsing={isParsing}
            parsingStep={parsingStep}
          />
        </main>
        {pendingAiUploadFile && (
          <div className="no-print fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl border border-slate-200 max-w-sm w-full p-5 shadow-2xl space-y-3">
              <div className="flex items-center gap-2 text-blue-700">
                <ShieldCheck className="w-5 h-5 shrink-0" />
                <h3 className="text-sm font-black text-slate-900">Temporary AI Processing</h3>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Is feature ke liye temporary AI processing allow karein? (Permanent storage nahi hota.)
              </p>
              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    const f = pendingAiUploadFile;
                    setPendingAiUploadFile(null);
                    recordConsentDecision({
                      purposeId: 'ai_processing',
                      action: 'granted',
                      sourceUi: 'upload_jit_prompt'
                    });
                    handleProcessFile(f, true);
                  }}
                  className="flex-1 py-2.5 px-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer"
                >
                  Allow AI &amp; Continue
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const f = pendingAiUploadFile;
                    setPendingAiUploadFile(null);
                    handleProcessFile(f, true);
                  }}
                  className="flex-1 py-2.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-800 text-xs font-bold cursor-pointer"
                >
                  Edit Manually
                </button>
              </div>
            </div>
          </div>
        )}
        <FresherWizardModal
          isOpen={isFresherWizardOpen}
          onClose={() => setIsFresherWizardOpen(false)}
          onComplete={handleFresherWizardComplete}
        />
      </div>
    );
  }

  // Focused, distraction-free Upload / Wizard Entry when running inside the Android App
  if (isAndroidApp && view === 'landing') {
    return (
      <div className="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col">
        <Header
          onNewResume={null}
          isAndroidApp={true}
          externalAtsOpenNonce={externalAtsOpenNonce}
          onLoadCvToStudio={(parsedCv, label) => {
            const normalized = normalizeCvSchema(parsedCv);
            setCvData(normalized);
            setVersionHistory([
              {
                version: 1,
                timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                note: `Imported from ATS Checker (${label || 'CV'})`,
                data: JSON.parse(JSON.stringify(normalized))
              }
            ]);
            setHistoryIndex(0);
            setActivePersona('upload');
            setView('studio');
          }}
        />
        <main className="flex-1 flex flex-col items-center justify-center p-5">
          <div className="w-full max-w-md bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-4">
            <div className="text-center space-y-1">
              <h1 className="text-xl font-black text-slate-900">Upload Your Existing CV</h1>
              <p className="text-xs text-slate-500">
                Supports PDF (text &amp; scanned/image), Word (.docx / .doc), TXT &amp; Resume Photos — Zero data loss
              </p>
            </div>

            <div
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-blue-300 hover:border-blue-500 bg-blue-50/40 rounded-2xl p-6 flex flex-col items-center text-center cursor-pointer transition"
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.docx,.doc,.txt,image/png,image/jpeg"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  e.target.value = '';
                  if (f) handleProcessFile(f);
                }}
              />
              <div className="w-12 h-12 rounded-2xl bg-blue-100 text-blue-600 flex items-center justify-center mb-3">
                {isParsing ? <RefreshCw className="w-6 h-6 animate-spin" /> : <Upload className="w-6 h-6" />}
              </div>
              {isParsing ? (
                <p className="text-xs font-bold text-blue-700">{parsingStep || 'Parsing your CV...'}</p>
              ) : (
                <>
                  <p className="text-sm font-bold text-slate-900">Tap to Select File</p>
                  <p className="text-[11px] text-slate-500 mt-1">PDF, DOCX, DOC, TXT, PNG, JPG</p>
                </>
              )}
            </div>

            {parseError && (
              <div className="flex items-start gap-2 text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-xl p-3">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{parseError}</span>
              </div>
            )}

            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={() => setIsFresherWizardOpen(true)}
                className="py-2.5 px-3 rounded-xl bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-800 text-xs font-bold cursor-pointer"
              >
                Build Fresh CV
              </button>
              <button
                type="button"
                onClick={() => handleAppAction('tailor')}
                className="py-2.5 px-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 text-xs font-bold cursor-pointer"
              >
                Tailor to JD
              </button>
            </div>
          </div>
        </main>
        <FresherWizardModal
          isOpen={isFresherWizardOpen}
          onClose={() => setIsFresherWizardOpen(false)}
          onComplete={handleFresherWizardComplete}
        />
        {pendingAiUploadFile && (
          <div className="no-print fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl border border-slate-200 max-w-sm w-full p-5 shadow-2xl space-y-3">
              <div className="flex items-center gap-2 text-blue-700">
                <ShieldCheck className="w-5 h-5 shrink-0" />
                <h3 className="text-sm font-black text-slate-900">Temporary AI Processing</h3>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Is feature ke liye temporary AI processing allow karein? (Permanent storage nahi hota.)
              </p>
              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    const f = pendingAiUploadFile;
                    setPendingAiUploadFile(null);
                    recordConsentDecision({
                      purposeId: 'ai_processing',
                      action: 'granted',
                      sourceUi: 'upload_jit_prompt'
                    });
                    handleProcessFile(f, true);
                  }}
                  className="flex-1 py-2.5 px-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer"
                >
                  Allow AI &amp; Continue
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const f = pendingAiUploadFile;
                    setPendingAiUploadFile(null);
                    handleProcessFile(f, true);
                  }}
                  className="flex-1 py-2.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-800 text-xs font-bold cursor-pointer"
                >
                  Edit Manually
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  const activeShowcase = HERO_SHOWCASE_SLIDES[heroSlide];
  const activeTheme = AMBIENT_THEMES[themeIdx];
  const nextTheme = AMBIENT_THEMES[(themeIdx + 1) % AMBIENT_THEMES.length];
  // Alternate diagonal direction: even = Top-Left -> Bottom-Right (135deg), odd = Bottom-Right -> Top-Left (315deg)
  const gradientAngle = themeIdx % 2 === 0 ? '135deg' : '315deg';

  // Otherwise, render FlowCV-inspired Seamless Rotating Cream & Cartoon-Doodle Website Landing Page
  return (
    <div className="min-h-screen text-slate-900 font-sans flex flex-col relative isolate">
      {/* Seamless Full-Page Diagonal Gradient Canvas (No mid-page breaks) */}
      <div
        aria-hidden="true"
        className="fixed inset-0 -z-10 pointer-events-none transition-all duration-[2500ms] ease-in-out"
        style={{
          backgroundImage: `linear-gradient(${gradientAngle}, ${activeTheme.light} 0%, ${activeTheme.mid} 48%, ${activeTheme.deep} 100%)`
        }}
      />
      <div
        aria-hidden="true"
        className="fixed inset-0 -z-20 pointer-events-none"
        style={{
          backgroundImage: `linear-gradient(${gradientAngle === '135deg' ? '315deg' : '135deg'}, ${nextTheme.light} 0%, ${nextTheme.mid} 50%, ${nextTheme.deep} 100%)`
        }}
      />
      <Header
        onNewResume={null}
        onLoadCvToStudio={(parsedCv, label) => {
          const normalized = normalizeCvSchema(parsedCv);
          setCvData(normalized);
          setVersionHistory([
            {
              version: 1,
              timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              note: `Imported from ATS Checker (${label || 'CV'})`,
              data: JSON.parse(JSON.stringify(normalized))
            }
          ]);
          setHistoryIndex(0);
          setActivePersona('upload');
          setView('studio');
        }}
      />

      <main className="flex-1 w-full">
        {/* HERO SECTION — Split Website Hero with Cartoon Resume Doodles over Seamless Canvas */}
        <section className="relative overflow-hidden">
          <CartoonResumeBackdrop accentColor={activeTheme.doodle} />
          <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            {/* Left Copy & CTAs */}
            <div className="lg:col-span-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-rose-50 border border-rose-200/80 text-rose-700 text-xs font-bold mb-5 shadow-2xs">
                <Sparkles className="w-3.5 h-3.5 text-rose-600" />
                <span>230+ ATS Templates • Live A4 Preview • PDF &amp; Word</span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-slate-900 leading-[1.1]">
                The Resume Builder That{' '}
                <span className="bg-gradient-to-r from-rose-600 via-pink-600 to-indigo-600 bg-clip-text text-transparent">
                  Gets You Hired Faster
                </span>
              </h1>

              <p className="mt-4 text-slate-600 text-sm sm:text-base leading-relaxed max-w-xl mx-auto lg:mx-0">
                Upload your current resume, build a 1-page CV from scratch, or tailor directly to any Job Description — with instant ATS scoring and crisp A4 export.
              </p>

              <div className="mt-6 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3">
                <a
                  href="#workspace"
                  className="w-full sm:w-auto px-7 py-3.5 rounded-2xl bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-500 hover:to-pink-500 text-white font-bold text-sm shadow-lg shadow-rose-500/25 flex items-center justify-center gap-2 transition"
                >
                  <span>Build Your Resume Now</span>
                  <ArrowRight className="w-4 h-4" />
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setActivePersona('fresh');
                    document.getElementById('workspace')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="w-full sm:w-auto px-6 py-3.5 rounded-2xl bg-white hover:bg-rose-50/60 border border-rose-200 text-slate-800 font-bold text-sm shadow-2xs transition cursor-pointer"
                >
                  Try Fresher Wizard
                </button>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-center lg:justify-start gap-4 text-xs text-slate-600 font-medium">
                <span className="inline-flex items-center gap-1.5">
                  <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-400" />
                  <span>4.9/5 Candidate Rating</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>ATS-Friendly Layouts</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-rose-600" />
                  <span>No Resume Database</span>
                </span>
                <button
                  type="button"
                  onClick={() => setThemeIdx((prev) => (prev + 1) % AMBIENT_THEMES.length)}
                  title="Click to preview next cream theme (auto-rotates every 30s)"
                  className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/80 border border-slate-200/80 text-[11px] font-semibold text-slate-600 hover:bg-white transition cursor-pointer"
                >
                  <span className="w-2.5 h-2.5 rounded-full border border-slate-300" style={{ backgroundColor: activeTheme.deep }} />
                  <span>{activeTheme.name}</span>
                </button>
              </div>
            </div>

            {/* Right ZooZoo-Style 4-Scene Animated Story Stage */}
            <div className="lg:col-span-6">
              <ResuFrameStoryStage />
            </div>
          </div>
        </section>

        {/* INTERACTIVE WORKSPACE SECTION */}
        <section id="workspace" className="max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-14 flex flex-col items-center">
          <div className="text-center mb-6">
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900">Start Building Your Resume</h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-1">
              Choose how you would like to begin — upload an existing CV, build from scratch, or tailor to a Job Description.
            </p>
          </div>

          {/* Persona Selector Tabs */}
          <div className="w-full max-w-2xl bg-rose-50/80 p-1.5 rounded-2xl flex items-center gap-1.5 mb-5 border border-rose-200/70 shadow-2xs">
            <button
              type="button"
              onClick={() => setActivePersona('upload')}
              className={`flex-1 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-semibold transition cursor-pointer flex items-center justify-center gap-1.5 ${
                activePersona === 'upload'
                  ? 'bg-white text-rose-700 shadow-sm border border-rose-200/70'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Upload className="w-4 h-4" />
              <span>1. Upload Existing CV</span>
            </button>
            <button
              type="button"
              onClick={() => setActivePersona('fresh')}
              className={`flex-1 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-semibold transition cursor-pointer flex items-center justify-center gap-1.5 ${
                activePersona === 'fresh'
                  ? 'bg-white text-rose-700 shadow-sm border border-rose-200/70'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Sparkles className="w-4 h-4" />
              <span>2. Build Fresh CV</span>
            </button>
            <button
              type="button"
              onClick={() => setActivePersona('tailor')}
              className={`flex-1 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-semibold transition cursor-pointer flex items-center justify-center gap-1.5 ${
                activePersona === 'tailor'
                  ? 'bg-white text-emerald-700 shadow-sm border border-emerald-200/70'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Briefcase className="w-4 h-4" />
              <span>3. Tailor to JD</span>
            </button>
          </div>

          {/* Persona 1: Upload Existing CV */}
          {activePersona === 'upload' && (
            <div className="w-full max-w-2xl bg-white rounded-3xl border border-rose-200/80 p-6 sm:p-8 shadow-xl shadow-rose-100/50">
              <div
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-2xl p-8 sm:p-11 text-center transition cursor-pointer flex flex-col items-center justify-center ${
                  dragActive
                    ? 'border-rose-500 bg-rose-50/50'
                    : 'border-rose-200 hover:border-rose-400 bg-[#FFFBF8] hover:bg-white'
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.docx,.doc,.txt,image/png,image/jpeg"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    e.target.value = '';
                    if (f) handleProcessFile(f);
                  }}
                />

                <div className="w-14 h-14 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center mb-4 shadow-2xs">
                  {isParsing ? (
                    <RefreshCw className="w-6 h-6 animate-spin text-rose-600" />
                  ) : (
                    <Upload className="w-6 h-6" />
                  )}
                </div>

                {isParsing ? (
                  <div className="space-y-2">
                    <h3 className="font-bold text-slate-800 text-base">Importing Your Resume...</h3>
                    <p className="text-xs text-rose-600 font-medium animate-pulse">{parsingStep}</p>
                    <p className="text-[11px] text-slate-400">Preparing your live editable studio</p>
                  </div>
                ) : (
                  <>
                    <h3 className="font-bold text-slate-900 text-base sm:text-lg">
                      Click to upload or drag &amp; drop your CV
                    </h3>
                    <p className="text-xs text-slate-500 mt-1.5">
                      Supports PDF (digital &amp; scanned), Word (.docx), TXT, PNG &amp; JPG
                    </p>
                    <div className="mt-4 inline-flex items-center gap-1.5 px-3.5 py-1 bg-white border border-rose-200/80 rounded-full text-[11px] font-semibold text-slate-600 shadow-2xs">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Private &amp; Secure • Instant Live Preview</span>
                    </div>
                  </>
                )}
              </div>

              {parseError && (
                <div className="mt-4 p-3.5 bg-rose-50 border border-rose-200 rounded-xl flex items-start gap-2.5 text-rose-700 text-xs">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold">Upload Error: </span>
                    {parseError}
                  </div>
                </div>
              )}
            </div>
          )}

        {/* Persona 2: Build Fresh with AI */}
        {activePersona === 'fresh' && (
          <div className="w-full max-w-2xl bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm text-center">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-indigo-500 to-purple-600 text-white flex items-center justify-center mx-auto mb-4 shadow-sm shadow-indigo-500/20">
              <Sparkles className="w-7 h-7" />
            </div>
            <h3 className="font-bold text-slate-900 text-xl">1-Page ATS Fresher Resume Builder</h3>
            <p className="text-slate-600 text-xs sm:text-sm mt-2 max-w-md mx-auto leading-relaxed">
              Starting fresh with no CV? Zero dummy data — our guided wizard synthesizes your real education, skills, and projects into a clean 1-page ATS resume.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 my-6 text-left">
              <div className="p-3.5 bg-slate-50 border border-slate-200/70 rounded-xl">
                <div className="font-bold text-xs text-slate-800">1. Guided Form Wizard</div>
                <p className="text-[11px] text-slate-500 mt-1">Enter your target role, education, skills, and projects.</p>
              </div>
              <div className="p-3.5 bg-slate-50 border border-slate-200/70 rounded-xl">
                <div className="font-bold text-xs text-slate-800">2. Strict 1-Page Synthesis</div>
                <p className="text-[11px] text-slate-500 mt-1">Quantified STAR bullets generated with strong action verbs.</p>
              </div>
              <div className="p-3.5 bg-slate-50 border border-slate-200/70 rounded-xl">
                <div className="font-bold text-xs text-slate-800">3. Live Studio Refinement</div>
                <p className="text-[11px] text-slate-500 mt-1">Chat in any language to refine content or switch templates.</p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setIsFresherWizardOpen(true)}
                className="w-full sm:w-auto px-7 py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm rounded-xl shadow-md transition cursor-pointer inline-flex items-center justify-center gap-2"
              >
                <Wand2 className="w-4 h-4" />
                <span>Launch 1-Page Fresher Wizard</span>
              </button>

              <button
                type="button"
                onClick={() => handleLaunchFresh('fresh')}
                className="w-full sm:w-auto px-6 py-3.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-sm rounded-xl transition cursor-pointer inline-flex items-center justify-center gap-1.5"
              >
                <span>Blank Canvas & Chat</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Persona 3: Tailor to Job Description */}
        {activePersona === 'tailor' && (
          <div className="w-full max-w-2xl bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm">
            <div className="text-center mb-5">
              <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto mb-3 shadow-2xs">
                <Briefcase className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-slate-900 text-xl">Targeted Job Description Optimizer</h3>
              <p className="text-slate-500 text-xs mt-1">
                Paste your Target Job Description and upload your existing CV — see your current match score and our exact optimization plan before tailoring.
              </p>
            </div>

            <div className="mb-4">
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Step 1: Paste Target Job Description (JD)
              </label>
              <textarea
                rows={4}
                value={tailorJdText}
                onChange={(e) => setTailorJdText(e.target.value)}
                placeholder="Paste the Job Description (JD) here first, then upload your CV below to see your current Match % & optimization plan..."
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder-slate-400 outline-none focus:border-emerald-500 focus:bg-white resize-none"
              />
            </div>

            <div className="mb-2">
              <span className="block text-xs font-bold text-slate-700 mb-1.5">
                Step 2: Upload Your Existing CV
              </span>
              <div
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-emerald-300 hover:border-emerald-500 bg-emerald-50/30 rounded-2xl p-6 text-center transition cursor-pointer flex flex-col items-center justify-center"
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.docx,.doc,.txt,image/png,image/jpeg"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    e.target.value = '';
                    if (f) handleProcessFile(f);
                  }}
                />
                <FileCheck className="w-8 h-8 text-emerald-600 mb-2" />
                <div className="font-bold text-slate-800 text-sm">
                  Upload your existing CV to check Match % &amp; Tailor
                </div>
                <p className="text-[11px] text-slate-500 mt-1">PDF, DOCX, or scanned images</p>
              </div>
            </div>

            {isParsing && (
              <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl text-center text-xs text-blue-700 font-medium animate-pulse mt-3">
                {parsingStep}
              </div>
            )}

            {parseError && (
              <div className="mt-3 p-3 bg-rose-50 border border-rose-200 rounded-xl flex items-start gap-2 text-rose-700 text-xs">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{parseError}</span>
              </div>
            )}
          </div>
        )}
        </section>

        {/* HOW IT WORKS — 3 Simple Steps (Seamless over unified background) */}
        <section className="py-10 sm:py-14">
          <div className="max-w-5xl mx-auto px-4 sm:px-6">
            <div className="text-center max-w-xl mx-auto mb-10">
              <span className="text-[11px] font-bold uppercase tracking-widest text-rose-600">Simple Workflow</span>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mt-1">
                From Blank Page to Interview-Ready in 3 Steps
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white border border-rose-100 rounded-3xl p-6 shadow-sm">
                <div className="w-9 h-9 rounded-xl bg-rose-100 text-rose-700 font-black text-sm flex items-center justify-center mb-4">1</div>
                <h3 className="font-bold text-slate-900 text-base">Import or Start Guided</h3>
                <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                  Upload any PDF, Word, or image resume — or use our 5-step Fresher Wizard to structure your education, skills, and projects cleanly.
                </p>
              </div>

              <div className="bg-white border border-rose-100 rounded-3xl p-6 shadow-sm">
                <div className="w-9 h-9 rounded-xl bg-pink-100 text-pink-700 font-black text-sm flex items-center justify-center mb-4">2</div>
                <h3 className="font-bold text-slate-900 text-base">Style &amp; Tailor with AI</h3>
                <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                  Switch across 230+ modern templates, customize colors &amp; fonts, check your 100-point ATS score, and align with any Job Description.
                </p>
              </div>

              <div className="bg-white border border-rose-100 rounded-3xl p-6 shadow-sm">
                <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 font-black text-sm flex items-center justify-center mb-4">3</div>
                <h3 className="font-bold text-slate-900 text-base">Preview A4 &amp; Download</h3>
                <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                  Inspect exact A4 page breaks, fine-tune font size or spacing by 1%, and export crisp PDF or Word (.docx) files instantly.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* OUR PRODUCTS SECTION — Real Interactive ResuFrame Suite */}
        <section id="products" className="max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
          <div className="text-center max-w-2xl mx-auto mb-8">
            <span className="text-[11px] font-bold uppercase tracking-widest text-indigo-600">ResuFrame Products</span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mt-1">
              Complete Resume &amp; ATS Toolkit — Free Early Access
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-1.5">
              Every tool inside ResuFrame is built for real job seekers — click any product below to launch it immediately.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="p-5 bg-white/95 border border-indigo-100 rounded-2xl shadow-2xs flex flex-col justify-between">
              <div>
                <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-3">
                  <Upload className="w-4 h-4" />
                </div>
                <h4 className="font-bold text-sm text-slate-900">1. Existing CV Enhancer Studio</h4>
                <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
                  Upload PDF, Word, or scanned CVs. Switch across 230+ ATS templates, 19 fonts, custom colors, and With/Without Box project layouts.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setActivePersona('upload');
                  document.getElementById('workspace')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="mt-4 text-xs font-bold text-blue-600 hover:text-blue-700 inline-flex items-center gap-1 cursor-pointer"
              >
                <span>Open CV Uploader</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="p-5 bg-white/95 border border-indigo-100 rounded-2xl shadow-2xs flex flex-col justify-between">
              <div>
                <div className="w-9 h-9 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center mb-3">
                  <Wand2 className="w-4 h-4" />
                </div>
                <h4 className="font-bold text-sm text-slate-900">2. 5-Step Fresher Resume Builder</h4>
                <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
                  Guided wizard for freshers: Contact &amp; Portfolio, UG/PG/Diploma + 12th/10th, Skills, Projects with Results, Internships &amp; Achievements.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsFresherWizardOpen(true)}
                className="mt-4 text-xs font-bold text-purple-600 hover:text-purple-700 inline-flex items-center gap-1 cursor-pointer"
              >
                <span>Launch Fresher Wizard</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="p-5 bg-white/95 border border-indigo-100 rounded-2xl shadow-2xs flex flex-col justify-between">
              <div>
                <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-3">
                  <Briefcase className="w-4 h-4" />
                </div>
                <h4 className="font-bold text-sm text-slate-900">3. Target JD Match Optimizer</h4>
                <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
                  Paste any Job Description and upload your CV to see your current Match %, optimization plan, and missing keywords before tailoring.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setActivePersona('tailor');
                  document.getElementById('workspace')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="mt-4 text-xs font-bold text-emerald-600 hover:text-emerald-700 inline-flex items-center gap-1 cursor-pointer"
              >
                <span>Start JD Tailoring</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="p-5 bg-white/95 border border-indigo-100 rounded-2xl shadow-2xs flex flex-col justify-between">
              <div>
                <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center mb-3">
                  <Award className="w-4 h-4" />
                </div>
                <h4 className="font-bold text-sm text-slate-900">4. 100-Point ATS Score &amp; Audit</h4>
                <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
                  Deep audit checking parseability, word/page fit, dates, skills-in-bullets proof, weak phrases, quantified metrics, and JD alignment.
                </p>
              </div>
              <button
                type="button"
                onClick={() => document.querySelector('header button:has(svg)')?.parentElement?.querySelector('button')?.click()}
                className="mt-4 text-xs font-bold text-amber-600 hover:text-amber-700 inline-flex items-center gap-1 cursor-pointer"
              >
                <span>Use Header ATS Checker ↑</span>
              </button>
            </div>

            <div className="p-5 bg-white/95 border border-indigo-100 rounded-2xl shadow-2xs flex flex-col justify-between">
              <div>
                <div className="w-9 h-9 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center mb-3">
                  <FileText className="w-4 h-4" />
                </div>
                <h4 className="font-bold text-sm text-slate-900">5. Exact A4 Preview, PDF &amp; Word</h4>
                <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
                  Inspect exact A4 pages before downloading, adjust font size (1% steps) &amp; line spacing, and export selectable PDF or Word (.docx).
                </p>
              </div>
              <a
                href="#workspace"
                className="mt-4 text-xs font-bold text-rose-600 hover:text-rose-700 inline-flex items-center gap-1"
              >
                <span>Build &amp; Export</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>

            <div className="p-5 bg-white/95 border border-indigo-100 rounded-2xl shadow-2xs flex flex-col justify-between">
              <div>
                <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-3">
                  <Sparkles className="w-4 h-4" />
                </div>
                <h4 className="font-bold text-sm text-slate-900">6. Multilingual AI Chat Editor</h4>
                <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
                  Type instructions in English, Hinglish, or Hindi — AI updates your live canvas in polished Corporate English with instant Undo/Redo.
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleLaunchFresh('fresh')}
                className="mt-4 text-xs font-bold text-indigo-600 hover:text-indigo-700 inline-flex items-center gap-1 cursor-pointer"
              >
                <span>Try Blank Canvas &amp; Chat</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-indigo-200/40 bg-white/75 backdrop-blur-xs py-7 px-4 text-xs text-slate-600">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-center sm:text-left">
            <span className="font-black text-slate-900">ResuFrame</span> • Build Your Career. Frame Your Future.
            <p className="text-[11px] text-slate-500 mt-0.5">
              Zero fake data • No job guarantee claims • Designed to align with DPDP Act 2023 &amp; DPDP Rules 2025
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-4 font-semibold text-slate-700">
            <button type="button" onClick={() => setSiteModalTab('terms')} className="hover:text-indigo-700 cursor-pointer">
              Terms &amp; Conditions
            </button>
            <button type="button" onClick={() => setSiteModalTab('privacy')} className="hover:text-indigo-700 cursor-pointer">
              Privacy Policy
            </button>
            <button type="button" onClick={() => setSiteModalTab('refund')} className="hover:text-indigo-700 cursor-pointer">
              Refund Policy
            </button>
            <button type="button" onClick={() => setSiteModalTab('disclaimer')} className="hover:text-indigo-700 cursor-pointer">
              ATS Disclaimer
            </button>
            <button type="button" onClick={() => setSiteModalTab('contact')} className="hover:text-indigo-700 cursor-pointer">
              Contact &amp; Grievance
            </button>
          </div>
        </div>
      </footer>

      <SiteInfoModals
        isOpen={Boolean(siteModalTab)}
        initialTab={siteModalTab || 'terms'}
        onClose={() => setSiteModalTab(null)}
        currentCv={cvData}
        onEraseAllData={() => handleStartNewResume()}
      />

      <PrivacyNoticeBanner onOpenFullNotice={() => setSiteModalTab('privacy')} />

      {pendingAiUploadFile && (
        <div className="no-print fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-sm w-full p-5 shadow-2xl space-y-3">
            <div className="flex items-center gap-2 text-blue-700">
              <ShieldCheck className="w-5 h-5 shrink-0" />
              <h3 className="text-sm font-black text-slate-900">Temporary AI Processing</h3>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Is feature ke liye temporary AI processing allow karein? (Permanent storage nahi hota.)
            </p>
            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  const f = pendingAiUploadFile;
                  setPendingAiUploadFile(null);
                  recordConsentDecision({
                    purposeId: 'ai_processing',
                    action: 'granted',
                    sourceUi: 'upload_jit_prompt'
                  });
                  handleProcessFile(f, true);
                }}
                className="flex-1 py-2.5 px-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer"
              >
                Allow AI &amp; Continue
              </button>
              <button
                type="button"
                onClick={() => {
                  const f = pendingAiUploadFile;
                  setPendingAiUploadFile(null);
                  handleProcessFile(f, true);
                }}
                className="flex-1 py-2.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-800 text-xs font-bold cursor-pointer"
              >
                Edit Manually
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Fresher 1-Page Guided Wizard Modal */}
      <FresherWizardModal
        isOpen={isFresherWizardOpen}
        onClose={() => setIsFresherWizardOpen(false)}
        onComplete={handleFresherWizardComplete}
      />
    </div>
  );
}

import React, { useState, useEffect } from 'react';
import { Sparkles, PlusCircle, RotateCcw, RotateCw, Key, Check, X, TrendingUp } from 'lucide-react';
import { getUserGeminiKey, saveUserGeminiKey, hasActiveGeminiKey } from '../services/geminiService.js';
import AtsScoreModal from './AtsScoreModal.jsx';
import SiteInfoModals from './SiteInfoModals.jsx';

export default function Header({
  onNewResume,
  onGoHome = null,
  canUndo = false,
  canRedo = false,
  onUndo,
  onRedo,
  currentVersion = 1,
  currentCv = null,
  onLoadCvToStudio = null,
  externalAtsOpenNonce = 0,
  isAndroidApp = false
}) {
  const [showKeyModal, setShowKeyModal] = useState(false);
  const [showAtsModal, setShowAtsModal] = useState(false);
  const [siteModalTab, setSiteModalTab] = useState(null);
  const [inputKey, setInputKey] = useState('');
  const [isKeySaved, setIsKeySaved] = useState(false);
  const [hasKey, setHasKey] = useState(false);

  useEffect(() => {
    const current = getUserGeminiKey();
    setInputKey(current);
    setHasKey(hasActiveGeminiKey());
  }, []);

  useEffect(() => {
    if (externalAtsOpenNonce > 0) {
      setShowAtsModal(true);
    }
  }, [externalAtsOpenNonce]);

  const handleSaveKey = (e) => {
    e.preventDefault();
    saveUserGeminiKey(inputKey);
    setHasKey(hasActiveGeminiKey());
    setIsKeySaved(true);
    setTimeout(() => {
      setIsKeySaved(false);
      setShowKeyModal(false);
    }, 1000);
  };

  const handleClearKey = () => {
    saveUserGeminiKey('');
    setInputKey('');
    setHasKey(hasActiveGeminiKey());
  };

  const navigateToSection = (sectionId) => {
    if (isAndroidApp && sectionId === 'top' && window.ResuFrameNav?.postMessage) {
      window.ResuFrameNav.postMessage('home');
      return;
    }
    if (onGoHome) {
      onGoHome();
      setTimeout(() => {
        if (sectionId === 'top') window.scrollTo({ top: 0, behavior: 'smooth' });
        else document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      if (sectionId === 'top') window.scrollTo({ top: 0, behavior: 'smooth' });
      else document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <>
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200/80 px-4 sm:px-8 py-3 flex items-center justify-between gap-3 shadow-2xs">
        {/* Brand: Clickable ResuFrame Logo -> Always goes Home */}
        <button
          type="button"
          onClick={() => navigateToSection('top')}
          title="Go to ResuFrame Home"
          className="flex items-center gap-2 cursor-pointer focus:outline-none shrink-0"
        >
          <img
            src="/resuframe-logo.jpg"
            alt="ResuFrame — Build Your Career. Frame Your Future."
            className="h-9 sm:h-11 w-auto object-contain rounded-lg"
          />
        </button>

        {/* Clean Website Navigation (Hidden inside Studio or Android App for distraction-free editing) */}
        {!onNewResume && !isAndroidApp && (
          <nav className="hidden lg:flex items-center gap-1 text-xs font-semibold text-slate-600">
          <button
            type="button"
            onClick={() => navigateToSection('top')}
            className="px-3 py-1.5 rounded-lg hover:bg-slate-100 hover:text-slate-900 transition cursor-pointer"
          >
            Home
          </button>
          <button
            type="button"
            onClick={() => navigateToSection('products')}
            className="px-3 py-1.5 rounded-lg hover:bg-slate-100 hover:text-slate-900 transition cursor-pointer"
          >
            Products
          </button>
          <button
            type="button"
            onClick={() => setSiteModalTab('contact')}
            className="px-3 py-1.5 rounded-lg hover:bg-slate-100 hover:text-slate-900 transition cursor-pointer"
          >
            Contact
          </button>
          <button
            type="button"
            onClick={() => setSiteModalTab('terms')}
            className="px-3 py-1.5 rounded-lg hover:bg-slate-100 hover:text-slate-900 transition cursor-pointer"
          >
            Terms &amp; Privacy
          </button>
        </nav>
        )}

        {/* Actions */}
        <div className="flex items-center gap-2">
          {/* Blinking ATS Score Checker CTA */}
          <button
            type="button"
            onClick={() => setShowAtsModal(true)}
            className="relative inline-flex items-center gap-1.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-bold px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-xl shadow-sm shadow-emerald-500/25 transition cursor-pointer whitespace-nowrap shrink-0"
            title="Upload your CV to check instant ATS Score"
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-300 opacity-90"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-300"></span>
            </span>
            <TrendingUp className="w-3.5 h-3.5" />
            <span className="animate-pulse"><span className="hidden sm:inline">Check Your CV </span>ATS Score</span>
          </button>

          {onUndo && (
            <button
              type="button"
              onClick={onUndo}
              disabled={!canUndo}
              title="Undo (Ctrl+Z)"
              className={`p-2 rounded-lg border text-xs font-medium transition cursor-pointer flex items-center gap-1 ${
                canUndo 
                  ? 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200 shadow-2xs' 
                  : 'opacity-40 cursor-not-allowed bg-slate-50 text-slate-400 border-slate-200'
              }`}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Undo</span>
            </button>
          )}

          {onRedo && (
            <button
              type="button"
              onClick={onRedo}
              disabled={!canRedo}
              title="Redo (Ctrl+Y)"
              className={`p-2 rounded-lg border text-xs font-medium transition cursor-pointer flex items-center gap-1 ${
                canRedo 
                  ? 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200 shadow-2xs' 
                  : 'opacity-40 cursor-not-allowed bg-slate-50 text-slate-400 border-slate-200'
              }`}
            >
              <RotateCw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Redo</span>
            </button>
          )}

          {onNewResume && (
            <button
              type="button"
              onClick={onNewResume}
              className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold px-3.5 py-2 rounded-lg shadow-sm flex items-center gap-1.5 transition cursor-pointer"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>New Resume</span>
            </button>
          )}
        </div>
      </header>

      {/* AI Key Configuration Modal */}
      {showKeyModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-md w-full p-6 shadow-xl relative animate-in fade-in zoom-in-95 duration-150">
            <button
              type="button"
              onClick={() => setShowKeyModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 p-1 rounded-lg"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                <Key className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-base">ResuFrame AI Settings</h3>
                <p className="text-xs text-slate-500">Configure your ResuFrame AI Engine Key</p>
              </div>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed mb-4">
              Enter your ResuFrame AI Engine Key for high-speed parsing, multi-modal vision, and live interactive career coaching. The key is saved safely in your browser.
            </p>

            <form onSubmit={handleSaveKey} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  ResuFrame AI Key
                </label>
                <input
                  type="password"
                  value={inputKey}
                  onChange={(e) => setInputKey(e.target.value)}
                  placeholder="Paste your AI engine key here"
                  className="w-full text-xs font-mono px-3 py-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
                />
              </div>

              <div className="flex items-center justify-between pt-1">
                {inputKey ? (
                  <button
                    type="button"
                    onClick={handleClearKey}
                    className="text-xs text-rose-600 hover:underline cursor-pointer"
                  >
                    Clear Key
                  </button>
                ) : <span />}

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowKeyModal(false)}
                    className="px-3 py-2 rounded-xl text-xs font-medium text-slate-600 hover:bg-slate-100 transition cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold shadow-sm transition cursor-pointer flex items-center gap-1.5"
                  >
                    {isKeySaved ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-white" />
                        <span>Saved!</span>
                      </>
                    ) : (
                      <span>Save & Activate</span>
                    )}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      <AtsScoreModal
        isOpen={showAtsModal}
        onClose={() => setShowAtsModal(false)}
        currentCv={currentCv}
        onLoadCvToStudio={onLoadCvToStudio}
      />

      <SiteInfoModals
        isOpen={Boolean(siteModalTab)}
        initialTab={siteModalTab || 'terms'}
        onClose={() => setSiteModalTab(null)}
      />
    </>
  );
}

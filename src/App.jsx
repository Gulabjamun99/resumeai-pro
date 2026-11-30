import React, { useState, useRef, useCallback } from 'react';
import Header from './components/Header.jsx';
import InteractiveLiveStudio from './components/InteractiveLiveStudio.jsx';
import FresherWizardModal from './components/FresherWizardModal.jsx';
import { parseDocumentFile } from './services/documentParser.js';
import { createEmptyCv, normalizeCvSchema } from './utils/cvNormalizer.js';
import { 
  Upload, Sparkles, Briefcase, FileText, 
  ArrowRight, ShieldCheck, Zap, AlertCircle, RefreshCw, FileCheck, Wand2
} from 'lucide-react';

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
  const [dragActive, setDragActive] = useState(false);
  const [tailorJdText, setTailorJdText] = useState('');
  const fileInputRef = useRef(null);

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
    setCvData(null);
    setVersionHistory([]);
    setHistoryIndex(-1);
    setParseError(null);
    setParsingStep('');
    setView('landing');
  };

  // Process Document File (Persona 1 & Persona 3)
  const handleProcessFile = async (file) => {
    if (!file) return;
    setIsParsing(true);
    setParseError(null);
    setParsingStep('Reading document structure...');

    try {
      const parsedCv = await parseDocumentFile(file, (status) => {
        setParsingStep(status);
      });

      const normalized = normalizeCvSchema(parsedCv);
      setCvData(normalized);
      setVersionHistory([
        {
          version: 1,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          note: `Imported from ${file.name}`,
          data: JSON.parse(JSON.stringify(normalized))
        }
      ]);
      setHistoryIndex(0);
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

  // If in studio view with active CV
  if (view === 'studio' && cvData) {
    return (
      <div className="min-h-screen bg-slate-100 flex flex-col font-sans">
        <Header 
          onNewResume={handleStartNewResume}
          canUndo={historyIndex > 0}
          canRedo={historyIndex < versionHistory.length - 1}
          onUndo={handleUndo}
          onRedo={handleRedo}
          currentVersion={historyIndex + 1}
          currentCv={cvData}
          onLoadCvToStudio={(parsedCv, label) => {
            handleUpdateCv(parsedCv, `Imported from ATS Checker (${label || 'CV'})`);
            setView('studio');
          }}
        />
        <main className="flex-1 flex flex-col overflow-hidden">
          <InteractiveLiveStudio
            resume={cvData}
            onUpdateResume={handleUpdateCv}
            versionHistory={versionHistory}
            currentVersion={historyIndex + 1}
            onRollback={handleUndo}
            initialMode={activePersona}
            initialJdText={activePersona === 'tailor' ? tailorJdText : ''}
          />
        </main>
      </div>
    );
  }

  // Otherwise, render World-Class SaaS Landing Screen
  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-50/60 via-white to-slate-50 text-slate-900 font-sans flex flex-col">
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

      <main className="flex-1 max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12 w-full flex flex-col items-center justify-center">
        {/* Executive Hero */}
        <div className="text-center max-w-2xl mb-7 sm:mb-9">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-blue-50/90 border border-blue-200/80 text-blue-700 text-xs font-semibold mb-4 shadow-2xs">
            <Sparkles className="w-3.5 h-3.5 text-blue-600" />
            <span>75+ ATS Templates • Live A4 Preview • PDF &amp; Word Export</span>
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-slate-900 leading-[1.12]">
            Build a <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">Recruiter-Ready Resume</span> in Minutes
          </h1>
          <p className="mt-3.5 text-slate-600 text-sm sm:text-base leading-relaxed">
            Import your current resume, start fresh with our guided builder, or tailor directly to a job description — all in one live workspace.
          </p>
        </div>

        {/* Persona Selector Tabs */}
        <div className="w-full max-w-2xl bg-slate-100/90 p-1.5 rounded-2xl flex items-center gap-1.5 mb-5 border border-slate-200/80 shadow-2xs">
          <button
            type="button"
            onClick={() => setActivePersona('upload')}
            className={`flex-1 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-semibold transition cursor-pointer flex items-center justify-center gap-1.5 ${
              activePersona === 'upload'
                ? 'bg-white text-blue-700 shadow-sm border border-slate-200/70'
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
                ? 'bg-white text-blue-700 shadow-sm border border-slate-200/70'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span>2. Build Fresh with AI</span>
          </button>
          <button
            type="button"
            onClick={() => setActivePersona('tailor')}
            className={`flex-1 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-semibold transition cursor-pointer flex items-center justify-center gap-1.5 ${
              activePersona === 'tailor'
                ? 'bg-white text-emerald-700 shadow-sm border border-slate-200/70'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Briefcase className="w-4 h-4" />
            <span>3. Tailor to JD</span>
          </button>
        </div>

        {/* Persona 1: Upload Existing CV */}
        {activePersona === 'upload' && (
          <div className="w-full max-w-2xl bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-xl shadow-slate-200/50">
            <div
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-2xl p-8 sm:p-11 text-center transition cursor-pointer flex flex-col items-center justify-center ${
                dragActive
                  ? 'border-blue-500 bg-blue-50/50'
                  : 'border-slate-300 hover:border-blue-400 bg-slate-50/60 hover:bg-white'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.docx,.doc,.txt,image/png,image/jpeg"
                className="hidden"
                onChange={(e) => {
                  if (e.target.files?.[0]) handleProcessFile(e.target.files[0]);
                }}
              />

              <div className="w-14 h-14 rounded-2xl bg-blue-100 text-blue-600 flex items-center justify-center mb-4 shadow-2xs">
                {isParsing ? (
                  <RefreshCw className="w-6 h-6 animate-spin text-blue-600" />
                ) : (
                  <Upload className="w-6 h-6" />
                )}
              </div>

              {isParsing ? (
                <div className="space-y-2">
                  <h3 className="font-bold text-slate-800 text-base">Importing Your Resume...</h3>
                  <p className="text-xs text-blue-600 font-medium animate-pulse">{parsingStep}</p>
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
                  <div className="mt-4 inline-flex items-center gap-1.5 px-3.5 py-1 bg-white border border-slate-200 rounded-full text-[11px] font-semibold text-slate-600 shadow-2xs">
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
                    if (e.target.files?.[0]) handleProcessFile(e.target.files[0]);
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

        {/* Product Value Highlights */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-10 w-full max-w-4xl text-center sm:text-left">
          <div className="p-4 bg-white/90 border border-slate-200/80 rounded-2xl shadow-2xs">
            <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center mb-2.5 mx-auto sm:mx-0">
              <FileText className="w-4 h-4" />
            </div>
            <h4 className="font-bold text-xs text-slate-900">75+ Recruiter-Approved Templates</h4>
            <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
              Switch between Executive, Two-Column, Tech, and Academic layouts in one click without re-typing.
            </p>
          </div>

          <div className="p-4 bg-white/90 border border-slate-200/80 rounded-2xl shadow-2xs">
            <div className="w-8 h-8 rounded-lg bg-indigo-100 text-indigo-600 flex items-center justify-center mb-2.5 mx-auto sm:mx-0">
              <Zap className="w-4 h-4" />
            </div>
            <h4 className="font-bold text-xs text-slate-900">Exact A4 Preview &amp; Export</h4>
            <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
              Inspect page breaks, adjust font size or line spacing by 1%, and export crisp PDF or Word files.
            </p>
          </div>

          <div className="p-4 bg-white/90 border border-slate-200/80 rounded-2xl shadow-2xs">
            <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center mb-2.5 mx-auto sm:mx-0">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <h4 className="font-bold text-xs text-slate-900">Instant ATS Score &amp; JD Match</h4>
            <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
              Run a 100-point ATS audit, identify missing keywords, and tailor your resume to any Job Description.
            </p>
          </div>
        </div>
      </main>

      {/* Fresher 1-Page Guided Wizard Modal */}
      <FresherWizardModal
        isOpen={isFresherWizardOpen}
        onClose={() => setIsFresherWizardOpen(false)}
        onComplete={handleFresherWizardComplete}
      />
    </div>
  );
}

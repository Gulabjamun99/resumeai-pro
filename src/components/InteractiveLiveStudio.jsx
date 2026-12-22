import React, { useState, useRef, useEffect } from 'react';
import { 
  Sparkles, Send, Download, ZoomIn, ZoomOut, 
  Layout, MessageSquare, Palette, Target, 
  Check, Wand2, ShieldCheck, FileDown, CheckCircle2,
  TrendingUp, Award, Layers, Grid, List, Search, X, Pencil, Camera, Upload, Eye
} from 'lucide-react';
import { processProfilePhotoFile } from '../utils/photoUtils.js';
import ResumeCanvas from './ResumeCanvas.jsx';
import ManualEditPanel from './ManualEditPanel.jsx';
import DownloadPreviewModal from './DownloadPreviewModal.jsx';
import { CATEGORIES, TEMPLATES, getTemplateById, getTemplateTier } from '../data/templateCatalog.js';
import { exportResumeToPdf, generatePdfPreview } from '../utils/pdfExporter.js';
import { exportResumeToDocx } from '../utils/docxExporter.js';
import { refineCvWithAi, tailorCvToJd, analyzeCvJdMatch } from '../services/geminiService.js';
import { calculateAutoFitTokens } from '../utils/autoFitEngine.js';
import { RESUME_FONTS, ACCENT_PALETTE, TEXT_COLOR_PALETTE, COLUMN_BG_PALETTE } from '../utils/resumeStyles.js';
import { isAiExplicitlyDenied, recordConsentDecision } from '../utils/privacyConsent.js';
import confetti from 'canvas-confetti';

export { TEMPLATES };

const ACCENT_COLORS = [
  { name: 'Royal Blue', value: '#2563eb' },
  { name: 'Emerald', value: '#059669' },
  { name: 'Modern Indigo', value: '#4f46e5' },
  { name: 'Violet', value: '#7c3aed' },
  { name: 'Corporate Slate', value: '#334155' },
  { name: 'Crimson', value: '#e11d48' },
  { name: 'Teal', value: '#0d9488' }
];

const QUICK_PROMPTS = [
  "Strengthen the executive summary for higher impact",
  "Add measurable metrics and % achievements to experience",
  "Update designation to Senior Specialist",
  "Compact this resume to fit strictly on 1 page",
  "Enrich skills with high-priority ATS keywords"
];

/**
 * Real Scaled Live Miniature of ResumeCanvas inside each Template Tile Card.
 * Lets users see the exact final design (with their own CV data) before clicking!
 */
const LiveMiniTemplatePreview = React.memo(function LiveMiniTemplatePreview({ resume, tpl, accentColor, fontFamily }) {
  const boxRef = useRef(null);
  const [scale, setScale] = useState(0.22);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = boxRef.current;
    if (!el) return undefined;

    const updateScale = () => {
      if (el.clientWidth > 0) {
        setScale(el.clientWidth / 794);
      }
    };
    updateScale();
    const ro = new ResizeObserver(updateScale);
    ro.observe(el);

    let io = null;
    if (typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            setInView(true);
            io.disconnect();
          }
        },
        { rootMargin: '120px' }
      );
      io.observe(el);
    } else {
      setInView(true);
    }

    return () => {
      ro.disconnect();
      if (io) io.disconnect();
    };
  }, []);

  const hasContent = Boolean(
    resume?.header?.name && resume.header.name !== 'Candidate Name'
  ) || (resume?.experiences?.length || 0) > 0 || (resume?.projects?.length || 0) > 0;

  const previewCv = hasContent
    ? resume
    : {
        header: { name: 'Alex Morgan', title: 'Software Engineer', summary: 'Results-driven engineer building scalable web applications and cloud APIs.' },
        contact: { email: 'alex@example.com', phone: '+91 98765 43210', location: 'Bengaluru, IN' },
        skills: ['React', 'TypeScript', 'Node.js', 'SQL', 'AWS', 'Docker'],
        experiences: [
          { role: 'Software Engineer', company: 'Apex Tech', period: '2022 – Present', bullets: ['Improved API throughput by 40% across core microservices.'] }
        ],
        education: [{ degree: 'B.Tech Computer Science', institution: 'NIT Institute', year: '2022' }],
        projects: [{ title: 'Cloud Analytics Hub', tech: 'React, Node.js', bullets: ['Built real-time metrics dashboard for 50k+ users.'] }]
      };

  return (
    <div
      ref={boxRef}
      className="w-full aspect-[210/250] rounded-xl border border-slate-200 bg-white overflow-hidden relative pointer-events-none select-none shadow-2xs"
    >
      {inView ? (
        <div
          style={{
            width: '794px',
            transform: `scale(${scale})`,
            transformOrigin: 'top left'
          }}
        >
          <ResumeCanvas
            id={`mini-tpl-${tpl.id}`}
            resume={previewCv}
            templateId={tpl.id}
            accentColor={accentColor}
            fontFamily={fontFamily}
          />
        </div>
      ) : (
        <TemplateThumbnail tpl={tpl} isSelected={false} accentColor={accentColor} />
      )}
    </div>
  );
});

/**
 * Visual Template Thumbnail Component
 * Renders an exact miniature SVG/CSS blueprint pattern of the template layout.
 */
function TemplateThumbnail({ tpl, isSelected, accentColor }) {
  const accent = accentColor || tpl.accentColor || '#2563eb';
  const layout = tpl.layout || 'single-column';
  const isTwoColLeft = layout === 'two-column-left' || layout === 'two-column-sidebar' || layout === 'two-column-bento' || layout === 'two-column-timeline';
  const isTwoColDark = layout === 'two-column-dark' || layout === 'two-column-right-dark';
  const isTwoColRight = layout === 'two-column-right' || layout === 'two-column-right-dark';
  const isBannerTwoCol = layout === 'banner-two-column' || layout === 'two-column-header-span';
  const isTimeline = layout === 'timeline-split';
  const isBento = layout === 'bento-tech';
  const isFresherGrid = layout === 'fresher-grid';
  const isCentered = layout === 'centered-formal' || tpl.headerStyle === 'centered-formal';
  const isTopStrip = layout === 'header-banner' || tpl.headerStyle === 'top-strip';

  if (isTwoColLeft || isTwoColDark || isTwoColRight) {
    return (
      <div
        className={`w-full h-24 rounded-lg border overflow-hidden flex ${isTwoColRight ? 'flex-row-reverse' : 'flex-row'} transition-all select-none ${
          isSelected ? 'bg-blue-50/50 border-blue-500 shadow-2xs' : 'bg-white border-slate-200 group-hover:border-slate-300'
        }`}
      >
        <div
          className={`w-[34%] p-1.5 flex flex-col gap-1 ${isTwoColDark ? 'bg-slate-900' : isTwoColRight ? 'border-l border-slate-200' : 'border-r border-slate-200'}`}
          style={!isTwoColDark ? { backgroundColor: `${accent}12` } : undefined}
        >
          <div className="w-full h-1 rounded-full" style={{ backgroundColor: isTwoColDark ? '#60a5fa' : accent }} />
          <div className={`w-4/5 h-0.5 rounded-full ${isTwoColDark ? 'bg-slate-500' : 'bg-slate-300'}`} />
          <div className={`w-3/5 h-0.5 rounded-full ${isTwoColDark ? 'bg-slate-600' : 'bg-slate-300'}`} />
          <div className="flex gap-0.5 mt-auto">
            <div className={`w-2.5 h-1 rounded-xs ${isTwoColDark ? 'bg-slate-700' : 'bg-slate-300'}`} />
            <div className={`w-2.5 h-1 rounded-xs ${isTwoColDark ? 'bg-slate-700' : 'bg-slate-300'}`} />
          </div>
        </div>
        <div className="flex-1 p-2 flex flex-col gap-1">
          <div className="w-14 h-1.5 bg-slate-800 rounded-xs" />
          <div className="w-8 h-0.5 rounded-full mb-0.5" style={{ backgroundColor: accent }} />
          <div className="w-full h-0.5 bg-slate-200 rounded-full" />
          <div className="w-5/6 h-0.5 bg-slate-300 rounded-full" />
          <div className="w-full h-0.5 bg-slate-200 rounded-full" />
          <div className="w-3/4 h-0.5 bg-slate-300 rounded-full mt-auto" />
        </div>
      </div>
    );
  }

  if (isBannerTwoCol) {
    return (
      <div
        className={`w-full h-24 rounded-lg border overflow-hidden flex flex-col transition-all select-none ${
          isSelected ? 'bg-blue-50/50 border-blue-500 shadow-2xs' : 'bg-white border-slate-200 group-hover:border-slate-300'
        }`}
      >
        <div className="w-full h-5 px-2 flex items-center justify-between" style={{ backgroundColor: accent }}>
          <div className="w-12 h-1.5 bg-white rounded-xs" />
          <div className="w-6 h-0.5 bg-white/75 rounded-full" />
        </div>
        <div className="flex-1 flex gap-1.5 p-1.5">
          <div className="w-[32%] bg-slate-50 rounded-xs p-1 flex flex-col gap-1">
            <div className="w-full h-0.5 rounded-full" style={{ backgroundColor: accent }} />
            <div className="w-4/5 h-0.5 bg-slate-300 rounded-full" />
            <div className="w-3/5 h-0.5 bg-slate-300 rounded-full" />
          </div>
          <div className="flex-1 flex flex-col gap-1 py-0.5">
            <div className="w-full h-0.5 bg-slate-600 rounded-full" />
            <div className="w-5/6 h-0.5 bg-slate-300 rounded-full" />
            <div className="w-full h-0.5 bg-slate-300 rounded-full" />
          </div>
        </div>
      </div>
    );
  }

  if (isTimeline) {
    return (
      <div
        className={`w-full h-24 rounded-lg border overflow-hidden p-2 flex flex-col justify-between transition-all select-none ${
          isSelected ? 'bg-blue-50/50 border-blue-500 shadow-2xs' : 'bg-slate-50/70 border-slate-200 group-hover:border-slate-300'
        }`}
      >
        <div className="flex items-center justify-between border-b pb-1" style={{ borderColor: accent }}>
          <div className="w-14 h-1.5 bg-slate-800 rounded-xs" />
          <div className="w-6 h-0.5 bg-slate-400 rounded-full" />
        </div>
        <div className="flex-1 flex flex-col justify-around py-1">
          {[1, 2, 3].map(n => (
            <div key={n} className="flex items-center gap-1.5">
              <div className="w-4 h-0.5 bg-slate-300 rounded-full" />
              <div className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: accent }} />
              <div className="flex-1 h-0.5 bg-slate-400 rounded-full" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (isBento || isFresherGrid) {
    return (
      <div
        className={`w-full h-24 rounded-lg border overflow-hidden p-2 flex flex-col gap-1.5 transition-all select-none ${
          isSelected ? 'bg-blue-50/50 border-blue-500 shadow-2xs' : 'bg-slate-50/70 border-slate-200 group-hover:border-slate-300'
        }`}
      >
        <div className="flex gap-1">
          <div className="flex-1 h-4 rounded-xs bg-white border border-slate-200 p-1 flex flex-col justify-center gap-0.5">
            <div className="w-10 h-1 bg-slate-800 rounded-xs" />
            <div className="w-6 h-0.5 rounded-full" style={{ backgroundColor: accent }} />
          </div>
          {isBento && (
            <div className="w-8 h-4 rounded-xs border p-0.5 flex flex-col justify-center gap-0.5" style={{ borderColor: accent }}>
              <div className="w-full h-0.5 bg-slate-400 rounded-full" />
              <div className="w-4/5 h-0.5 bg-slate-400 rounded-full" />
            </div>
          )}
        </div>
        <div className="flex-1 grid grid-cols-2 gap-1">
          <div className="rounded-xs bg-white border border-slate-200 p-1">
            <div className="w-6 h-0.5 rounded-full mb-0.5" style={{ backgroundColor: accent }} />
            <div className="w-full h-0.5 bg-slate-300 rounded-full" />
          </div>
          <div className="rounded-xs bg-white border border-slate-200 p-1">
            <div className="w-6 h-0.5 rounded-full mb-0.5" style={{ backgroundColor: accent }} />
            <div className="w-full h-0.5 bg-slate-300 rounded-full" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`w-full h-24 rounded-lg border overflow-hidden p-2 flex flex-col justify-between transition-all select-none ${
        isSelected ? 'bg-blue-50/50 border-blue-500 shadow-2xs' : 'bg-slate-50/70 border-slate-200 group-hover:border-slate-300'
      }`}
    >
      {isTopStrip ? (
        <div className="w-full h-2 rounded-xs mb-1 flex items-center px-1" style={{ backgroundColor: accent }}>
          <div className="w-8 h-0.5 bg-white/80 rounded-full" />
        </div>
      ) : null}

      <div className={`flex flex-col ${isCentered ? 'items-center text-center' : 'items-start'} mb-1`}>
        <div className={`flex items-center gap-1 w-full ${isCentered ? 'justify-center' : ''}`}>
          {!isCentered && (
            <div className="w-1 h-2.5 rounded-full shrink-0" style={{ backgroundColor: accent }} />
          )}
          <div className="w-16 h-1.5 bg-slate-800 rounded-xs" />
          {!isCentered && (
            <div className="w-8 h-1 rounded-xs ml-auto" style={{ backgroundColor: `${accent}99` }} />
          )}
        </div>
        <div className={`flex items-center gap-1 mt-1 opacity-60 ${isCentered ? 'justify-center' : ''}`}>
          <div className="w-5 h-0.5 bg-slate-400 rounded-full" />
          <div className="w-1 h-0.5 bg-slate-300 rounded-full" />
          <div className="w-6 h-0.5 bg-slate-400 rounded-full" />
        </div>
      </div>

      <div className="flex-1 flex flex-col justify-around py-0.5 overflow-hidden">
        <div className="w-full h-0.5 rounded-full" style={{ backgroundColor: accent }} />
        <div className="flex flex-col gap-0.5">
          <div className="flex items-center gap-1">
            <div className="w-1 h-0.5 rounded-full shrink-0" style={{ backgroundColor: accent }} />
            <div className="w-4/5 h-0.5 bg-slate-400 rounded-full" />
          </div>
          <div className="flex items-center gap-1">
            <div className="w-1 h-0.5 rounded-full shrink-0" style={{ backgroundColor: accent }} />
            <div className="w-3/5 h-0.5 bg-slate-400 rounded-full" />
          </div>
        </div>
        <div className="w-2/3 h-0.5 rounded-full" style={{ backgroundColor: `${accent}66` }} />
        <div className="flex gap-1">
          <div className="w-5 h-1 bg-slate-200 rounded-xs" />
          <div className="w-5 h-1 bg-slate-200 rounded-xs" />
          <div className="w-5 h-1 bg-slate-200 rounded-xs" />
        </div>
      </div>
    </div>
  );
}

export default function InteractiveLiveStudio({
  resume,
  onUpdateResume,
  versionHistory = [],
  currentVersion = 1,
  onRollback,
  initialMode = 'upload',
  initialJdText = '',
  modeRequestNonce = 0,
  onUploadCvFile = null,
  isParsing = false,
  parsingStep = ''
}) {
  const [activeTab, setActiveTab] = useState(
    initialMode === 'jd' || initialMode === 'tailor' ? 'jd' : 'chat'
  );
  useEffect(() => {
    if (modeRequestNonce > 0) {
      if (initialMode === 'jd' || initialMode === 'tailor') {
        setActiveTab('jd');
        setMobilePane('editor');
      } else if (initialMode === 'templates') {
        setActiveTab('templates');
        setMobilePane('editor');
      } else {
        setActiveTab('chat');
        setMobilePane('editor');
      }
    }
  }, [modeRequestNonce, initialMode]);
  const getFitZoomPercent = () => {
    if (typeof window !== 'undefined' && window.innerWidth < 768) {
      return Math.max(40, Math.min(85, Math.floor(((window.innerWidth - 28) / 794) * 100)));
    }
    return 85;
  };
  const [mobilePane, setMobilePane] = useState('editor'); // 'editor' | 'preview'
  const [promptInput, setPromptInput] = useState('');
  const [isAiProcessing, setIsAiProcessing] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(getFitZoomPercent);
  const [selectedTemplate, setSelectedTemplate] = useState(
    resume?.styleProfile?.templateId || resume?.templateId || 'modern-executive'
  );
  const [selectedAccent, setSelectedAccent] = useState(resume?.styleProfile?.accentColor || '#2563eb');
  const [selectedFont, setSelectedFont] = useState(resume?.styleProfile?.fontFamily || 'font-sans');
  const [selectedNameColor, setSelectedNameColor] = useState(resume?.styleProfile?.nameColor || '');
  const [selectedTextColor, setSelectedTextColor] = useState(resume?.styleProfile?.textColor || '');
  const [selectedSidebarBg, setSelectedSidebarBg] = useState(resume?.styleProfile?.sidebarBg || '');
  const [selectedMainBg, setSelectedMainBg] = useState(resume?.styleProfile?.mainBg || '');
  const [selectedCardBg, setSelectedCardBg] = useState(resume?.styleProfile?.cardBg || '');
  const [activeColorTarget, setActiveColorTarget] = useState('sidebar'); // 'sidebar' | 'main' | 'card'
  const [selectedProjectBoxStyle, setSelectedProjectBoxStyle] = useState(() => {
    const raw = resume?.styleProfile?.projectBoxStyle;
    if (typeof raw === 'string') return raw;
    return raw === false ? 'minimal-accent' : 'square-grid';
  });
  const [jdInputText, setJdInputText] = useState(initialJdText || '');
  const [jdAnalysis, setJdAnalysis] = useState(() =>
    initialJdText?.trim() ? analyzeCvJdMatch(resume, initialJdText) : null
  );
  const [jdMatchResult, setJdMatchResult] = useState(null);
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [isExportingDocx, setIsExportingDocx] = useState(false);

  // 1/2-Page Auto-Fit & Visual Highlighting State
  const hasMultiPageContent =
    (resume?.experiences?.length || 0) >= 2 ||
    ((resume?.experiences?.length || 0) + (resume?.projects?.length || 0)) >= 4;
  const [pageMode, setPageMode] = useState(initialMode === 'fresh' ? 1 : hasMultiPageContent ? 2 : 1);
  const [autoFitTokens, setAutoFitTokens] = useState({ fontScale: 1, lineHeight: 1.35, sectionSpacingPx: 14, itemSpacingPx: 8 });
  const [highlightedPaths, setHighlightedPaths] = useState([]);
  const [liveDraftResume, setLiveDraftResume] = useState(null);

  useEffect(() => {
    setLiveDraftResume(null);
  }, [resume]);

  // Download Preview Modal & Manual Font/Spacing Override State
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [previewPages, setPreviewPages] = useState([]);
  const [isGeneratingPreview, setIsGeneratingPreview] = useState(false);
  const [manualScaleOverride, setManualScaleOverride] = useState(null);
  const [justAppliedTemplate, setJustAppliedTemplate] = useState(null);
  const [canvasHeightPx, setCanvasHeightPx] = useState(1123);
  const autoFitActiveRef = useRef(false);
  const autoFitRetryRef = useRef(0);
  const jdFileInputRef = useRef(null);

  const effectiveAutoFitTokens = manualScaleOverride
    ? { ...autoFitTokens, ...manualScaleOverride }
    : autoFitTokens;

  const activeTplObj = getTemplateById(selectedTemplate);
  const isTwoColumnTemplate = selectedTemplate === 'two-column-pro' || [
    'two-column-left', 'two-column-sidebar', 'two-column-dark',
    'two-column-right', 'two-column-right-dark', 'banner-two-column',
    'two-column-bento', 'two-column-header-span', 'two-column-timeline',
    'two-column-nordic', 'two-column-royal', 'two-column-slate',
    'two-column-mint', 'photo-split'
  ].includes(activeTplObj?.layout);

  // Template Picker State
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [templateSearchQuery, setTemplateSearchQuery] = useState('');
  const [templateViewMode, setTemplateViewMode] = useState('tile'); // 'tile' | 'list'
  const [designSubTab, setDesignSubTab] = useState('layouts'); // 'layouts' | 'colors' | 'fonts'
  const [visibleTemplateCount, setVisibleTemplateCount] = useState(12);

  useEffect(() => {
    setVisibleTemplateCount(12);
  }, [selectedCategory, templateSearchQuery]);

  const [chatMessages, setChatMessages] = useState([
    {
      id: 'msg-welcome',
      sender: 'ai',
      text: initialMode === 'fresh'
        ? "👋 Welcome! I am your AI Career Architect. Tell me about your target role, education, projects, or skills in any language (English, Hinglish, or Hindi), and I will build your 1-page ATS resume in real time."
        : initialMode === 'jd' || initialMode === 'tailor'
        ? "🎯 Job Description (JD) Mode Active: Paste the target Job Description to see your current match score and optimize your resume for a 95%+ ATS match."
        : "✅ Your resume is loaded on the live canvas! Describe what you want to improve, add, or tailor (in English or Hinglish) — all resume updates are rendered in polished Corporate English.",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);

  const chatEndRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  // Dynamic Auto-Fit measurement & exact height tracking across DOM changes
  useEffect(() => {
    const timer = setTimeout(() => {
      const el = document.getElementById('resume-document');
      if (el) {
        const tokens = calculateAutoFitTokens(el, pageMode);
        setAutoFitTokens(tokens);
        const h = el.scrollHeight || el.offsetHeight || 1123;
        if (h > 400) setCanvasHeightPx(h);
      }
    }, 120);
    return () => clearTimeout(timer);
  }, [resume, selectedTemplate, pageMode, mobilePane, manualScaleOverride]);

  // Global Ctrl+Z / Cmd+Z Keyboard Shortcut for Undo
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey) {
        const tag = document.activeElement?.tagName?.toLowerCase();
        if (tag !== 'input' && tag !== 'textarea') {
          e.preventDefault();
          if (versionHistory.length > 1 && onRollback) {
            onRollback();
          }
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [versionHistory, onRollback]);

  // Handle Design & Style Updates (Persists to CV State)
  const handleUpdateStyle = (
    newTemplate,
    newAccent,
    newFont,
    newTextColor = selectedTextColor,
    newSidebarBg = selectedSidebarBg,
    newNameColor = selectedNameColor,
    newMainBg = selectedMainBg,
    newCardBg = selectedCardBg,
    newProjectBoxStyle = selectedProjectBoxStyle
  ) => {
    const templateToUse = newTemplate || selectedTemplate;
    const accentToUse = newAccent || selectedAccent;
    const fontToUse = newFont || selectedFont;
    const textColorToUse = newTextColor !== undefined ? newTextColor : selectedTextColor;
    const sidebarBgToUse = newSidebarBg !== undefined ? newSidebarBg : selectedSidebarBg;
    const nameColorToUse = newNameColor !== undefined ? newNameColor : selectedNameColor;
    const mainBgToUse = newMainBg !== undefined ? newMainBg : selectedMainBg;
    const cardBgToUse = newCardBg !== undefined ? newCardBg : selectedCardBg;
    const projectBoxStyleToUse = newProjectBoxStyle !== undefined ? newProjectBoxStyle : selectedProjectBoxStyle;

    setSelectedTemplate(templateToUse);
    setSelectedAccent(accentToUse);
    setSelectedFont(fontToUse);
    setSelectedTextColor(textColorToUse);
    setSelectedSidebarBg(sidebarBgToUse);
    setSelectedNameColor(nameColorToUse);
    setSelectedMainBg(mainBgToUse);
    setSelectedCardBg(cardBgToUse);
    setSelectedProjectBoxStyle(projectBoxStyleToUse);

    const tplMeta = getTemplateById(templateToUse);
    const resolvedLayout = tplMeta?.layout || 'single-column';
    if (newTemplate) {
      setJustAppliedTemplate({ id: templateToUse, name: tplMeta?.name || templateToUse });
    }

    const updatedCv = {
      ...resume,
      layoutType: resolvedLayout,
      templateId: templateToUse,
      styleProfile: {
        ...(resume.styleProfile || {}),
        templateId: templateToUse,
        accentColor: accentToUse,
        fontFamily: fontToUse,
        nameColor: nameColorToUse,
        textColor: textColorToUse,
        sidebarBg: sidebarBgToUse,
        mainBg: mainBgToUse,
        cardBg: cardBgToUse,
        projectBoxStyle: projectBoxStyleToUse,
        layoutType: resolvedLayout
      }
    };
    onUpdateResume(updatedCv, `Applied ${templateToUse} style`);
  };

  // Filter templates: global search across all 75 templates when query present, otherwise by category
  const filteredTemplates = TEMPLATES.filter(tpl => {
    if (templateSearchQuery.trim()) {
      const q = templateSearchQuery.toLowerCase().trim();
      return (
        tpl.name.toLowerCase().includes(q) ||
        tpl.badge.toLowerCase().includes(q) ||
        tpl.categoryLabel.toLowerCase().includes(q) ||
        tpl.description.toLowerCase().includes(q) ||
        tpl.id.toLowerCase().includes(q)
      );
    }
    return selectedCategory === 'all' || tpl.category === selectedCategory;
  });

  // Handle AI Chat Refinement
  const handleSendMessage = async (textToSend = null) => {
    const text = (textToSend || promptInput).trim();
    if (!text || isAiProcessing) return;

    if (isAiExplicitlyDenied()) {
      setChatMessages(prev => [
        ...prev,
        {
          id: `msg-user-${Date.now()}`,
          sender: 'user',
          text,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        },
        {
          id: `msg-consent-${Date.now() + 1}`,
          sender: 'ai',
          text: 'Is feature ke liye temporary AI processing allow karein? (Permanent storage nahi hota.)',
          pendingAiPrompt: text,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
      if (!textToSend) setPromptInput('');
      return;
    }

    const userMsg = {
      id: `msg-${Date.now()}`,
      sender: 'user',
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setChatMessages(prev => [...prev, userMsg]);
    setPromptInput('');
    setIsAiProcessing(true);

    try {
      const result = await refineCvWithAi(text, resume, chatMessages);
      const updatedCv = result?.updatedCv || result?.cv;
      if (updatedCv) {
        onUpdateResume(updatedCv, result.planSummary || `Applied edit: "${text.slice(0, 30)}..."`);
        
        // Trigger soft visual highlight on updated fields for 2.5 seconds
        if (result.modifiedFieldPaths && result.modifiedFieldPaths.length > 0) {
          setHighlightedPaths(result.modifiedFieldPaths);
          setTimeout(() => {
            setHighlightedPaths([]);
          }, 2500);
        }

        const aiMsg = {
          id: `msg-ai-${Date.now()}`,
          sender: 'ai',
          text: result.explanation || result.message || "Your requested updates have been applied to the resume in polished Corporate English.",
          planSummary: result.planSummary,
          hasCvUpdate: true,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };
        setChatMessages(prev => [...prev, aiMsg]);
        confetti({ particleCount: 35, spread: 60, origin: { y: 0.85 } });
      } else {
        const errorMsg = {
          id: `msg-err-${Date.now()}`,
          sender: 'ai',
          text: "⚠️ Could not process that instruction. Please rephrase with a bit more detail (e.g., 'Update title to Senior Specialist' or 'Add Python to skills').",
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };
        setChatMessages(prev => [...prev, errorMsg]);
      }
    } catch (err) {
      console.error("AI Refine Error:", err);
      setChatMessages(prev => [
        ...prev,
        {
          id: `msg-err-${Date.now()}`,
          sender: 'ai',
          text: `⚠️ Maafi chahta hoon, update karte waqt error aaya: ${err.message || 'Unknown error'}. Please try again.`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } finally {
      setIsAiProcessing(false);
    }
  };

  // Re-evaluate current CV vs JD match percentage & optimization plan whenever JD or resume changes
  useEffect(() => {
    if (!jdInputText.trim() || jdInputText.trim().length < 15) {
      setJdAnalysis(null);
      return;
    }
    const t = setTimeout(() => {
      setJdAnalysis(analyzeCvJdMatch(resume, jdInputText));
    }, 200);
    return () => clearTimeout(t);
  }, [jdInputText, resume]);

  // Handle JD Tailoring
  const handleTailorToJd = async () => {
    if (!jdInputText.trim() || isAiProcessing) return;

    if (isAiExplicitlyDenied()) {
      setActiveTab('chat');
      setChatMessages(prev => [
        ...prev,
        {
          id: `msg-jd-consent-${Date.now()}`,
          sender: 'ai',
          text: 'Is feature ke liye temporary AI processing allow karein? (Permanent storage nahi hota.)',
          pendingJdTailor: true,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
      return;
    }

    setIsAiProcessing(true);

    try {
      const result = await tailorCvToJd(resume, jdInputText);
      const updatedCv = result?.updatedCv || result?.cv;
      if (updatedCv) {
        onUpdateResume(updatedCv, `Target JD Tailoring: ${result.matchScore || 95}% ATS Match`);
        setJdMatchResult({
          beforeScore: result.beforeScore ?? jdAnalysis?.currentMatchScore ?? null,
          matchScore: result.matchScore || 95,
          matchedKeywords: result.matchedKeywords || [],
          missingKeywords: result.missingKeywords || [],
          explanation: result.explanation || "Resume has been semantically optimized for target role requirements with 0% fake data."
        });

        // Trigger visual highlight on updated fields for 2.5s
        if (result.modifiedFieldPaths && result.modifiedFieldPaths.length > 0) {
          setHighlightedPaths(result.modifiedFieldPaths);
          setTimeout(() => {
            setHighlightedPaths([]);
          }, 2500);
        }

        const aiMsg = {
          id: `msg-jd-${Date.now()}`,
          sender: 'ai',
          text: `🎯 Your resume has been optimized for the target Job Description! ATS Semantic Match Score: ${result.matchScore || 95}%. Check the live preview!`,
          planSummary: `JD ATS Score: ${result.matchScore || 95}%`,
          hasCvUpdate: true,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };
        setChatMessages(prev => [...prev, aiMsg]);
        confetti({ particleCount: 60, spread: 70, origin: { y: 0.7 } });
      }
    } catch (err) {
      console.error("JD Tailoring Error:", err);
      alert(`JD Tailoring Error: ${err.message}`);
    } finally {
      setIsAiProcessing(false);
    }
  };

  // Inject Missing Keyword from JD into Skills & Bullets
  const handleInjectKeyword = (keyword) => {
    handleSendMessage(`Add "${keyword}" to Skills and naturally integrate it into a relevant experience or project bullet without inventing fake facts.`);
  };

  const refreshDownloadPreview = async () => {
    setIsGeneratingPreview(true);
    try {
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      const res = await generatePdfPreview('resume-document');
      const pages = res?.pages || [];
      setPreviewPages(pages);

      // If Auto-Fit is active and preview still spills past pageMode, nudge down empirically (max 2 retries)
      if (autoFitActiveRef.current && pages.length > pageMode && autoFitRetryRef.current < 2) {
        const curScale = effectiveAutoFitTokens.fontScale || 1.0;
        const curLh = effectiveAutoFitTokens.lineHeight || 1.35;
        if (curScale > 0.74 || curLh > 1.08) {
          autoFitRetryRef.current += 1;
          const nextScale = Math.max(0.74, +(curScale - 0.04).toFixed(2));
          const nextLh = Math.max(1.08, +(curLh - 0.04).toFixed(2));
          setManualScaleOverride({
            fontScale: nextScale,
            lineHeight: nextLh,
            pagePaddingPx: 12,
            ...(isTwoColumnTemplate ? { sidebarWidthPct: Math.min(effectiveAutoFitTokens.sidebarWidthPct ?? 31, 27) } : {})
          });
          return;
        }
      }

      autoFitActiveRef.current = false;
    } catch (err) {
      console.error('Download preview generation failed:', err);
    } finally {
      setIsGeneratingPreview(false);
    }
  };

  // Re-generate exact A4 preview pages whenever manual font/line spacing changes while modal is open
  useEffect(() => {
    if (!isPreviewOpen) return;
    const t = setTimeout(() => {
      refreshDownloadPreview();
    }, 180);
    return () => clearTimeout(t);
  }, [isPreviewOpen, manualScaleOverride]);

  // Export Handlers
  const handleOpenDownloadPreview = () => {
    autoFitRetryRef.current = 0;
    autoFitActiveRef.current = !manualScaleOverride;
    if (typeof window !== 'undefined' && window.innerWidth < 768 && mobilePane !== 'preview') {
      setZoomLevel(getFitZoomPercent());
      setMobilePane('preview');
    }
    setIsPreviewOpen(true);
  };

  // 1-Click Empirical Auto-Fit Solver for 1 Page or 2 Balanced Pages
  const handleSmartAutoFit = async (targetPages) => {
    autoFitActiveRef.current = true;
    autoFitRetryRef.current = 0;
    setPageMode(targetPages);
    const el = document.getElementById('resume-document');
    if (!el) return;

    const realTargetHeightPx = targetPages === 1 ? 1085 : 2040;
    let curScale = effectiveAutoFitTokens.fontScale || 1.0;
    let curLh = effectiveAutoFitTokens.lineHeight || 1.35;
    let curHeight = el.scrollHeight || el.clientHeight || 1085;
    const ratio = curHeight / realTargetHeightPx;

    let nextScale = curScale / Math.pow(Math.max(0.65, ratio), 0.72);
    nextScale = Math.max(0.74, Math.min(1.06, +nextScale.toFixed(2)));
    let nextLh = ratio > 1.05
      ? Math.max(1.10, +(curLh - 0.12).toFixed(2))
      : ratio < 0.85
      ? Math.min(1.40, +(curLh + 0.08).toFixed(2))
      : curLh;
    let nextPad = ratio > 1.04 ? 12 : 20;
    let nextSidebar = isTwoColumnTemplate && ratio > 1.04 ? 27 : (effectiveAutoFitTokens.sidebarWidthPct ?? 31);

    setManualScaleOverride({
      fontScale: nextScale,
      lineHeight: nextLh,
      pagePaddingPx: nextPad,
      ...(isTwoColumnTemplate ? { sidebarWidthPct: nextSidebar } : {})
    });

    // Empirical DOM convergence loop (up to 5 fast frame checks)
    for (let step = 0; step < 5; step++) {
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      curHeight = el.scrollHeight || el.clientHeight || realTargetHeightPx;
      if (curHeight <= realTargetHeightPx || (nextScale <= 0.74 && nextLh <= 1.08)) break;
      nextScale = Math.max(0.74, +(nextScale - 0.03).toFixed(2));
      nextLh = Math.max(1.08, +(nextLh - 0.03).toFixed(2));
      nextPad = 12;
      if (isTwoColumnTemplate) nextSidebar = Math.min(nextSidebar, 26);
      setManualScaleOverride({
        fontScale: nextScale,
        lineHeight: nextLh,
        pagePaddingPx: nextPad,
        ...(isTwoColumnTemplate ? { sidebarWidthPct: nextSidebar } : {})
      });
    }
  };

  const handleExportPdf = async () => {
    setIsExportingPdf(true);
    try {
      const candidateName = resume?.header?.name || 'Candidate';
      await exportResumeToPdf('resume-document', candidateName, pageMode);
    } catch (err) {
      console.error("PDF Export failed:", err);
      alert(`PDF Export Failed: ${err.message}`);
    } finally {
      setIsExportingPdf(false);
    }
  };

  const handleExportDocx = async () => {
    setIsExportingDocx(true);
    try {
      const tplMeta = getTemplateById(selectedTemplate);
      const resumeWithLiveStyle = {
        ...resume,
        templateId: selectedTemplate,
        layoutType: tplMeta?.layout || resume?.layoutType || 'single-column',
        styleProfile: {
          ...(resume?.styleProfile || {}),
          templateId: selectedTemplate,
          layoutType: tplMeta?.layout || resume?.styleProfile?.layoutType || 'single-column',
          accentColor: selectedAccent,
          fontFamily: selectedFont,
          nameColor: selectedNameColor,
          textColor: selectedTextColor,
          sidebarBg: selectedSidebarBg,
          mainBg: selectedMainBg,
          cardBg: selectedCardBg,
          fontScale: effectiveAutoFitTokens.fontScale,
          lineHeight: effectiveAutoFitTokens.lineHeight
        }
      };
      await exportResumeToDocx(resumeWithLiveStyle);
    } catch (err) {
      console.error("DOCX Export failed:", err);
      alert(`DOCX Export Failed: ${err.message}`);
    } finally {
      setIsExportingDocx(false);
    }
  };

  return (
    <div className="w-full flex-1 min-h-0 h-full flex flex-col md:flex-row overflow-hidden bg-slate-100">
      {/* MOBILE STUDIO SWITCHER BAR (1-Tap Edit/AI <-> Templates <-> A4 Preview <-> Export) */}
      <div className="no-print md:hidden flex items-center justify-between gap-1.5 px-2.5 py-2 bg-white border-b border-slate-200 shrink-0 z-20 shadow-2xs">
        <div className="flex items-center bg-slate-100 p-0.5 rounded-xl border border-slate-200 flex-1 min-w-0 gap-0.5">
          <button
            type="button"
            onClick={() => {
              if (activeTab === 'templates') setActiveTab('chat');
              setMobilePane('editor');
            }}
            className={`flex-1 py-1.5 px-1.5 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1 transition cursor-pointer whitespace-nowrap ${
              mobilePane === 'editor' && activeTab !== 'templates' ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-600'
            }`}
          >
            <Pencil className="w-3 h-3 shrink-0" />
            <span>AI / Edit</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('templates');
              setMobilePane('editor');
            }}
            className={`flex-1 py-1.5 px-1.5 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1 transition cursor-pointer whitespace-nowrap ${
              mobilePane === 'editor' && activeTab === 'templates' ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-600'
            }`}
          >
            <Palette className="w-3 h-3 shrink-0" />
            <span>Templates</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setZoomLevel(getFitZoomPercent());
              setMobilePane('preview');
            }}
            className={`flex-1 py-1.5 px-1.5 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1 transition cursor-pointer whitespace-nowrap ${
              mobilePane === 'preview' ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-600'
            }`}
          >
            <Eye className="w-3 h-3 shrink-0" />
            <span>A4 View</span>
          </button>
        </div>
        <button
          type="button"
          onClick={handleOpenDownloadPreview}
          disabled={isExportingPdf}
          className="px-2.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold flex items-center gap-1 shadow-xs shrink-0 cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Export</span>
        </button>
      </div>

      {/* LEFT CONTROL PANEL (40% width on desktop, toggled pane on mobile) */}
      <aside className={`no-print w-full md:w-[42%] lg:w-[40%] flex-col md:h-full bg-white border-r border-slate-200 z-10 shadow-sm overflow-hidden ${
        mobilePane === 'editor' ? 'flex flex-1 min-h-0' : 'hidden md:flex'
      }`}>
        
        {/* Studio Navigation Header */}
        <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between bg-slate-50/80">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white shadow-sm">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900 leading-tight">ResuFrame Studio</h2>
              <span className="text-[11px] text-slate-500 font-medium">Real-Time AI Resume Editor</span>
            </div>
          </div>

          {/* Version Rollback Pill */}
          {versionHistory.length > 1 && (
            <div className="flex items-center gap-1.5 bg-slate-200/70 px-2 py-1 rounded-full text-xs">
              <span className="text-[10.5px] font-mono text-slate-600 font-semibold">
                v{currentVersion}
              </span>
              <button
                type="button"
                onClick={onRollback}
                className="text-[10px] font-bold text-blue-700 hover:text-blue-900 px-1.5 py-0.5 rounded bg-white shadow-2xs hover:bg-blue-50 transition cursor-pointer"
                title="Undo last change"
              >
                Undo
              </button>
            </div>
          )}
        </div>

        {/* Tab Buttons (Chat vs Edit vs Templates vs JD) */}
        <div className="flex items-center border-b border-slate-200/90 px-3 pt-3 gap-1 bg-slate-50/60 overflow-x-auto">
          <button
            type="button"
            onClick={() => setActiveTab('chat')}
            className={`pb-2.5 px-2.5 text-xs font-semibold flex items-center gap-1.5 border-b-2 transition cursor-pointer shrink-0 ${
              activeTab === 'chat'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>AI Assistant</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('edit')}
            className={`pb-2.5 px-2.5 text-xs font-semibold flex items-center gap-1.5 border-b-2 transition cursor-pointer shrink-0 ${
              activeTab === 'edit'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Pencil className="w-3.5 h-3.5" />
            <span>Edit</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('templates')}
            className={`pb-2.5 px-2.5 text-xs font-semibold flex items-center gap-1.5 border-b-2 transition cursor-pointer shrink-0 ${
              activeTab === 'templates'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Palette className="w-3.5 h-3.5" />
            <span>Templates ({TEMPLATES.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('jd')}
            className={`pb-2.5 px-2.5 text-xs font-semibold flex items-center gap-1.5 border-b-2 transition cursor-pointer shrink-0 ${
              activeTab === 'jd'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Target className="w-3.5 h-3.5" />
            <span>Tailor to JD</span>
            {jdMatchResult && (
              <span className="text-[10px] font-bold bg-emerald-100 text-emerald-700 px-1.5 py-0.2 rounded-full">
                {jdMatchResult.matchScore}%
              </span>
            )}
          </button>
        </div>

        {/* TAB 0: DIRECT MANUAL EDITOR (0 AI TOKENS) */}
        {activeTab === 'edit' && (
          <ManualEditPanel
            resume={resume}
            onCommitResume={(updatedCv, note) => {
              setLiveDraftResume(null);
              onUpdateResume(updatedCv, note);
            }}
            onLiveDraftChange={(draftCv) => setLiveDraftResume(draftCv)}
          />
        )}

        {/* TAB 1: AI CHAT ASSISTANT */}
        {activeTab === 'chat' && (
          <div className="flex-1 flex flex-col justify-between overflow-hidden">
            {/* Chat Messages Log */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3.5">
              {chatMessages.map(msg => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl px-4 py-2.5 text-xs leading-relaxed ${
                      msg.sender === 'user'
                        ? 'bg-blue-600 text-white shadow-xs rounded-tr-xs'
                        : 'bg-slate-100 text-slate-800 border border-slate-200/80 rounded-tl-xs'
                    }`}
                  >
                    <p className="whitespace-pre-wrap">{msg.text}</p>
                    {(msg.pendingAiPrompt || msg.pendingJdTailor) && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            recordConsentDecision({
                              purposeId: 'ai_processing',
                              action: 'granted',
                              sourceUi: 'studio_chat_inline'
                            });
                            if (msg.pendingAiPrompt) {
                              handleSendMessage(msg.pendingAiPrompt);
                            } else if (msg.pendingJdTailor) {
                              handleTailorToJd();
                            }
                          }}
                          className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-[11px] font-bold shadow-xs cursor-pointer"
                        >
                          Allow AI &amp; Continue
                        </button>
                        <button
                          type="button"
                          onClick={() => setActiveTab('edit')}
                          className="px-3 py-1.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 text-[11px] font-bold cursor-pointer"
                        >
                          Edit Manually
                        </button>
                      </div>
                    )}
                    {(msg.planSummary || msg.hasCvUpdate) && (
                      <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                        {msg.planSummary && (
                          <span className="inline-block text-[10px] font-mono bg-blue-50 text-blue-700 px-2 py-0.5 rounded border border-blue-200/60">
                            ⚡ {msg.planSummary}
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setZoomLevel(getFitZoomPercent());
                            setMobilePane('preview');
                          }}
                          className="md:hidden inline-flex items-center gap-1 text-[10.5px] font-bold bg-blue-600 hover:bg-blue-500 text-white px-2.5 py-1 rounded-lg shadow-2xs cursor-pointer"
                        >
                          <Eye className="w-3 h-3" />
                          <span>View Updated A4</span>
                        </button>
                      </div>
                    )}
                  </div>
                  <span className="text-[9.5px] text-slate-400 mt-1 px-1">{msg.timestamp}</span>
                </div>
              ))}

              {isAiProcessing && (
                <div className="flex items-center gap-2 p-3 bg-blue-50/80 border border-blue-200/60 rounded-xl text-xs text-blue-700">
                  <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                  <span>AI synthesizing changes in Corporate English (1–2 page budget)...</span>
                </div>
              )}

              <div ref={chatEndRef} />
            </div>

            {/* Quick Prompts Bar */}
            <div className="px-3 pt-2 pb-1 border-t border-slate-100 bg-slate-50/50 overflow-x-auto flex items-center gap-1.5 scrollbar-thin">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider shrink-0 pl-1">Suggestions:</span>
              {QUICK_PROMPTS.map((prompt, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSendMessage(prompt)}
                  disabled={isAiProcessing}
                  className="text-[11px] bg-white hover:bg-blue-50 hover:text-blue-700 text-slate-600 border border-slate-200 hover:border-blue-300 px-2.5 py-1 rounded-full whitespace-nowrap transition cursor-pointer shrink-0 shadow-2xs"
                >
                  {prompt}
                </button>
              ))}
            </div>

            {/* Input Bar */}
            <div className="p-3 border-t border-slate-200/90 bg-white">
              <form
                onSubmit={(e) => { e.preventDefault(); handleSendMessage(); }}
                className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl p-1.5 focus-within:border-blue-500 focus-within:bg-white transition"
              >
                <input
                  type="text"
                  value={promptInput}
                  onChange={(e) => setPromptInput(e.target.value)}
                  placeholder="Ask in any language (English, Hinglish, or Hindi) — e.g., Add Python to skills..."
                  disabled={isAiProcessing}
                  className="flex-1 bg-transparent px-3 py-1.5 text-xs text-slate-900 placeholder-slate-400 outline-none"
                />
                <button
                  type="submit"
                  disabled={!promptInput.trim() || isAiProcessing}
                  className={`p-2 rounded-lg text-white transition cursor-pointer ${
                    promptInput.trim() && !isAiProcessing
                      ? 'bg-blue-600 hover:bg-blue-500 shadow-sm'
                      : 'bg-slate-300 cursor-not-allowed'
                  }`}
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </form>
              <p className="text-[10px] text-slate-400 mt-1.5 text-center">
                Canvas text is refined into polished Corporate English with a 1–2 page target.
              </p>
            </div>
          </div>
        )}

        {/* TAB 2: TEMPLATES & STYLING (Clean 3-Subtab Workspace) */}
        {activeTab === 'templates' && (
          <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
            {/* Instant 1-Tap Mobile Bar After Selecting a Template */}
            {justAppliedTemplate && (
              <div className="md:hidden sticky top-0 z-20 flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-blue-600 text-white shadow-md">
                <span className="text-[11px] font-bold truncate">
                  Applied: {justAppliedTemplate.name}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setZoomLevel(getFitZoomPercent());
                    setMobilePane('preview');
                  }}
                  className="px-2.5 py-1 rounded-lg bg-white text-blue-700 text-[11px] font-black flex items-center gap-1 shrink-0 cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>View A4 Preview</span>
                </button>
              </div>
            )}

            {/* Clean Segmented Sub-Tabs: Layouts vs Colors & Cards vs Fonts */}
            <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-xl border border-slate-200/80">
              <button
                type="button"
                onClick={() => setDesignSubTab('layouts')}
                className={`py-1.5 px-2 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                  designSubTab === 'layouts'
                    ? 'bg-white text-blue-700 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Templates ({TEMPLATES.length})
              </button>
              <button
                type="button"
                onClick={() => setDesignSubTab('colors')}
                className={`py-1.5 px-2 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                  designSubTab === 'colors'
                    ? 'bg-white text-blue-700 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Colors &amp; Cards
              </button>
              <button
                type="button"
                onClick={() => setDesignSubTab('fonts')}
                className={`py-1.5 px-2 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                  designSubTab === 'fonts'
                    ? 'bg-white text-blue-700 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Fonts ({RESUME_FONTS.length})
              </button>
            </div>

            {designSubTab === 'layouts' && (
            <>
            {/* Header: Title + View Mode Toggle */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5 text-blue-600" />
                    <span>Choose ATS Template ({TEMPLATES.length})</span>
                  </h4>
                  <p className="text-[11px] text-slate-500">Click any layout to preview instantly</p>
                </div>

                {/* Grid / List Mode Toggle */}
                <div className="flex items-center bg-slate-100 p-0.5 rounded-lg border border-slate-200">
                  <button
                    type="button"
                    onClick={() => setTemplateViewMode('tile')}
                    title="Tile Grid View"
                    className={`p-1.5 rounded-md transition cursor-pointer ${
                      templateViewMode === 'tile'
                        ? 'bg-white text-blue-600 shadow-2xs font-bold'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    <Grid className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setTemplateViewMode('list')}
                    title="Compact List View"
                    className={`p-1.5 rounded-md transition cursor-pointer ${
                      templateViewMode === 'list'
                        ? 'bg-white text-blue-600 shadow-2xs font-bold'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    <List className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Search Bar & Category Dropdown */}
              <div className="flex flex-col sm:flex-row gap-2">
                <div className="relative flex-1">
                  <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
                  <input
                    type="text"
                    value={templateSearchQuery}
                    onChange={(e) => setTemplateSearchQuery(e.target.value)}
                    placeholder="Search 230 templates (e.g. swiss, photo, ivy, tech...)"
                    className="w-full pl-8 pr-8 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:bg-white focus:border-blue-500 outline-none transition"
                  />
                  {templateSearchQuery && (
                    <button
                      type="button"
                      onClick={() => setTemplateSearchQuery('')}
                      className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <select
                  aria-label="Template Category"
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="sm:w-52 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:bg-white focus:border-blue-500 outline-none transition cursor-pointer"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.label} ({cat.count})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Template Gallery: Tile View vs List View */}
            <div>
              {filteredTemplates.length === 0 ? (
                <div className="text-center py-8 text-xs text-slate-400 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                  No templates matched your search. Clear the search query to view all templates.
                </div>
              ) : templateViewMode === 'tile' ? (
                /* 1. LIVE MINIATURE TILE GRID VIEW (Real Scaled ResumeCanvas Preview) */
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {filteredTemplates.slice(0, visibleTemplateCount).map((tpl) => {
                    const isSelected = selectedTemplate === tpl.id;
                    return (
                      <button
                        key={tpl.id}
                        type="button"
                        onClick={() => handleUpdateStyle(tpl.id, tpl.accentColor || selectedAccent, tpl.fontFamily || selectedFont)}
                        style={{ contentVisibility: 'auto', containIntrinsicSize: '180px 245px' }}
                        className={`group p-2.5 rounded-2xl border text-left transition cursor-pointer flex flex-col justify-between gap-2 relative ${
                          isSelected
                            ? 'border-blue-600 bg-blue-50/50 shadow-sm ring-2 ring-blue-600'
                            : 'border-slate-200 bg-white hover:border-blue-300 hover:shadow-xs'
                        }`}
                      >
                        {/* Lazy Real Scaled Template Preview with User's Own CV Data */}
                        <div className="relative w-full">
                          <LiveMiniTemplatePreview
                            resume={resume}
                            tpl={tpl}
                            accentColor={tpl.accentColor || selectedAccent}
                            fontFamily={tpl.fontFamily || selectedFont}
                          />
                          {isSelected && (
                            <span className="absolute top-2 right-2 bg-blue-600 text-white p-1 rounded-full shadow-sm">
                              <Check className="w-3 h-3" />
                            </span>
                          )}
                        </div>

                        {/* Template Details (Clean Title + Tier + Badge) */}
                        <div className="w-full">
                          <div className="flex items-center justify-between gap-1.5">
                            <span className="text-xs font-bold text-slate-900 line-clamp-1">{tpl.name}</span>
                            <div className="flex items-center gap-1 shrink-0">
                              <span className={`text-[8.5px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded-full ${
                                getTemplateTier(tpl) === 'pro'
                                  ? 'bg-amber-100 text-amber-800 border border-amber-300'
                                  : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              }`}>
                                {getTemplateTier(tpl) === 'pro' ? 'PRO' : 'STD'}
                              </span>
                              <span className={`text-[9.5px] font-bold px-1.5 py-0.5 rounded-full ${
                                isSelected ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600'
                              }`}>
                                {tpl.badge}
                              </span>
                            </div>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              ) : (
                /* 2. COMPACT LIST VIEW */
                <div className="space-y-2">
                  {filteredTemplates.slice(0, visibleTemplateCount).map((tpl) => {
                    const isSelected = selectedTemplate === tpl.id;
                    return (
                      <button
                        key={tpl.id}
                        type="button"
                        onClick={() => handleUpdateStyle(tpl.id, tpl.accentColor || selectedAccent, tpl.fontFamily || selectedFont)}
                        className={`w-full p-3 rounded-2xl border text-left transition cursor-pointer flex items-center justify-between gap-3 ${
                          isSelected
                            ? 'border-blue-600 bg-blue-50/50 shadow-sm ring-1 ring-blue-600'
                            : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/50'
                        }`}
                      >
                        <div className="w-14 h-12 shrink-0">
                          <TemplateThumbnail tpl={tpl} isSelected={isSelected} accentColor={tpl.accentColor || selectedAccent} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-bold text-slate-900 truncate">{tpl.name}</span>
                            <span className={`text-[8.5px] font-black uppercase tracking-wider px-1.5 py-0.2 rounded-full shrink-0 ${
                              getTemplateTier(tpl) === 'pro'
                                ? 'bg-amber-100 text-amber-800 border border-amber-300'
                                : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            }`}>
                              {getTemplateTier(tpl) === 'pro' ? 'PRO' : 'STD'}
                            </span>
                            <span className={`text-[9.5px] font-bold px-1.5 py-0.2 rounded-full shrink-0 ${
                              isSelected ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600'
                            }`}>
                              {tpl.badge}
                            </span>
                          </div>
                          <p className="text-[10.5px] text-slate-500 truncate mt-0.5">
                            {tpl.description}
                          </p>
                        </div>
                        <div className="shrink-0">
                          <div className={`w-5 h-5 rounded-full border flex items-center justify-center transition ${
                            isSelected ? 'bg-blue-600 border-blue-600 text-white' : 'border-slate-300'
                          }`}>
                            {isSelected && <Check className="w-3 h-3" />}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
              {filteredTemplates.length > visibleTemplateCount && (
                <div className="pt-3 flex justify-center">
                  <button
                    type="button"
                    onClick={() => setVisibleTemplateCount((c) => c + 24)}
                    className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-blue-600 text-white text-xs font-semibold shadow-xs transition cursor-pointer"
                  >
                    Show More Templates (+{Math.min(24, filteredTemplates.length - visibleTemplateCount)}) • {visibleTemplateCount}/{filteredTemplates.length}
                  </button>
                </div>
              )}
            </div>
            </>
            )}

            {designSubTab === 'colors' && (
            <div className="space-y-4">
            {/* 1. Accent / Heading Color Palette + Custom Picker */}
            <div className="space-y-2.5 p-3.5 rounded-2xl bg-slate-50/80 border border-slate-200/80">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                  <Palette className="w-3.5 h-3.5 text-blue-600" />
                  <span>Accent & Heading Color</span>
                </h4>
                <label className="flex items-center gap-1.5 text-[10.5px] font-semibold text-slate-600 cursor-pointer bg-white border border-slate-200 px-2 py-1 rounded-lg hover:border-blue-400">
                  <input
                    type="color"
                    value={selectedAccent || '#2563eb'}
                    onChange={(e) => handleUpdateStyle(selectedTemplate, e.target.value, selectedFont)}
                    className="w-4 h-4 rounded cursor-pointer border-0 p-0 bg-transparent"
                  />
                  <span>Custom</span>
                </label>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {ACCENT_PALETTE.map(c => (
                  <button
                    key={c.value}
                    type="button"
                    onClick={() => handleUpdateStyle(selectedTemplate, c.value, selectedFont)}
                    title={c.name}
                    className={`w-7 h-7 rounded-lg flex items-center justify-center transition cursor-pointer shadow-2xs ${
                      selectedAccent === c.value ? 'ring-2 ring-offset-1 ring-slate-900 scale-110' : 'hover:scale-105'
                    }`}
                    style={{ backgroundColor: c.value }}
                  >
                    {selectedAccent === c.value && <Check className="w-3.5 h-3.5 text-white" />}
                  </button>
                ))}
              </div>
            </div>

            {/* 1B. Optional Profile Photo Controls */}
            <div className="space-y-2 p-3.5 rounded-2xl bg-slate-50/80 border border-slate-200/80">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                    <Camera className="w-3.5 h-3.5 text-blue-600" />
                    Profile Photo (Optional)
                  </h4>
                  <p className="text-[10px] text-slate-500 mt-0.5">
                    Works on Photo Modern & all templates — hidden if not uploaded.
                  </p>
                </div>
                <label className="px-2.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-semibold cursor-pointer transition shrink-0">
                  {resume?.header?.photo ? 'Change Photo' : 'Upload Photo'}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      try {
                        const dataUrl = await processProfilePhotoFile(file);
                        onUpdateResume(
                          { ...resume, header: { ...(resume.header || {}), photo: dataUrl, showPhoto: true } },
                          'Updated profile photo'
                        );
                      } catch (err) {
                        console.warn('Photo upload error:', err);
                      }
                      e.target.value = '';
                    }}
                  />
                </label>
              </div>
              {resume?.header?.photo && (
                <div className="flex items-center gap-2 pt-1 flex-wrap">
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateResume(
                        { ...resume, header: { ...(resume.header || {}), showPhoto: resume.header?.showPhoto === false } },
                        'Toggled profile photo visibility'
                      )
                    }
                    className={`px-2.5 py-1 rounded-lg text-[10.5px] font-semibold border cursor-pointer transition ${
                      resume.header?.showPhoto !== false
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                        : 'bg-white border-slate-200 text-slate-600'
                    }`}
                  >
                    {resume.header?.showPhoto !== false ? 'Photo: ON' : 'Photo: OFF'}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateResume(
                        {
                          ...resume,
                          header: {
                            ...(resume.header || {}),
                            photoShape: resume.header?.photoShape === 'rounded' ? 'circle' : 'rounded'
                          }
                        },
                        'Changed photo shape'
                      )
                    }
                    className="px-2.5 py-1 rounded-lg text-[10.5px] font-semibold bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 cursor-pointer"
                  >
                    Shape: {resume.header?.photoShape === 'rounded' ? 'Rounded Square' : 'Circle'}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateResume(
                        { ...resume, header: { ...(resume.header || {}), photo: '' } },
                        'Removed profile photo'
                      )
                    }
                    className="px-2.5 py-1 rounded-lg text-[10.5px] font-semibold bg-white border border-rose-200 text-rose-600 hover:bg-rose-50 cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
              )}
            </div>

            {/* 2. Name & All Text Color Controls */}
            <div className="space-y-3 p-3.5 rounded-2xl bg-slate-50/80 border border-slate-200/80">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                  Text Colors (Name & Body)
                </h4>
                <div className="flex items-center gap-1.5">
                  <label className="flex items-center gap-1 text-[10px] font-semibold text-slate-600 cursor-pointer bg-white border border-slate-200 px-2 py-1 rounded-lg hover:border-blue-400" title="Custom Name Color">
                    <input
                      type="color"
                      value={selectedNameColor || '#0f172a'}
                      onChange={(e) => handleUpdateStyle(selectedTemplate, selectedAccent, selectedFont, selectedTextColor, selectedSidebarBg, e.target.value)}
                      className="w-3.5 h-3.5 rounded cursor-pointer border-0 p-0 bg-transparent"
                    />
                    <span>Name</span>
                  </label>
                  <label className="flex items-center gap-1 text-[10px] font-semibold text-slate-600 cursor-pointer bg-white border border-slate-200 px-2 py-1 rounded-lg hover:border-blue-400" title="Custom Body Text Color">
                    <input
                      type="color"
                      value={selectedTextColor || '#0f172a'}
                      onChange={(e) => handleUpdateStyle(selectedTemplate, selectedAccent, selectedFont, e.target.value, selectedSidebarBg)}
                      className="w-3.5 h-3.5 rounded cursor-pointer border-0 p-0 bg-transparent"
                    />
                    <span>Body</span>
                  </label>
                </div>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {TEXT_COLOR_PALETTE.map(c => (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => handleUpdateStyle(selectedTemplate, selectedAccent, selectedFont, c.value, selectedSidebarBg)}
                    title={c.name}
                    className={`h-7 px-2 rounded-lg border text-[10.5px] font-semibold flex items-center gap-1.5 transition cursor-pointer ${
                      selectedTextColor === c.value
                        ? 'ring-2 ring-blue-600 border-blue-600 bg-white text-slate-900'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-slate-300 shrink-0"
                      style={{ backgroundColor: c.value || '#334155' }}
                    />
                    <span>{c.value ? c.name.split(' ')[0] : 'Auto'}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* 3. Column & Box Background Colors (Sidebar, Main Column, Match Both, Cards) */}
            <div className="space-y-3 p-3.5 rounded-2xl bg-slate-50/80 border border-slate-200/80">
              <div className="flex items-center justify-between flex-wrap gap-1.5">
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                  Column & Box Colors
                </h4>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      const col = selectedSidebarBg || selectedMainBg || '#f8fafc';
                      handleUpdateStyle(selectedTemplate, selectedAccent, selectedFont, selectedTextColor, col, selectedNameColor, col, col);
                    }}
                    className={`text-[10px] font-bold px-2 py-1 rounded-lg border transition cursor-pointer ${
                      selectedSidebarBg && selectedSidebarBg === selectedMainBg
                        ? 'bg-blue-600 text-white border-blue-600 shadow-2xs'
                        : 'bg-blue-50 hover:bg-blue-100 text-blue-700 border-blue-200'
                    }`}
                    title="Apply the same color to both columns and card boxes"
                  >
                    Same Color Both
                  </button>
                  <button
                    type="button"
                    onClick={() => handleUpdateStyle(selectedTemplate, selectedAccent, selectedFont, '', '', '', '', '')}
                    className="text-[10px] font-semibold bg-white hover:bg-slate-100 text-slate-600 border border-slate-200 px-2 py-1 rounded-lg transition cursor-pointer"
                    title="Reset custom text & box colors"
                  >
                    Reset
                  </button>
                </div>
              </div>

              {/* Target Selector + Custom Pickers for Sidebar, Main Page, and Card Boxes */}
              <div className="grid grid-cols-3 gap-1.5">
                {[
                  { id: 'sidebar', label: 'Sidebar', val: selectedSidebarBg, fallback: '#f8fafc', onPick: (v) => handleUpdateStyle(selectedTemplate, selectedAccent, selectedFont, selectedTextColor, v) },
                  { id: 'main', label: 'Main Page', val: selectedMainBg, fallback: '#ffffff', onPick: (v) => handleUpdateStyle(selectedTemplate, selectedAccent, selectedFont, selectedTextColor, selectedSidebarBg, selectedNameColor, v) },
                  { id: 'card', label: 'Card Boxes', val: selectedCardBg, fallback: '#f8fafc', onPick: (v) => handleUpdateStyle(selectedTemplate, selectedAccent, selectedFont, selectedTextColor, selectedSidebarBg, selectedNameColor, selectedMainBg, v) }
                ].map((tgt) => {
                  const isTargetActive = activeColorTarget === tgt.id;
                  return (
                    <div
                      key={tgt.id}
                      onClick={() => setActiveColorTarget(tgt.id)}
                      className={`flex items-center justify-center gap-1.5 text-[10px] font-bold cursor-pointer px-2 py-1.5 rounded-lg border transition ${
                        isTargetActive
                          ? 'bg-blue-50 border-blue-600 text-blue-900 ring-2 ring-blue-500/30'
                          : 'bg-white border-slate-200 text-slate-700 hover:border-blue-400'
                      }`}
                    >
                      <input
                        type="color"
                        value={tgt.val || tgt.fallback}
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveColorTarget(tgt.id);
                        }}
                        onChange={(e) => {
                          setActiveColorTarget(tgt.id);
                          tgt.onPick(e.target.value);
                        }}
                        title={`Pick custom color for ${tgt.label}`}
                        className="w-3.5 h-3.5 rounded cursor-pointer border-0 p-0 bg-transparent shrink-0"
                      />
                      <span>{tgt.label}</span>
                    </div>
                  );
                })}
              </div>

              <div className="flex items-center justify-between text-[10px] text-slate-500">
                <span>
                  Editing:{' '}
                  <strong className="text-blue-700">
                    {activeColorTarget === 'sidebar' ? 'Sidebar' : activeColorTarget === 'main' ? 'Main Page' : 'Card Boxes'}
                  </strong>
                </span>
                <span>Click a swatch below to apply</span>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {COLUMN_BG_PALETTE.map(c => {
                  const activeTargetVal = activeColorTarget === 'sidebar'
                    ? selectedSidebarBg
                    : activeColorTarget === 'main'
                    ? selectedMainBg
                    : selectedCardBg;
                  const applyToActiveTarget = () => {
                    if (activeColorTarget === 'sidebar') {
                      handleUpdateStyle(selectedTemplate, selectedAccent, selectedFont, selectedTextColor, c.value);
                    } else if (activeColorTarget === 'main') {
                      handleUpdateStyle(selectedTemplate, selectedAccent, selectedFont, selectedTextColor, selectedSidebarBg, selectedNameColor, c.value);
                    } else {
                      handleUpdateStyle(selectedTemplate, selectedAccent, selectedFont, selectedTextColor, selectedSidebarBg, selectedNameColor, selectedMainBg, c.value);
                    }
                  };
                  return (
                  <button
                    key={c.name}
                    type="button"
                    onClick={applyToActiveTarget}
                    title={`${activeColorTarget === 'sidebar' ? 'Sidebar' : activeColorTarget === 'main' ? 'Main Page' : 'Card Boxes'}: ${c.name}`}
                    className={`h-7 px-2 rounded-lg border text-[10.5px] font-semibold flex items-center gap-1.5 transition cursor-pointer ${
                      activeTargetVal === c.value
                        ? 'ring-2 ring-blue-600 border-blue-600 bg-white text-slate-900'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-slate-300 shrink-0"
                      style={{ background: c.value || 'linear-gradient(135deg,#f8fafc 50%,#cbd5e1 50%)' }}
                    />
                    <span>{c.value ? c.name.split(' ')[0] : 'Auto'}</span>
                  </button>
                  );
                })}
              </div>

              <div>
                <span className="text-[11px] font-bold text-slate-800 block mb-1.5">Key Projects Card Style</span>
                <div className="grid grid-cols-2 gap-1.5">
                  {[
                    { id: 'square-grid', label: 'Rounded Square', desc: '2-Col Box Grid' },
                    { id: 'rect-banner', label: 'Rounded Rect', desc: 'Full-Width Card' },
                    { id: 'tabular', label: 'Tabular Rows', desc: 'Structured Table' },
                    { id: 'minimal-accent', label: 'Minimal Line', desc: 'Compact ATS List' }
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() =>
                        handleUpdateStyle(
                          selectedTemplate,
                          selectedAccent,
                          selectedFont,
                          selectedTextColor,
                          selectedSidebarBg,
                          selectedNameColor,
                          selectedMainBg,
                          selectedCardBg,
                          opt.id
                        )
                      }
                      className={`text-left p-2 rounded-xl border transition cursor-pointer ${
                        selectedProjectBoxStyle === opt.id
                          ? 'bg-blue-50 border-blue-500 text-blue-900 shadow-2xs'
                          : 'bg-white border-slate-200 text-slate-700 hover:border-blue-300'
                      }`}
                    >
                      <span className="text-[11px] font-bold block leading-tight">{opt.label}</span>
                      <span className="text-[9.5px] text-slate-500 block mt-0.5">{opt.desc}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
            </div>
            )}

            {designSubTab === 'fonts' && (
            <div>
              <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2.5 flex items-center justify-between">
                <span>Resume Font Style ({RESUME_FONTS.length})</span>
                <span className="text-[10px] font-normal text-slate-500 normal-case">ATS-Readable Typefaces</span>
              </h4>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 pr-1">
                {RESUME_FONTS.map(f => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => handleUpdateStyle(selectedTemplate, selectedAccent, f.id)}
                    style={{ fontFamily: f.cssFamily }}
                    className={`px-2.5 py-2 rounded-lg border text-left text-xs transition cursor-pointer flex items-center justify-between gap-1 ${
                      selectedFont === f.id
                        ? 'border-blue-600 bg-blue-50/70 text-blue-700 font-bold ring-1 ring-blue-600'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    <span className="truncate">{f.label}</span>
                    <span className="text-[9px] text-slate-400 font-sans shrink-0">{f.category}</span>
                  </button>
                ))}
              </div>
            </div>
            )}
          </div>
        )}

        {/* TAB 3: JOB DESCRIPTION TAILOR */}
        {activeTab === 'jd' && (
          <div className="flex-1 overflow-y-auto p-5 space-y-4">

            {/* Upload / Replace CV Card right inside Tailor to JD */}
            {onUploadCvFile && (
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3">
                <input
                  ref={jdFileInputRef}
                  type="file"
                  accept=".pdf,.docx,.doc,.txt,image/png,image/jpeg"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    e.target.value = '';
                    if (f) onUploadCvFile(f);
                  }}
                />
                <div className="min-w-0">
                  <span className="text-[11px] font-bold text-slate-900 block">
                    {isParsing ? (parsingStep || 'Reading CV...') : 'Step 1: Your CV for JD Match'}
                  </span>
                  <span className="text-[10.5px] text-slate-500 block truncate">
                    {resume?.header?.name && resume.header.name !== 'Candidate Name'
                      ? `Loaded: ${resume.header.name}`
                      : 'Upload PDF, DOCX, DOC, TXT or image'}
                  </span>
                </div>
                <button
                  type="button"
                  disabled={isParsing}
                  onClick={() => jdFileInputRef.current?.click()}
                  className="px-3 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-bold flex items-center gap-1.5 shrink-0 cursor-pointer disabled:opacity-50"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>{resume?.header?.name && resume.header.name !== 'Candidate Name' ? 'Replace CV' : 'Upload CV'}</span>
                </button>
              </div>
            )}

            {/* Pre-Tailor Current Match % & Optimization Plan */}
            {jdAnalysis && !jdMatchResult && (
              <div className="p-4 bg-gradient-to-br from-amber-50/80 to-slate-50 border border-amber-200/90 rounded-2xl shadow-2xs space-y-3">
                <div className="flex items-center justify-between pb-2.5 border-b border-amber-200/70">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-amber-600" />
                    <div>
                      <span className="text-xs font-bold text-slate-900 block">Current CV vs JD Match</span>
                      <span className="text-[10px] text-amber-700 font-medium">Current match score against this JD</span>
                    </div>
                  </div>
                  <div className="flex items-baseline gap-0.5 text-amber-700">
                    <span className="text-2xl font-black">{jdAnalysis.currentMatchScore}</span>
                    <span className="text-xs font-bold">%</span>
                  </div>
                </div>

                <div className="w-full bg-amber-200/60 h-2 rounded-full overflow-hidden">
                  <div
                    className="bg-amber-500 h-full rounded-full transition-all duration-500"
                    style={{ width: `${jdAnalysis.currentMatchScore}%` }}
                  />
                </div>

                {/* What We Understood From JD + Hover Popover */}
                {jdAnalysis.jdSummary && (
                  <div className="bg-white/90 p-3 rounded-xl border border-amber-200/80 space-y-1.5 relative">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10.5px] font-bold text-slate-800 uppercase tracking-wider">
                        What We Understood From JD
                      </span>
                      <div className="relative group">
                        <span className="inline-flex items-center gap-1 text-[10px] font-semibold bg-blue-50 text-blue-700 border border-blue-200 px-2 py-0.5 rounded-full cursor-help">
                          ? How JD is Read
                        </span>
                        <div className="hidden group-hover:block absolute right-0 top-6 z-30 w-64 p-3 rounded-xl bg-slate-900 text-white text-[11px] leading-relaxed shadow-xl border border-slate-700">
                          <p className="font-bold text-blue-300 mb-1">Company Info Ignored, Only Job Work Extracted</p>
                          <p className="text-slate-200">
                            We ignore company "About Us", culture words (like "young/dynamic"), perks, and HR fluff. Only the actual role work, responsibilities, and skills needed for the job are matched to your CV.
                          </p>
                        </div>
                      </div>
                    </div>
                    <p className="text-xs font-bold text-slate-900">
                      Target Role: <span className="text-blue-700">{jdAnalysis.jdSummary.detectedRole}</span>
                    </p>
                    {jdAnalysis.jdSummary.coreFocus?.length > 0 && (
                      <ul className="space-y-0.5 text-[11px] text-slate-600 list-disc pl-4">
                        {jdAnalysis.jdSummary.coreFocus.map((item, idx) => (
                          <li key={idx}>{item}</li>
                        ))}
                      </ul>
                    )}
                    <p className="text-[10px] text-emerald-700 font-medium">
                      ✓ Company details & HR fluff skipped — focused only on job skills & work
                    </p>
                  </div>
                )}

                {jdAnalysis.matchedKeywords?.length > 0 && (
                  <div>
                    <span className="text-[10.5px] font-bold text-emerald-800 uppercase tracking-wider block mb-1">
                      Already Matched ({jdAnalysis.matchedKeywords.length}):
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {jdAnalysis.matchedKeywords.map((kw, idx) => (
                        <span key={idx} className="inline-flex items-center gap-1 text-[10.5px] bg-white border border-emerald-200 text-emerald-800 px-2 py-0.5 rounded-md font-medium">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                          <span>{kw}</span>
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {jdAnalysis.missingKeywords?.length > 0 && (
                  <div>
                    <span className="text-[10.5px] font-bold text-rose-700 uppercase tracking-wider block mb-1">
                      Missing from CV ({jdAnalysis.missingKeywords.length}):
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {jdAnalysis.missingKeywords.map((kw, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => handleInjectKeyword(kw)}
                          disabled={isAiProcessing}
                          className="inline-flex items-center gap-1 text-[10.5px] bg-white hover:bg-amber-100 border border-amber-300 text-amber-900 px-2 py-0.5 rounded-md font-medium transition cursor-pointer"
                          title="Click to add if you have this skill"
                        >
                          <span>+ {kw}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="bg-white/80 p-3 rounded-xl border border-amber-200/60">
                  <span className="text-[10.5px] font-bold text-slate-800 uppercase tracking-wider block mb-1.5">
                    Optimization Plan:
                  </span>
                  <ul className="space-y-1 text-[11px] text-slate-700 list-disc pl-4">
                    {jdAnalysis.optimizationPlan.map((stepText, idx) => (
                      <li key={idx}>{stepText}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {/* If Tailored ATS Result Exists, Show Before -> After Score Card */}
            {jdMatchResult && (
              <div className="p-4 bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-200 rounded-2xl shadow-2xs">
                <div className="flex items-center justify-between pb-3 border-b border-emerald-200/80">
                  <div className="flex items-center gap-2">
                    <Award className="w-5 h-5 text-emerald-600" />
                    <div>
                      <span className="text-xs font-bold text-slate-900 block">ATS Semantic Match</span>
                      <span className="text-[10px] text-emerald-700 font-medium">
                        {jdMatchResult.beforeScore ? `Improved from ${jdMatchResult.beforeScore}% → ${jdMatchResult.matchScore}%` : 'Ready for Top Enterprise ATS'}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-baseline gap-0.5 text-emerald-700">
                    <span className="text-2xl font-black">{jdMatchResult.matchScore}</span>
                    <span className="text-xs font-bold">%</span>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="w-full bg-emerald-200/60 h-2 rounded-full mt-3 overflow-hidden">
                  <div 
                    className="bg-emerald-600 h-full rounded-full transition-all duration-500"
                    style={{ width: `${jdMatchResult.matchScore}%` }}
                  />
                </div>

                {/* Matched Keywords */}
                {jdMatchResult.matchedKeywords && jdMatchResult.matchedKeywords.length > 0 && (
                  <div className="mt-3.5">
                    <span className="text-[10.5px] font-bold text-slate-700 uppercase tracking-wider block mb-1.5">
                      Matched High-Priority Keywords:
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {jdMatchResult.matchedKeywords.map((kw, idx) => (
                        <span key={idx} className="inline-flex items-center gap-1 text-[10.5px] bg-white border border-emerald-300 text-emerald-800 px-2 py-0.5 rounded-md font-medium shadow-2xs">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                          <span>{kw}</span>
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Missing Keywords (Click to Inject) */}
                {jdMatchResult.missingKeywords && jdMatchResult.missingKeywords.length > 0 && (
                  <div className="mt-3">
                    <span className="text-[10.5px] font-bold text-amber-700 uppercase tracking-wider block mb-1.5">
                      Missing JD Keywords (Click to Inject):
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {jdMatchResult.missingKeywords.map((kw, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => handleInjectKeyword(kw)}
                          disabled={isAiProcessing}
                          className="inline-flex items-center gap-1 text-[10.5px] bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-900 px-2 py-0.5 rounded-md font-medium shadow-2xs transition cursor-pointer"
                          title="Click to automatically inject into skills & bullets"
                        >
                          <span>+ {kw}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <p className="text-[11px] text-emerald-800 mt-3 bg-white/70 p-2.5 rounded-xl border border-emerald-200/60 leading-relaxed">
                  {jdMatchResult.explanation}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setZoomLevel(getFitZoomPercent());
                    setMobilePane('preview');
                  }}
                  className="md:hidden mt-2.5 w-full py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>View Tailored A4 Preview</span>
                </button>
              </div>
            )}

            <div className="space-y-2">
              <div className="flex items-center gap-2 text-emerald-700">
                <Target className="w-4 h-4" />
                <h3 className="font-bold text-xs uppercase tracking-wider text-slate-900">
                  Target Job Description (JD)
                </h3>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Paste the Job Description for your target role. AI will align your authentic experience and projects with JD keywords without inventing fake history.
              </p>

              <textarea
                rows={6}
                value={jdInputText}
                onChange={(e) => setJdInputText(e.target.value)}
                placeholder="Paste Job Description (JD) requirements here..."
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder-slate-400 outline-none focus:border-emerald-500 focus:bg-white resize-none"
              />
            </div>

            <button
              type="button"
              onClick={handleTailorToJd}
              disabled={!jdInputText.trim() || isAiProcessing}
              className={`w-full py-3 rounded-xl font-semibold text-xs text-white shadow-md flex items-center justify-center gap-2 transition cursor-pointer ${
                jdInputText.trim() && !isAiProcessing
                  ? 'bg-emerald-600 hover:bg-emerald-500'
                  : 'bg-slate-300 cursor-not-allowed'
              }`}
            >
              {isAiProcessing ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Aligning Resume with JD...</span>
                </>
              ) : (
                <>
                  <Wand2 className="w-4 h-4" />
                  <span>Tailor Resume for 95%+ ATS Match</span>
                </>
              )}
            </button>
          </div>
        )}
      </aside>

      {/* RIGHT PREVIEW CANVAS PANEL (60% width on desktop, toggled pane on mobile) */}
      <main className={`flex-col md:h-full overflow-hidden bg-slate-200/60 relative ${
        mobilePane === 'preview' ? 'flex flex-1 min-h-0' : 'hidden md:flex md:flex-1'
      }`}>
        {/* Floating Top Control Toolbar */}
        <div className="no-print sticky top-0 z-20 bg-white/95 backdrop-blur border-b border-slate-200 px-3 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-2 shadow-2xs">
          {/* Zoom Controls & Page Info */}
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setZoomLevel(prev => Math.max(40, prev - 10))}
              className="p-1.5 rounded-md hover:bg-slate-100 text-slate-600 transition cursor-pointer"
              title="Zoom Out"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <span className="text-xs font-mono font-semibold text-slate-700 w-10 sm:w-12 text-center">
              {zoomLevel}%
            </span>
            <button
              type="button"
              onClick={() => setZoomLevel(prev => Math.min(130, prev + 10))}
              className="p-1.5 rounded-md hover:bg-slate-100 text-slate-600 transition cursor-pointer"
              title="Zoom In"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setZoomLevel(getFitZoomPercent())}
              className="text-[11px] text-slate-500 hover:text-slate-800 font-medium px-2 py-0.5 rounded bg-slate-100 hover:bg-slate-200 transition cursor-pointer"
            >
              Fit
            </button>

            <span className="text-slate-300 mx-1">|</span>

            {/* Strict 1-Page vs Max 2-Page Cap Switcher */}
            <div className="flex items-center bg-slate-100 p-0.5 rounded-lg border border-slate-200">
              <button
                type="button"
                onClick={() => setPageMode(1)}
                className={`px-2 py-1 text-xs font-semibold rounded-md transition cursor-pointer flex items-center gap-1 whitespace-nowrap shrink-0 ${
                  pageMode === 1
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
                title="Strict 1-Page Mode (Auto-Fit for Freshers & High Impact)"
              >
                <span>Strict 1-Page</span>
                <span className={`text-[9.5px] px-1 py-0.2 rounded font-mono ${pageMode === 1 ? 'bg-white/25 text-white' : 'bg-slate-200 text-slate-600'}`}>
                  Fresher
                </span>
              </button>
              <button
                type="button"
                onClick={() => setPageMode(2)}
                className={`px-2 py-1 text-xs font-semibold rounded-md transition cursor-pointer flex items-center gap-1 whitespace-nowrap shrink-0 ${
                  pageMode === 2
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
                title="Max 2-Page Cap (For Experienced Professionals)"
              >
                <span>Max 2-Page</span>
                <span className={`text-[9.5px] px-1 py-0.2 rounded font-mono ${pageMode === 2 ? 'bg-white/25 text-white' : 'bg-slate-200 text-slate-600'}`}>
                  Pro
                </span>
              </button>
            </div>

            {/* Dynamic Auto-Fit Indicator */}
            {autoFitTokens.fontScale < 1 && (
              <span className="hidden sm:inline-flex text-[10.5px] font-mono font-medium text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2 py-0.5 rounded-full items-center gap-1 whitespace-nowrap shrink-0">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                <span>Auto-Fit: {Math.round(autoFitTokens.fontScale * 100)}%</span>
              </span>
            )}
          </div>

          {/* Single Download Button (opens Exact Download Preview for PDF & DOCX) */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleOpenDownloadPreview}
              disabled={isExportingPdf || isExportingDocx}
              className="bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold px-4 py-1.5 rounded-lg shadow-sm flex items-center gap-1.5 transition cursor-pointer disabled:opacity-50"
            >
              {(isExportingPdf || isExportingDocx) ? (
                <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <Download className="w-3.5 h-3.5" />
              )}
              <span>Download</span>
            </button>
          </div>
        </div>

        {/* Live Canvas Scroll Area (sized spacer prevents left clipping & keeps exact 794px A4 width on phones) */}
        <div className="flex-1 overflow-auto p-3 sm:p-8 flex justify-center items-start">
          <div
            style={{
              width: `${Math.round(794 * (zoomLevel / 100))}px`,
              height: `${Math.round(canvasHeightPx * (zoomLevel / 100))}px`,
              flexShrink: 0,
              position: 'relative'
            }}
          >
            <div
              style={{
                width: '794px',
                minWidth: '794px',
                transform: `scale(${zoomLevel / 100})`,
                transformOrigin: 'top left',
                transition: 'transform 0.15s ease-out'
              }}
            >
              <ResumeCanvas
                resume={liveDraftResume || resume}
                id="resume-document"
                accentColor={selectedAccent}
                fontFamily={selectedFont}
                nameColor={selectedNameColor}
                textColor={selectedTextColor}
                sidebarBgColor={selectedSidebarBg}
                mainBgColor={selectedMainBg}
                cardBgColor={selectedCardBg}
                templateId={selectedTemplate}
                autoFitTokens={effectiveAutoFitTokens}
                highlightedPaths={highlightedPaths}
              />
            </div>
          </div>
        </div>
      </main>

      {/* Exact Download Preview Modal with Live Font Size (- / +), Margins & 48h Pass Gate */}
      <DownloadPreviewModal
        isOpen={isPreviewOpen}
        onClose={() => setIsPreviewOpen(false)}
        onGoToManualEdit={() => {
          setIsPreviewOpen(false);
          setActiveTab('edit');
        }}
        onSwitchToTemplates={() => {
          setIsPreviewOpen(false);
          setActiveTab('templates');
          setMobilePane('editor');
        }}
        previewPages={previewPages}
        isGeneratingPreview={isGeneratingPreview}
        fontScale={effectiveAutoFitTokens.fontScale}
        lineHeight={effectiveAutoFitTokens.lineHeight}
        pagePaddingPx={effectiveAutoFitTokens.pagePaddingPx ?? 20}
        sidebarWidthPct={effectiveAutoFitTokens.sidebarWidthPct ?? 31}
        isTwoColumn={isTwoColumnTemplate}
        templateTier={getTemplateTier(activeTplObj)}
        pageMode={pageMode}
        onAdjustScale={(newFontScale, newLineHeight, newPagePaddingPx, newSidebarWidthPct) => {
          autoFitActiveRef.current = false;
          setManualScaleOverride({
            fontScale: newFontScale,
            lineHeight: newLineHeight,
            ...(newPagePaddingPx !== undefined ? { pagePaddingPx: newPagePaddingPx } : {}),
            ...(newSidebarWidthPct !== undefined ? { sidebarWidthPct: newSidebarWidthPct } : {})
          });
        }}
        onResetScale={() => {
          autoFitActiveRef.current = false;
          setManualScaleOverride(null);
        }}
        onSmartAutoFit={handleSmartAutoFit}
        onConfirmPdfDownload={handleExportPdf}
        onConfirmDocxDownload={handleExportDocx}
        isExportingPdf={isExportingPdf}
        isExportingDocx={isExportingDocx}
      />

    </div>
  );
}

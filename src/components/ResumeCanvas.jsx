import React from 'react';
import { Mail, Phone, MapPin, Globe, Code, ExternalLink, Award, BookOpen, Briefcase, GraduationCap, Sparkles } from 'lucide-react';
import { normalizeCvSchema } from '../utils/cvNormalizer.js';
import { TEMPLATES, getTemplateById } from '../data/templateCatalog.js';
import { resolveFontStyle, isDarkHex } from '../utils/resumeStyles.js';

export { TEMPLATES, getTemplateById };

function getBulletSymbol(style) {
  switch (style) {
    case 'circle': return '○';
    case 'hyphen': return '–';
    case 'arrow': return '▸';
    case 'diamond': return '◆';
    case 'disc':
    default: return '•';
  }
}

export default function ResumeCanvas({ 
  resume, 
  id = "resume-document", 
  accentColor = "#2563eb",
  fontFamily = "font-sans",
  nameColor = "",
  textColor = "",
  sidebarBgColor = "",
  mainBgColor = "",
  cardBgColor = "",
  templateId = "modern-executive",
  autoFitTokens = null,
  highlightedPaths = []
}) {
  if (!resume) return null;

  const cv = normalizeCvSchema(resume);
  const header = cv.header || {};
  const contact = cv.contact || {};
  const skills = Array.isArray(cv.skills) ? cv.skills : [];
  const itSkills = Array.isArray(cv.itSkills) ? cv.itSkills : [];
  const experiences = Array.isArray(cv.experiences) ? cv.experiences : [];
  const education = Array.isArray(cv.education) ? cv.education : [];
  const projects = Array.isArray(cv.projects) ? cv.projects : [];
  const certifications = Array.isArray(cv.certifications) ? cv.certifications : [];
  const languages = Array.isArray(cv.languages) ? cv.languages : [];
  const customSections = Array.isArray(cv.customSections) ? cv.customSections : [];

  const activeTemplate = templateId || cv.styleProfile?.templateId || 'modern-executive';
  const templateConfig = getTemplateById(activeTemplate);

  const activeAccent = accentColor || cv.styleProfile?.accentColor || templateConfig.accentColor || "#2563eb";
  const rawFont = fontFamily || cv.styleProfile?.fontFamily || templateConfig.fontFamily || "font-sans";
  const resolvedFont = resolveFontStyle(rawFont);
  const activeFont = resolvedFont.baseClass;
  const activeNameColor = nameColor || cv.styleProfile?.nameColor || "";
  const activeTextColor = textColor || cv.styleProfile?.textColor || "";
  const rawProjectStyle = cv.styleProfile?.projectBoxStyle;
  const projectStyleMode = typeof rawProjectStyle === 'string'
    ? rawProjectStyle
    : (rawProjectStyle === false ? 'minimal-accent' : 'square-grid');
  const projectGridClass = projectStyleMode === 'square-grid'
    ? 'grid grid-cols-1 sm:grid-cols-2 gap-2.5'
    : projectStyleMode === 'tabular'
    ? 'border border-slate-200 rounded-xl overflow-hidden divide-y divide-slate-200 bg-white'
    : projectStyleMode === 'rect-banner'
    ? 'space-y-2'
    : 'space-y-2.5';
  const projectCardClass = projectStyleMode === 'square-grid'
    ? 'p-2.5 bg-slate-50 border border-slate-200 rounded-xl break-inside-avoid'
    : projectStyleMode === 'rect-banner'
    ? 'p-2.5 px-3 bg-slate-50/90 border border-slate-200 border-l-4 rounded-xl break-inside-avoid'
    : projectStyleMode === 'tabular'
    ? 'p-2.5 px-3 break-inside-avoid hover:bg-slate-50/50'
    : 'border-l-2 pl-3 py-0.5 break-inside-avoid';
  const projectCardStyle = projectStyleMode === 'rect-banner'
    ? { borderLeftColor: activeAccent }
    : projectStyleMode === 'minimal-accent'
    ? { borderColor: activeAccent }
    : undefined;

  const canShowPhoto = Boolean(header.photo && header.showPhoto !== false);
  const resolvedPhotoShape = header.photoShape || templateConfig.defaultPhotoShape || 'circle';
  const photoShapeClass = resolvedPhotoShape === 'rounded' ? 'rounded-xl' : 'rounded-full';
  const renderPhotoAvatar = (sizeClass = 'w-20 h-20', extraClass = '') => {
    if (!canShowPhoto) return null;
    return (
      <img
        src={header.photo}
        alt={header.name || 'Candidate Photo'}
        className={`${sizeClass} object-cover shrink-0 border-2 shadow-xs ${photoShapeClass} ${extraClass}`}
        style={{ borderColor: activeAccent }}
      />
    );
  };

  const renderCustomSectionsBlock = () => {
    if (!customSections.length) return null;
    return customSections.map((sec, sIdx) => (
      <section key={sIdx} className="mb-3 break-inside-avoid">
        <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider border-b border-slate-200 pb-0.5 mb-1.5" style={{ borderColor: activeAccent }}>
          {sec.title}
        </h2>
        <ul className="space-y-0.5 text-[11px] text-slate-700 leading-snug">
          {(Array.isArray(sec.items) ? sec.items : []).map((item, iIdx) => (
            <li key={iIdx} className="flex items-start gap-1.5">
              <span className="shrink-0 font-bold select-none" style={{ color: activeAccent }}>•</span>
              <span className="flex-1">{item}</span>
            </li>
          ))}
        </ul>
      </section>
    ));
  };
  const activeSidebarBg = sidebarBgColor || cv.styleProfile?.sidebarBg || "";
  const activeMainBg = mainBgColor || cv.styleProfile?.mainBg || "";
  const activeCardBg = cardBgColor || cv.styleProfile?.cardBg || "";

  // Visual highlight helper for modified field paths
  const isPathHighlighted = (pathPrefix) => {
    if (!Array.isArray(highlightedPaths) || highlightedPaths.length === 0) return false;
    return highlightedPaths.some(p => p.startsWith(pathPrefix));
  };

  const getHighlightClass = (pathPrefix) => {
    return isPathHighlighted(pathPrefix)
      ? 'transition-all duration-700 bg-emerald-50/80 ring-2 ring-emerald-400/50 rounded-sm'
      : '';
  };

  // Helper for rendering interactive project hyperlinks
  const renderProjectLink = (proj) => {
    const url = proj.link || proj.url;
    if (!url) return null;
    const isPlayStore = url.includes('play.google.com');
    const isVercel = url.includes('vercel.app');
    const label = isPlayStore ? 'Play Store' : isVercel ? 'Live Demo' : 'Link';
    return (
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="text-[10px] text-blue-600 hover:text-blue-800 hover:underline inline-flex items-center gap-0.5 font-mono ml-2 font-medium shrink-0"
        onClick={e => e.stopPropagation()}
      >
        <span>{label}</span>
        <ExternalLink className="w-2.5 h-2.5 inline mt-[1.5px]" />
      </a>
    );
  };

  // Common A4 canvas dimensions & Auto-Fit Token Binding (locked at 794px so mobile never squishes into 6-7 pages)
  const a4CanvasStyle = {
    width: '794px',
    minWidth: '794px',
    maxWidth: '794px',
    minHeight: '1080px',
    boxSizing: 'border-box',
    fontFamily: resolvedFont.cssFamily,
    ...(activeTextColor ? { color: activeTextColor } : {}),
    ...(activeMainBg ? { backgroundColor: activeMainBg } : {}),
    '--font-scale': `${autoFitTokens?.fontScale || 1.0}`,
    '--line-height': `${autoFitTokens?.lineHeight || 1.35}`,
    '--section-spacing': `${autoFitTokens?.sectionSpacingPx || 14}px`,
    '--item-spacing': `${autoFitTokens?.itemSpacingPx || 8}px`,
    fontSize: `calc(1rem * var(--font-scale, 1.0))`,
    lineHeight: `var(--line-height, 1.35)`
  };

  // Dynamic scoped style override when user picks custom Text, Name, Column, Card Box colors OR scales font/spacing
  const customFontScale = autoFitTokens?.fontScale || 1.0;
  const customLineHeight = autoFitTokens?.lineHeight || 1.35;
  const customSidePaddingPx = autoFitTokens?.pagePaddingPx;
  const customSidebarWidthPct = autoFitTokens?.sidebarWidthPct;
  const hasCustomScale = Math.abs(customFontScale - 1.0) > 0.01 || Math.abs(customLineHeight - 1.35) > 0.02;
  const hasSideMarginOverride = typeof customSidePaddingPx === 'number';
  const hasSidebarWidthOverride = typeof customSidebarWidthPct === 'number';

  const renderCustomThemeCss = () => {
    const colDark = isDarkHex(activeSidebarBg);
    const mainDark = isDarkHex(activeMainBg);
    const cardDark = isDarkHex(activeCardBg);
    return (
      <style>{`
        #${id} p, #${id} li, #${id} span, #${id} a {
          overflow-wrap: anywhere;
          word-break: break-word;
        }
        #${id} div.rounded-lg, #${id} div.rounded-xl {
          box-sizing: border-box;
          overflow: hidden;
        }
        #${id} h1 {
          line-height: 1.15 !important;
        }
        #${id} h2, #${id} h3, #${id} h4 {
          line-height: 1.3 !important;
        }
        #${id} h2.border-b, #${id} h3.border-b, #${id} h2.border-b-2, #${id} h3.border-b-2 {
          padding-bottom: 5px !important;
        }
        #${id} span.rounded, #${id} span.rounded-md, #${id} span.rounded-full {
          display: inline-block !important;
          line-height: 1.3 !important;
          vertical-align: middle !important;
          padding-top: 2px !important;
          padding-bottom: 3px !important;
        }
        /* Keep desktop A4 responsive grid/header layout even on narrow mobile viewports (390px) */
        #${id} .sm\\:col-span-2 { grid-column: span 2 / span 2; }
        #${id} .sm\\:flex-row { flex-direction: row; }
        #${id} .sm\\:grid-cols-2 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        #${id} .sm\\:grid-cols-3 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
        #${id} .sm\\:items-baseline { align-items: baseline; }
        #${id} .sm\\:items-center { align-items: center; }
        #${id} .sm\\:items-end { align-items: flex-end; }
        #${id} .sm\\:justify-end { justify-content: flex-end; }
        #${id}.sm\\:p-7, #${id} .sm\\:p-7 { padding: 1.75rem; }
        #${id}.sm\\:p-8, #${id} .sm\\:p-8 { padding: 2rem; }
        #${id}.sm\\:p-9, #${id} .sm\\:p-9 { padding: 2.25rem; }
        #${id}.sm\\:p-10, #${id} .sm\\:p-10 { padding: 2.5rem; }
        #${id}.sm\\:p-11, #${id} .sm\\:p-11 { padding: 2.75rem; }
        #${id}.sm\\:p-12, #${id} .sm\\:p-12 { padding: 3rem; }
        #${id} .sm\\:px-5 { padding-left: 1.25rem; padding-right: 1.25rem; }
        #${id} .sm\\:px-6 { padding-left: 1.5rem; padding-right: 1.5rem; }
        #${id} .sm\\:text-sm { font-size: 0.875rem; line-height: 1.25rem; }
        #${id} .sm\\:text-base { font-size: 1rem; line-height: 1.5rem; }
        #${id} .sm\\:text-2xl { font-size: 1.5rem; line-height: 2rem; }
        #${id} .sm\\:text-3xl { font-size: 1.875rem; line-height: 2.25rem; }
        ${hasSidebarWidthOverride ? `
          #${id} aside {
            width: ${customSidebarWidthPct}% !important;
            min-width: 0 !important;
            flex-shrink: 0 !important;
          }
          #${id} main {
            flex: 1 1 0% !important;
            min-width: 0 !important;
          }
          #${id} .grid.grid-cols-12:has(> aside) {
            grid-template-columns: ${customSidebarWidthPct}% minmax(0, 1fr) !important;
          }
          #${id} .grid.grid-cols-12:has(> aside) > aside,
          #${id} .grid.grid-cols-12:has(> aside) > main {
            grid-column: span 1 / span 1 !important;
            width: 100% !important;
          }
        ` : ''}
        ${hasSideMarginOverride ? `
          #${id} main, #${id} aside {
            padding-left: ${customSidePaddingPx}px !important;
            padding-right: ${customSidePaddingPx}px !important;
          }
          #${id}.p-6, #${id}.p-7, #${id}.p-8, #${id}.p-10 {
            padding-left: ${customSidePaddingPx}px !important;
            padding-right: ${customSidePaddingPx}px !important;
          }
        ` : ''}
        ${hasCustomScale ? `
          #${id} p, #${id} li {
            font-size: calc(11.5px * ${customFontScale}) !important;
            line-height: ${customLineHeight} !important;
          }
          #${id} span:not(.rounded):not(.rounded-md):not(.rounded-full), #${id} a {
            font-size: calc(11px * ${customFontScale}) !important;
            line-height: ${customLineHeight} !important;
          }
          #${id} h1 {
            font-size: calc(25px * ${customFontScale}) !important;
          }
          #${id} h2, #${id} h3 {
            font-size: calc(11.5px * ${customFontScale}) !important;
          }
          #${id} section {
            margin-bottom: ${autoFitTokens?.sectionSpacingPx ?? Math.max(5, Math.round(12 * customFontScale))}px !important;
          }
          #${id} main, #${id} aside {
            gap: ${Math.max(7, Math.round(12 * customFontScale))}px !important;
          }
        ` : ''}
        ${activeMainBg ? `
          #${id}, #${id} main {
            background-color: ${activeMainBg} !important;
          }
          ${mainDark ? `
            #${id} main p, #${id} main li, #${id} main span, #${id} main h1, #${id} main h2 {
              color: #f1f5f9;
            }
          ` : ''}
        ` : ''}
        ${activeTextColor ? `
          #${id} p, #${id} li, #${id} div, #${id} span:not([style*="color"]) {
            color: ${activeTextColor};
          }
          #${id} aside[data-dark-col="true"] p,
          #${id} aside[data-dark-col="true"] span,
          #${id} aside[data-dark-col="true"] a,
          #${id} aside[data-dark-col="true"] div {
            color: #e2e8f0;
          }
        ` : ''}
        ${activeNameColor ? `
          #${id} h1 {
            color: ${activeNameColor} !important;
          }
        ` : ''}
        ${activeSidebarBg ? `
          #${id} aside {
            background-color: ${activeSidebarBg} !important;
            ${colDark ? 'color: #f8fafc !important;' : ''}
          }
          ${colDark ? `
            #${id} aside *:not(a) {
              color: #f1f5f9;
            }
          ` : ''}
        ` : ''}
        ${activeCardBg ? `
          #${id} div.rounded-lg,
          #${id} div.rounded-xl,
          #${id} header.rounded-xl {
            background-color: ${activeCardBg} !important;
            ${cardDark ? 'color: #f8fafc !important; border-color: rgba(255,255,255,0.18) !important;' : ''}
          }
          ${cardDark ? `
            #${id} div.rounded-lg *,
            #${id} div.rounded-xl *,
            #${id} header.rounded-xl * {
              color: #f1f5f9;
            }
          ` : ''}
        ` : ''}
      `}</style>
    );
  };

  // ========================================================
  // 1. CLASSIC IVY LEAGUE (Centred, Serif, Formal)
  // ========================================================
  if (activeTemplate === 'classic-ivy' || templateConfig.layout === 'classic-ivy') {
    return (
      <div
        id={id}
        className={`resume-canvas bg-white text-slate-900 shadow-xl mx-auto flex flex-col font-serif p-10 sm:p-12 transition-all duration-200 print:shadow-none print:m-0`}
        style={{ ...a4CanvasStyle, color: '#111827' }}
      >
      {renderCustomThemeCss()}
        <header className="text-center border-b pb-4 mb-4 flex flex-col items-center" style={{ borderColor: '#d1d5db' }}>
          {renderPhotoAvatar('w-20 h-20', 'mb-2.5')}
          <h1 className="text-2xl sm:text-3xl font-bold tracking-wide uppercase text-slate-950">
            {header.name || "Candidate Name"}
          </h1>
          {header.title && (
            <p className="text-xs sm:text-sm italic font-medium mt-1 text-slate-700 tracking-wider">
              {header.title}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 mt-2 text-[11px] text-slate-600 font-sans">
            {contact.location && <span>{contact.location}</span>}
            {contact.phone && <span>• {contact.phone}</span>}
            {contact.email && (
              <span>• <a href={`mailto:${contact.email}`} className="text-slate-800 hover:underline">{contact.email}</a></span>
            )}
            {contact.linkedin && (
              <span>• <a href={contact.linkedin} target="_blank" rel="noreferrer" className="text-slate-800 hover:underline">{contact.linkedin.replace(/^https?:\/\/(www\.)?linkedin\.com\/in\//i, 'linkedin/')}</a></span>
            )}
            {contact.github && (
              <span>• <a href={contact.github} target="_blank" rel="noreferrer" className="text-slate-800 hover:underline">{contact.github.replace(/^https?:\/\/(www\.)?github\.com\//i, 'github/')}</a></span>
            )}
          </div>
        </header>

        {header.summary && (
          <section className="mb-4">
            <h2 className="text-xs font-bold uppercase tracking-widest border-b pb-1 mb-1.5 text-slate-900" style={{ borderColor: '#9ca3af' }}>
              Professional Summary
            </h2>
            <p className="text-xs text-slate-800 leading-relaxed text-justify font-sans">
              {header.summary}
            </p>
          </section>
        )}

        {education.length > 0 && (
          <section className="mb-4">
            <h2 className="text-xs font-bold uppercase tracking-widest border-b pb-1 mb-2 text-slate-900" style={{ borderColor: '#9ca3af' }}>
              Education
            </h2>
            <div className="space-y-2">
              {education.map((edu, idx) => (
                <div key={idx} className="text-xs break-inside-avoid">
                  <div className="flex justify-between items-baseline font-bold text-slate-900">
                    <span>{edu.institution || "University"}</span>
                    <span className="text-[11px] font-normal italic text-slate-600">{edu.year}</span>
                  </div>
                  <div className="flex justify-between items-baseline text-[11.5px] italic text-slate-800 font-sans">
                    <span>{edu.degree}</span>
                    {edu.grade && <span className="text-[10.5px] font-mono not-italic text-slate-600">{edu.grade}</span>}
                  </div>
                  {edu.details && <p className="text-[11px] text-slate-600 font-sans mt-0.5">{edu.details}</p>}
                </div>
              ))}
            </div>
          </section>
        )}

        {experiences.length > 0 && (
          <section className="mb-4">
            <h2 className="text-xs font-bold uppercase tracking-widest border-b pb-1 mb-2.5 text-slate-900" style={{ borderColor: '#9ca3af' }}>
              Experience
            </h2>
            <div className="space-y-3.5">
              {experiences.map((exp, expIdx) => (
                <div key={exp.id || expIdx}>
                  <div className="flex justify-between items-baseline">
                    <span className="text-xs font-bold text-slate-900">{exp.company}</span>
                    <span className="text-[11px] italic text-slate-600">{exp.period}</span>
                  </div>
                  <div className="flex justify-between items-baseline text-[11.5px] italic text-slate-700 font-sans mb-1">
                    <span>{exp.role}</span>
                    {exp.location && <span className="text-[10.5px] not-italic text-slate-500">{exp.location}</span>}
                  </div>

                  {Array.isArray(exp.bullets) && exp.bullets.length > 0 && (
                    <ul className="space-y-1 text-xs text-slate-800 font-sans leading-relaxed">
                      {exp.bullets.map((b, bIdx) => (
                        <li key={bIdx} className="flex items-start gap-1.5">
                          <span className="shrink-0 text-slate-400 font-bold select-none">•</span>
                          <span className="flex-1">{b}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {projects.length > 0 && (
          <section className="mb-4">
            <h2 className="text-xs font-bold uppercase tracking-widest border-b pb-1 mb-2 text-slate-900" style={{ borderColor: '#9ca3af' }}>
              Projects
            </h2>
            <div className="space-y-2">
              {projects.map((proj, idx) => (
                <div key={idx} className="text-xs font-sans">
                  <div className="flex items-baseline justify-between">
                    <div className="flex items-center flex-wrap">
                      <span className="font-bold text-slate-900 font-serif">{proj.title}</span>
                      {renderProjectLink(proj)}
                    </div>
                    {proj.tech && <span className="text-[10.5px] text-slate-500 italic">{proj.tech}</span>}
                  </div>
                  {Array.isArray(proj.bullets) && proj.bullets.length > 0 ? (
                    <ul className="space-y-0.5 mt-1 text-[11px] text-slate-700 leading-snug">
                      {proj.bullets.map((b, bIdx) => (
                        <li key={bIdx} className="flex items-start gap-1.5">
                          <span className="shrink-0 text-slate-400 font-bold select-none">•</span>
                          <span className="flex-1">{b}</span>
                        </li>
                      ))}
                    </ul>
                  ) : proj.description ? (
                    <p className="text-[11px] text-slate-700 mt-0.5 leading-snug">{proj.description}</p>
                  ) : null}
                </div>
              ))}
            </div>
          </section>
        )}

        {(skills.length > 0 || itSkills.length > 0) && (
          <section className="mb-3 font-sans">
            <h2 className="text-xs font-bold uppercase tracking-widest border-b pb-1 mb-1.5 font-serif text-slate-900" style={{ borderColor: '#9ca3af' }}>
              Skills &amp; Expertise
            </h2>
            {skills.length > 0 && (
              <p className="text-xs text-slate-800 leading-relaxed">
                <span className="font-bold">Core Competencies: </span>
                {skills.join(' • ')}
              </p>
            )}
            {itSkills.length > 0 && (
              <p className="text-xs text-slate-800 leading-relaxed mt-1">
                <span className="font-bold">IT &amp; Technical Tools: </span>
                {itSkills.join(' • ')}
              </p>
            )}
          </section>
        )}

        {(certifications.length > 0 || languages.length > 0) && (
          <section className="font-sans text-xs text-slate-800">
            <h2 className="text-xs font-bold uppercase tracking-widest border-b pb-1 mb-1.5 font-serif text-slate-900" style={{ borderColor: '#9ca3af' }}>
              Additional Information
            </h2>
            {certifications.length > 0 && (
              <p className="mb-1">
                <span className="font-bold">Certifications: </span>
                {certifications.map(c => typeof c === 'string' ? c : c.name).join(', ')}
              </p>
            )}
            {languages.length > 0 && (
              <p>
                <span className="font-bold">Languages: </span>
                {languages.map(l => `${l.name} (${l.level || 'Fluent'})`).join(', ')}
              </p>
            )}
          </section>
        )}
        {renderCustomSectionsBlock()}
      </div>
    );
  }

  // ========================================================
  // 2. TECH MINIMALIST (Modern Tech / Engineering)
  // ========================================================
  if (activeTemplate === 'tech-minimal' || templateConfig.layout === 'tech-minimal') {
    return (
      <div
        id={id}
        className={`resume-canvas bg-white text-slate-900 shadow-xl mx-auto flex flex-col ${activeFont} p-8 sm:p-10 transition-all duration-200 print:shadow-none print:m-0`}
        style={a4CanvasStyle}
      >
      {renderCustomThemeCss()}
        <header className="flex flex-col sm:flex-row sm:items-end justify-between border-b pb-3.5 mb-4 gap-3" style={{ borderColor: '#e2e8f0' }}>
          <div className="flex items-center gap-3.5">
            {templateConfig.photoPosition === 'header-left' && renderPhotoAvatar('w-16 h-16')}
            <div>
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900">
                {header.name || "Candidate Name"}
              </h1>
              {header.title && (
                <p className="text-xs sm:text-sm font-semibold tracking-wide mt-1" style={{ color: activeAccent }}>
                  {header.title}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex flex-col sm:items-end text-xs text-slate-600 gap-0.5">
              {contact.email && <span>{contact.email}</span>}
              <div className="flex items-center gap-2 text-[11px] text-slate-500">
                {contact.phone && <span>{contact.phone}</span>}
                {contact.location && <span>• {contact.location}</span>}
              </div>
              <div className="flex items-center gap-2 text-[10.5px] font-mono mt-0.5" style={{ color: activeAccent }}>
                {contact.github && <span>{contact.github.replace(/^https?:\/\//i, '')}</span>}
                {contact.linkedin && <span>• {contact.linkedin.replace(/^https?:\/\/(www\.)?linkedin\.com\/in\//i, 'in/')}</span>}
              </div>
            </div>
            {templateConfig.photoPosition !== 'header-left' && renderPhotoAvatar('w-16 h-16')}
          </div>
        </header>

        {header.summary && (
          <section className="mb-4">
            <p className="text-xs text-slate-700 leading-relaxed">
              {header.summary}
            </p>
          </section>
        )}

        {skills.length > 0 && (
          <section className="mb-4">
            <h2 className="text-[11px] font-mono font-bold uppercase tracking-widest text-slate-500 mb-2">
              // Technical Arsenal & Skills
            </h2>
            <div className="flex flex-wrap gap-1.5">
              {skills.map((s, idx) => (
                <span
                  key={idx}
                  className="bg-slate-50 border border-slate-200 text-slate-800 text-[11px] font-mono px-2 py-0.5 rounded"
                >
                  {s}
                </span>
              ))}
            </div>
          </section>
        )}

        {experiences.length > 0 && (
          <section className="mb-4">
            <h2 className="text-[11px] font-mono font-bold uppercase tracking-widest text-slate-500 mb-2.5">
              // Professional Experience
            </h2>
            <div className="space-y-3.5">
              {experiences.map((exp, expIdx) => (
                <div key={exp.id || expIdx}>
                  <div className="flex justify-between items-baseline">
                    <span className="text-xs font-bold text-slate-900">
                      {exp.role} <span className="font-normal text-slate-500">@ {exp.company}</span>
                    </span>
                    <span className="text-[10.5px] font-mono font-medium text-slate-500 whitespace-nowrap shrink-0">
                      {exp.period}
                    </span>
                  </div>

                  {Array.isArray(exp.bullets) && exp.bullets.length > 0 && (
                    <ul className="space-y-1 text-xs text-slate-700 leading-relaxed mt-1">
                      {exp.bullets.map((b, bIdx) => (
                        <li key={bIdx} className="flex items-start gap-1.5">
                          <span className="shrink-0 text-slate-400 font-bold select-none">•</span>
                          <span className="flex-1">{b}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {projects.length > 0 && (
          <section className="mb-4">
            <h2 className="text-[11px] font-mono font-bold uppercase tracking-widest text-slate-500 mb-2">
              // Technical Projects
            </h2>
            <div className={projectGridClass}>
              {projects.map((proj, idx) => {
                const isOddLastCard = projectGridClass.includes('grid-cols-2') && projects.length % 2 === 1 && idx === projects.length - 1;
                return (
                <div key={idx} className={`${projectCardClass}${isOddLastCard ? ' sm:col-span-2' : ''}`} style={projectCardStyle}>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-900">{proj.title}</span>
                    {renderProjectLink(proj)}
                  </div>
                  {proj.tech && <span className="text-[10px] font-mono text-slate-500 block mt-0.5">{proj.tech}</span>}
                  {Array.isArray(proj.bullets) && proj.bullets.length > 0 ? (
                    <ul className="space-y-0.5 mt-1 text-[11px] text-slate-600 leading-snug">
                      {proj.bullets.map((b, bIdx) => (
                        <li key={bIdx} className="flex items-start gap-1.5">
                          <span className="shrink-0 text-slate-400 font-bold select-none">•</span>
                          <span className="flex-1">{b}</span>
                        </li>
                      ))}
                    </ul>
                  ) : proj.description ? (
                    <p className="text-[11px] text-slate-600 mt-1 leading-snug">{proj.description}</p>
                  ) : null}
                </div>
                );
              })}
            </div>
          </section>
        )}

        {(education.length > 0 || certifications.length > 0) && (
          <section className="mb-3">
            <h2 className="text-[11px] font-mono font-bold uppercase tracking-widest text-slate-500 mb-1.5">
              // Education & Credentials
            </h2>
            <div className="flex flex-wrap justify-between gap-3 text-xs">
              {education.map((edu, idx) => (
                <div key={idx} className="text-slate-800">
                  <span className="font-bold">{edu.degree}</span>
                  <span className="text-slate-500 text-[11px]"> — {edu.institution} ({edu.year})</span>
                </div>
              ))}
              {certifications.length > 0 && (
                <div className="text-[11px] text-slate-600">
                  <span className="font-semibold text-slate-800">Certifications: </span>
                  {certifications.map(c => typeof c === 'string' ? c : c.name).join(', ')}
                </div>
              )}
            </div>
          </section>
        )}
      </div>
    );
  }

  // ========================================================
  // 3. COMPACT ATS PRO (Maximum Content Density)
  // ========================================================
  if (activeTemplate === 'compact-ats' || templateConfig.layout === 'compact-page') {
    return (
      <div
        id={id}
        className={`resume-canvas bg-white text-slate-900 shadow-xl mx-auto flex flex-col ${activeFont} p-6 sm:p-8 transition-all duration-200 print:shadow-none print:m-0`}
        style={a4CanvasStyle}
      >
      {renderCustomThemeCss()}
        <header className="border-b pb-2.5 mb-3 flex items-center justify-between gap-3" style={{ borderColor: activeAccent }}>
          {templateConfig.photoPosition === 'header-left' && renderPhotoAvatar('w-14 h-14')}
          <div className="flex-1 min-w-0">
            <div className="flex flex-col sm:flex-row sm:items-baseline justify-between">
              <h1 className="text-xl sm:text-2xl font-black uppercase text-slate-950 tracking-tight">
                {header.name || "Candidate Name"}
              </h1>
              {header.title && (
                <span className="text-xs font-bold" style={{ color: activeAccent }}>
                  {header.title}
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 mt-1 text-[11px] text-slate-600">
              {contact.phone && <span>{contact.phone}</span>}
              {contact.email && <span>• {contact.email}</span>}
              {contact.location && <span>• {contact.location}</span>}
              {contact.linkedin && <span>• {contact.linkedin.replace(/^https?:\/\/(www\.)?linkedin\.com\/in\//i, 'in/')}</span>}
              {contact.github && <span>• {contact.github.replace(/^https?:\/\/(www\.)?github\.com\//i, 'github/')}</span>}
            </div>
          </div>
          {templateConfig.photoPosition !== 'header-left' && renderPhotoAvatar('w-14 h-14')}
        </header>

        {header.summary && (
          <section className="mb-2.5">
            <h2 className="text-[11px] font-bold uppercase tracking-wider text-slate-900 border-b pb-0.5 mb-1" style={{ borderColor: '#cbd5e1' }}>
              Summary
            </h2>
            <p className="text-[11.5px] text-slate-700 leading-snug">
              {header.summary}
            </p>
          </section>
        )}

        {skills.length > 0 && (
          <section className="mb-2.5">
            <h2 className="text-[11px] font-bold uppercase tracking-wider text-slate-900 border-b pb-0.5 mb-1" style={{ borderColor: '#cbd5e1' }}>
              Core Skills
            </h2>
            <p className="text-[11px] text-slate-800 leading-tight">
              {skills.join('  |  ')}
            </p>
          </section>
        )}

        {experiences.length > 0 && (
          <section className="mb-3">
            <h2 className="text-[11px] font-bold uppercase tracking-wider text-slate-900 border-b pb-0.5 mb-1.5" style={{ borderColor: '#cbd5e1' }}>
              Experience
            </h2>
            <div className="space-y-2">
              {experiences.map((exp, expIdx) => (
                <div key={exp.id || expIdx}>
                  <div className="flex justify-between items-baseline text-xs">
                    <div>
                      <span className="font-bold text-slate-900">{exp.role}</span>
                      <span className="text-slate-600 font-semibold">, {exp.company}</span>
                      {exp.location && !(exp.company || '').toLowerCase().includes(exp.location.toLowerCase()) && <span className="text-slate-500 text-[10.5px]"> ({exp.location})</span>}
                    </div>
                    <span className="text-[10px] font-mono text-slate-500">{exp.period}</span>
                  </div>

                  {Array.isArray(exp.bullets) && exp.bullets.length > 0 && (
                    <ul className="space-y-0.5 text-[11px] text-slate-700 leading-snug mt-0.5">
                      {exp.bullets.map((b, bIdx) => (
                        <li key={bIdx} className="flex items-start gap-1.5">
                          <span className="shrink-0 text-slate-400 font-bold select-none">•</span>
                          <span className="flex-1">{b}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {projects.length > 0 && (
          <section className="mb-2.5">
            <h2 className="text-[11px] font-bold uppercase tracking-wider text-slate-900 border-b pb-0.5 mb-1" style={{ borderColor: '#cbd5e1' }}>
              Key Projects
            </h2>
            <div className="space-y-1.5 text-[11px]">
              {projects.map((proj, idx) => (
                <div key={idx} className="mb-1">
                  <div className="flex items-baseline justify-between">
                    <div className="flex items-center flex-wrap">
                      <span className="font-bold text-slate-900">{proj.title}</span>
                      {renderProjectLink(proj)}
                    </div>
                    {proj.tech && <span className="text-slate-500 font-mono text-[10px]">[{proj.tech}]</span>}
                  </div>
                  {Array.isArray(proj.bullets) && proj.bullets.length > 0 ? (
                    <p className="text-slate-700 text-[10.5px] leading-tight mt-0.5">
                      {proj.bullets.join(' • ')}
                    </p>
                  ) : proj.description ? (
                    <p className="text-slate-700 text-[10.5px] leading-tight mt-0.5">{proj.description}</p>
                  ) : null}
                </div>
              ))}
            </div>
          </section>
        )}

        {education.length > 0 && (
          <section className="mb-2">
            <h2 className="text-[11px] font-bold uppercase tracking-wider text-slate-900 border-b pb-0.5 mb-1" style={{ borderColor: '#cbd5e1' }}>
              Education
            </h2>
            <div className="space-y-1 text-[11px]">
              {education.map((edu, idx) => (
                <div key={idx} className="flex justify-between items-baseline">
                  <div>
                    <span className="font-bold text-slate-900">{edu.degree}</span>
                    <span className="text-slate-600"> — {edu.institution}</span>
                    {edu.grade && <span className="text-slate-500 text-[10px]"> ({edu.grade})</span>}
                  </div>
                  <span className="text-[10px] font-mono text-slate-500">{edu.year}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {(certifications.length > 0 || languages.length > 0) && (
          <section className="text-[10.5px] text-slate-600">
            {certifications.length > 0 && (
              <p><span className="font-bold text-slate-800">Certifications: </span>{certifications.map(c => typeof c === 'string' ? c : c.name).join(', ')}</p>
            )}
            {languages.length > 0 && (
              <p className="mt-0.5"><span className="font-bold text-slate-800">Languages: </span>{languages.map(l => `${l.name} (${l.level || 'Fluent'})`).join(', ')}</p>
            )}
          </section>
        )}
        {renderCustomSectionsBlock()}
      </div>
    );
  }

  // ========================================================
  // 4. TWO-SIDED / DUAL-COLUMN FAMILY (8 Distinct Modern Structural Engines)
  // ========================================================
  const isTwoColLayout = [
    'two-column-left',
    'two-column-sidebar',
    'two-column-dark',
    'two-column-right',
    'two-column-right-dark',
    'banner-two-column',
    'two-column-bento',
    'two-column-header-span',
    'two-column-timeline',
    'two-column-nordic',
    'two-column-royal',
    'two-column-slate',
    'two-column-mint'
  ].includes(templateConfig.layout) || activeTemplate === 'two-column-pro';

  if (isTwoColLayout) {
    const bulletChar = getBulletSymbol(templateConfig.bulletStyle);
    const isDarkSidebar = activeSidebarBg
      ? isDarkHex(activeSidebarBg)
      : (templateConfig.layout === 'two-column-dark' || templateConfig.layout === 'two-column-right-dark');
    const isRightSidebar = templateConfig.layout === 'two-column-right' || templateConfig.layout === 'two-column-right-dark';
    const isBannerTop = templateConfig.layout === 'banner-two-column';
    const isHeaderSpan = templateConfig.layout === 'two-column-header-span';
    const isBentoCols = templateConfig.layout === 'two-column-bento';
    const isTimelineMain = templateConfig.layout === 'two-column-timeline';
    const hasTopFullHeader = isBannerTop || isHeaderSpan;

    const sectionPlacements = cv.styleProfile?.sectionPlacements || {};
    const isSidebarCustomSection = (sec) => {
      if (sec?.placement === 'sidebar') return true;
      if (sec?.placement === 'main') return false;
      const title = String(sec?.title || '').trim();
      const items = Array.isArray(sec?.items) ? sec.items : [];
      if (/personal|address|nationality|marital|dob|birth|passport|visa|notice|relocat|declaration|hobb|interest|strength|soft\s*skill|volunteer|extracurricular|position|client|hired|domain|industr|subject|licen[cs]e|registration|membership|affiliat|court|portal|ats/i.test(title)) {
        return true;
      }
      if (/achievement|award|project|publication|patent|research|workshop|case\s*stud|rotation|responsibilit|deliverable/i.test(title)) {
        return false;
      }
      return items.length >= 2 && items.every(i => String(i || '').trim().length < 42);
    };
    const sidebarCustomSections = customSections.filter(isSidebarCustomSection);
    const mainCustomSections = customSections.filter(sec => !isSidebarCustomSection(sec));

    // Cleanly extract social handles so empty base URLs like "github.com/" never render
    const cleanLinkedinHandle = contact.linkedin
      ? contact.linkedin.replace(/^https?:\/\/(www\.|[a-z]{2}\.)?linkedin\.com\/in\//i, 'in/').replace(/\/+$/, '')
      : '';
    const rawGithubHandle = contact.github
      ? contact.github.replace(/^(?:https?:\/\/)?(?:www\.)?github\.com\/?/i, '').replace(/\/+$/, '')
      : '';
    const cleanGithubLabel = rawGithubHandle ? `github.com/${rawGithubHandle}` : '';
    const portfolioUrl = contact.website || contact.portfolio || '';
    const cleanPortfolioLabel = portfolioUrl
      ? portfolioUrl.replace(/^https?:\/\//i, '').replace(/\/+$/, '')
      : '';

    const sidebarText = isDarkSidebar ? 'text-slate-200' : 'text-slate-600';
    const sidebarHeadingColor = isDarkSidebar ? '#93c5fd' : activeAccent;
    const sidebarBorderColor = isDarkSidebar ? 'rgba(255,255,255,0.16)' : `${activeAccent}33`;
    const sidebarBgStyle = activeSidebarBg
      ? { backgroundColor: activeSidebarBg }
      : isDarkSidebar
      ? { backgroundColor: '#0f172a' }
      : isBentoCols
      ? { backgroundColor: '#f1f5f9' }
      : { backgroundColor: `${activeAccent}08` };

    const cardBoxClass = isBentoCols
      ? 'p-3 bg-white border border-slate-200/90 rounded-xl shadow-2xs break-inside-avoid'
      : '';

    const renderSidebarContent = () => (
      <>
        {canShowPhoto && !hasTopFullHeader && (
          <div className="flex justify-center pb-1">
            {renderPhotoAvatar('w-24 h-24')}
          </div>
        )}
        {!hasTopFullHeader && (
          <section className={`break-inside-avoid ${cardBoxClass}`}>
            <h3
              className="text-[11px] font-bold tracking-widest uppercase border-b pb-1 mb-2"
              style={{ color: sidebarHeadingColor, borderColor: sidebarBorderColor }}
            >
              Contact
            </h3>
            <div className={`flex flex-col gap-1.5 text-[11.5px] leading-snug font-medium ${sidebarText}`}>
              {contact.email && (
                <div className="flex items-start gap-2 break-words">
                  <Mail className="w-[1em] h-[1em] shrink-0 mt-[0.16em]" style={{ color: sidebarHeadingColor }} />
                  <a href={`mailto:${contact.email}`} className="hover:underline break-words">{contact.email}</a>
                </div>
              )}
              {contact.phone && (
                <div className="flex items-start gap-2">
                  <Phone className="w-[1em] h-[1em] shrink-0 mt-[0.16em]" style={{ color: sidebarHeadingColor }} />
                  <span>{contact.phone}</span>
                </div>
              )}
              {contact.location && (
                <div className="flex items-start gap-2">
                  <MapPin className="w-[1em] h-[1em] shrink-0 mt-[0.16em]" style={{ color: sidebarHeadingColor }} />
                  <span>{contact.location}</span>
                </div>
              )}
              {cleanLinkedinHandle && (
                <div className="flex items-start gap-2 break-words">
                  <Globe className="w-[1em] h-[1em] shrink-0 mt-[0.16em]" style={{ color: sidebarHeadingColor }} />
                  <a href={contact.linkedin} target="_blank" rel="noreferrer" className="hover:underline">
                    {cleanLinkedinHandle}
                  </a>
                </div>
              )}
              {cleanGithubLabel && (
                <div className="flex items-start gap-2 break-words">
                  <Code className="w-[1em] h-[1em] shrink-0 mt-[0.16em]" style={{ color: sidebarHeadingColor }} />
                  <a href={contact.github} target="_blank" rel="noreferrer" className="hover:underline">
                    {cleanGithubLabel}
                  </a>
                </div>
              )}
              {cleanPortfolioLabel && (
                <div className="flex items-start gap-2 break-words">
                  <ExternalLink className="w-[1em] h-[1em] shrink-0 mt-[0.16em]" style={{ color: sidebarHeadingColor }} />
                  <a href={portfolioUrl} target="_blank" rel="noreferrer" className="hover:underline">
                    {cleanPortfolioLabel}
                  </a>
                </div>
              )}
            </div>
          </section>
        )}

        {skills.length > 0 && sectionPlacements.skills !== 'main' && (
          <section className={`break-inside-avoid ${getHighlightClass('skills')}`}>
            <h3
              className="text-[11px] font-bold tracking-widest uppercase border-b pb-1 mb-2"
              style={{ color: sidebarHeadingColor, borderColor: sidebarBorderColor }}
            >
              Core Competencies
            </h3>
            <ul className={`flex flex-col gap-1 text-[11px] leading-snug ${sidebarText}`}>
              {skills.map((s, idx) => (
                <li key={idx} className="flex items-start gap-1.5">
                  <span className="shrink-0 font-bold" style={{ color: sidebarHeadingColor }}>•</span>
                  <span className={isDarkSidebar ? 'text-slate-100' : 'text-slate-800'}>{s}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {itSkills.length > 0 && sectionPlacements.itSkills !== 'main' && (
          <section className={`break-inside-avoid ${getHighlightClass('itSkills')}`}>
            <h3
              className="text-[11px] font-bold tracking-widest uppercase border-b pb-1 mb-2"
              style={{ color: sidebarHeadingColor, borderColor: sidebarBorderColor }}
            >
              IT &amp; Technical Tools
            </h3>
            <p className={`text-[10.5px] leading-snug ${isDarkSidebar ? 'text-slate-200' : 'text-slate-700'}`}>
              {itSkills.join(' • ')}
            </p>
          </section>
        )}

        {education.length > 0 && sectionPlacements.education !== 'main' && (
          <section className={`break-inside-avoid ${cardBoxClass} ${getHighlightClass('education')}`}>
            <h3
              className="text-[11px] font-bold tracking-widest uppercase border-b pb-1 mb-2"
              style={{ color: sidebarHeadingColor, borderColor: sidebarBorderColor }}
            >
              Education
            </h3>
            <div className="flex flex-col gap-2.5">
              {education.map((edu, idx) => (
                <div key={idx} className="text-xs break-inside-avoid">
                  <span className={`font-bold block leading-tight ${isDarkSidebar ? 'text-white' : 'text-slate-900'}`}>{edu.degree}</span>
                  {edu.institution && <span className={`block text-[11px] mt-0.5 ${isDarkSidebar ? 'text-slate-300' : 'text-slate-600'}`}>{edu.institution}</span>}
                  {(edu.year || edu.grade) && (
                    <span className={`block text-[10.5px] mt-0.5 font-mono ${isDarkSidebar ? 'text-slate-400' : 'text-slate-500'}`}>
                      {[edu.year, edu.grade].filter(Boolean).join(" • ")}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {certifications.length > 0 && sectionPlacements.certifications !== 'main' && (
          <section className={`break-inside-avoid ${cardBoxClass}`}>
            <h3
              className="text-[11px] font-bold tracking-widest uppercase border-b pb-1 mb-2"
              style={{ color: sidebarHeadingColor, borderColor: sidebarBorderColor }}
            >
              Certifications
            </h3>
            <div className={`flex flex-col gap-1 text-xs ${sidebarText}`}>
              {certifications.map((c, idx) => (
                <div key={idx} className="flex items-start gap-1.5 text-[11px] leading-snug break-inside-avoid">
                  <span className="shrink-0">•</span>
                  <span>{typeof c === 'string' ? c : c.name || ''}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {languages.length > 0 && sectionPlacements.languages !== 'main' && (
          <section className="break-inside-avoid">
            <h3
              className="text-[11px] font-bold tracking-widest uppercase border-b pb-1 mb-2"
              style={{ color: sidebarHeadingColor, borderColor: sidebarBorderColor }}
            >
              Languages
            </h3>
            <p className={`text-[11px] leading-snug ${sidebarText}`}>
              {languages.map(l => `${l.name}${l.level ? ` (${l.level})` : ''}`).join(' • ')}
            </p>
          </section>
        )}

        {projects.length > 0 && sectionPlacements.projects === 'sidebar' && (
          <section className={`break-inside-avoid ${cardBoxClass} ${getHighlightClass('projects')}`}>
            <h3
              className="text-[11px] font-bold tracking-widest uppercase border-b pb-1 mb-2"
              style={{ color: sidebarHeadingColor, borderColor: sidebarBorderColor }}
            >
              Key Projects
            </h3>
            <div className="flex flex-col gap-2">
              {projects.map((proj, idx) => (
                <div key={idx} className="text-[10.5px] leading-snug break-inside-avoid">
                  <span className={`font-bold block ${isDarkSidebar ? 'text-white' : 'text-slate-900'}`}>{proj.title}</span>
                  {proj.tech && <span className="text-[9.5px] font-mono block" style={{ color: sidebarHeadingColor }}>{proj.tech}</span>}
                  {Array.isArray(proj.bullets) && proj.bullets.length > 0 ? (
                    <ul className={`mt-0.5 space-y-0.5 ${sidebarText}`}>
                      {proj.bullets.map((b, bIdx) => (
                        <li key={bIdx} className="flex items-start gap-1">
                          <span className="shrink-0">•</span>
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  ) : proj.description ? (
                    <p className={`mt-0.5 ${sidebarText}`}>{proj.description}</p>
                  ) : null}
                </div>
              ))}
            </div>
          </section>
        )}

        {sidebarCustomSections.map((sec, sIdx) => (
          <section key={sIdx} className={`break-inside-avoid ${cardBoxClass}`}>
            <h3
              className="text-[11px] font-bold tracking-widest uppercase border-b pb-1 mb-2"
              style={{ color: sidebarHeadingColor, borderColor: sidebarBorderColor }}
            >
              {sec.title}
            </h3>
            <ul className={`flex flex-col gap-1 text-[10.5px] leading-snug ${sidebarText}`}>
              {(Array.isArray(sec.items) ? sec.items : []).map((item, iIdx) => (
                <li key={iIdx} className="flex items-start gap-1.5">
                  <span className="shrink-0 font-bold" style={{ color: sidebarHeadingColor }}>•</span>
                  <span className={isDarkSidebar ? 'text-slate-100' : 'text-slate-800'}>{item}</span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </>
    );

    const renderMainBody = () => (
      <main className={`flex-1 ${isBentoCols ? 'px-4 py-5 sm:px-5 bg-slate-50/70' : 'px-5 py-5 sm:px-6 bg-white'} flex flex-col gap-3.5 text-left`}>
        {!hasTopFullHeader && (
          <header className="border-b border-slate-200 pb-2.5">
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-950 uppercase leading-none">
              {header.name || "Candidate Name"}
            </h1>
            {header.title && (
              <p className="text-sm font-bold mt-1 tracking-wide" style={{ color: activeAccent }}>
                {header.title}
              </p>
            )}
          </header>
        )}

        {header.summary && (
          <section className={`break-inside-avoid ${isBentoCols ? 'p-3.5 bg-white border border-slate-200/90 rounded-xl shadow-2xs' : ''} ${getHighlightClass('header.summary')}`}>
            <h2 className="text-xs font-bold text-slate-950 uppercase tracking-wider border-b border-slate-200 pb-1 mb-1.5">
              Executive Profile
            </h2>
            <p className="text-[11.5px] text-slate-700 leading-snug text-justify">
              {header.summary}
            </p>
          </section>
        )}

        {experiences.length > 0 && (
          <section className={`${isBentoCols ? 'p-3.5 bg-white border border-slate-200/90 rounded-xl shadow-2xs' : ''} ${getHighlightClass('experiences')}`}>
            <h2 className="text-xs font-bold text-slate-950 uppercase tracking-wider border-b border-slate-200 pb-1 mb-2">
              Professional Experience
            </h2>
            <div className="flex flex-col gap-2.5">
              {experiences.map((exp, expIdx) => (
                <div
                  key={exp.id || expIdx}
                  className={`${isTimelineMain ? 'pl-3.5 border-l-2 relative' : ''}`}
                  style={isTimelineMain ? { borderColor: `${activeAccent}55` } : undefined}
                >
                  {isTimelineMain && (
                    <span className="w-2 h-2 rounded-full absolute -left-[5px] top-[0.42em]" style={{ backgroundColor: activeAccent }} />
                  )}
                  <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-0.5 break-inside-avoid">
                    <div className="flex flex-wrap items-baseline gap-x-1.5">
                      <span className="text-[12px] font-bold text-slate-900">{String(exp.role || '').trim()}</span>
                      {exp.company && <span className="text-[11.5px] font-semibold text-slate-600">— {String(exp.company || '').trim()}</span>}
                      {exp.location && !(exp.company || '').toLowerCase().includes(String(exp.location || '').trim().toLowerCase()) && <span className="text-[11px] text-slate-500">({String(exp.location || '').trim()})</span>}
                    </div>
                    <span className="text-[10px] font-mono font-semibold text-slate-500 whitespace-nowrap shrink-0">
                      {exp.period}
                    </span>
                  </div>

                  {Array.isArray(exp.bullets) && exp.bullets.length > 0 && (
                    <ul className="space-y-0.5 text-[11.5px] text-slate-700 leading-snug mt-0.5">
                      {exp.bullets.map((b, bIdx) => (
                        <li key={bIdx} className="flex items-start gap-1.5">
                          <span className="shrink-0 text-slate-400 font-bold select-none">{bulletChar}</span>
                          <span className="flex-1">{b}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {projects.length > 0 && sectionPlacements.projects !== 'sidebar' && (
          <section className={getHighlightClass('projects')}>
            <h2 className="text-xs font-bold text-slate-950 uppercase tracking-wider border-b border-slate-200 pb-1 mb-2">
              Key Projects
            </h2>
            <div className={projectGridClass}>
              {projects.map((proj, idx) => {
                const isOddLastCard = projectGridClass.includes('grid-cols-2') && projects.length % 2 === 1 && idx === projects.length - 1;
                return (
                <div key={idx} className={`${projectCardClass}${isOddLastCard ? ' sm:col-span-2' : ''}`} style={projectCardStyle}>
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[11.5px] font-bold text-slate-900 leading-tight">{proj.title}</span>
                    {renderProjectLink(proj)}
                  </div>
                  {proj.tech && <span className="text-[9.5px] font-mono block mt-0.5" style={{ color: activeAccent }}>{proj.tech}</span>}
                  {Array.isArray(proj.bullets) && proj.bullets.length > 0 ? (
                    <ul className="space-y-0.5 mt-1 text-[10.5px] text-slate-600 leading-snug">
                      {proj.bullets.map((b, bIdx) => (
                        <li key={bIdx} className="flex items-start gap-1.5">
                          <span className="shrink-0 text-slate-400 font-bold select-none">•</span>
                          <span className="flex-1">{b}</span>
                        </li>
                      ))}
                    </ul>
                  ) : proj.description ? (
                    <p className="text-[10.5px] text-slate-600 mt-1 leading-snug">{proj.description}</p>
                  ) : null}
                </div>
                );
              })}
            </div>
          </section>
        )}

        {sectionPlacements.skills === 'main' && skills.length > 0 && (
          <section className={`break-inside-avoid ${getHighlightClass('skills')}`}>
            <h2 className="text-xs font-bold text-slate-950 uppercase tracking-wider border-b border-slate-200 pb-1 mb-2">
              Core Competencies
            </h2>
            <p className="text-[11px] text-slate-700 leading-snug">{skills.join(' • ')}</p>
          </section>
        )}

        {sectionPlacements.itSkills === 'main' && itSkills.length > 0 && (
          <section className={`break-inside-avoid ${getHighlightClass('itSkills')}`}>
            <h2 className="text-xs font-bold text-slate-950 uppercase tracking-wider border-b border-slate-200 pb-1 mb-2">
              IT &amp; Technical Tools
            </h2>
            <p className="text-[11px] text-slate-700 leading-snug">{itSkills.join(' • ')}</p>
          </section>
        )}

        {sectionPlacements.education === 'main' && education.length > 0 && (
          <section className={`break-inside-avoid ${getHighlightClass('education')}`}>
            <h2 className="text-xs font-bold text-slate-950 uppercase tracking-wider border-b border-slate-200 pb-1 mb-2">
              Education
            </h2>
            <div className="space-y-1.5">
              {education.map((edu, idx) => (
                <div key={idx} className="flex justify-between items-baseline text-xs break-inside-avoid">
                  <div>
                    <span className="font-bold text-slate-900">{edu.degree}</span>
                    {edu.institution && <span className="text-slate-600"> — {edu.institution}</span>}
                  </div>
                  {(edu.year || edu.grade) && (
                    <span className="text-[10px] font-mono text-slate-500 shrink-0">{[edu.year, edu.grade].filter(Boolean).join(' • ')}</span>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {sectionPlacements.certifications === 'main' && certifications.length > 0 && (
          <section className="break-inside-avoid">
            <h2 className="text-xs font-bold text-slate-950 uppercase tracking-wider border-b border-slate-200 pb-1 mb-2">
              Certifications
            </h2>
            <p className="text-[11px] text-slate-700 leading-snug">
              {certifications.map(c => typeof c === 'string' ? c : c.name || '').filter(Boolean).join(' • ')}
            </p>
          </section>
        )}

        {sectionPlacements.languages === 'main' && languages.length > 0 && (
          <section className="break-inside-avoid">
            <h2 className="text-xs font-bold text-slate-950 uppercase tracking-wider border-b border-slate-200 pb-1 mb-2">
              Languages
            </h2>
            <p className="text-[11px] text-slate-700 leading-snug">
              {languages.map(l => `${l.name}${l.level ? ` (${l.level})` : ''}`).join(' • ')}
            </p>
          </section>
        )}

        {mainCustomSections.length > 0 && mainCustomSections.map((sec, sIdx) => (
          <section key={sIdx} className="break-inside-avoid">
            <h2 className="text-xs font-bold text-slate-950 uppercase tracking-wider border-b border-slate-200 pb-1 mb-2">
              {sec.title}
            </h2>
            <ul className="space-y-1 text-[11px] text-slate-700 leading-snug">
              {(Array.isArray(sec.items) ? sec.items : []).map((item, iIdx) => (
                <li key={iIdx} className="flex items-start gap-1.5">
                  <span className="shrink-0 font-bold select-none" style={{ color: activeAccent }}>•</span>
                  <span className="flex-1">{item}</span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </main>
    );

    if (isBannerTop || isHeaderSpan) {
      return (
        <div
          id={id}
          className={`resume-canvas bg-white text-slate-900 shadow-xl mx-auto flex flex-col text-left ${activeFont} transition-all duration-200 print:shadow-none print:m-0`}
          style={a4CanvasStyle}
        >
          {renderCustomThemeCss()}
          {isBannerTop ? (
            <header className="px-7 py-5 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3" style={{ backgroundColor: activeAccent }}>
              <div>
                <h1 className="text-2xl sm:text-3xl font-black tracking-tight uppercase leading-none">
                  {header.name || "Candidate Name"}
                </h1>
                {header.title && (
                  <p className="text-xs sm:text-sm font-semibold mt-1.5 text-white/90 tracking-wide">
                    {header.title}
                  </p>
                )}
              </div>
              <div className="flex flex-col sm:items-end text-[11px] text-white/90 gap-0.5 font-medium">
                {contact.email && <a href={`mailto:${contact.email}`} className="text-white hover:underline" style={{ color: '#ffffff' }}>{contact.email}</a>}
                {contact.phone && <span>{contact.phone}{contact.location ? ` • ${String(contact.location).trim()}` : ''}</span>}
                <div className="flex items-center gap-2 mt-0.5 font-mono text-[10px]">
                  {cleanLinkedinHandle && <a href={contact.linkedin} target="_blank" rel="noreferrer" className="text-white underline" style={{ color: '#ffffff' }}>LinkedIn</a>}
                  {cleanGithubLabel && <a href={contact.github} target="_blank" rel="noreferrer" className="text-white underline" style={{ color: '#ffffff' }}>GitHub</a>}
                  {cleanPortfolioLabel && <a href={contact.portfolio} target="_blank" rel="noreferrer" className="text-white underline" style={{ color: '#ffffff' }}>Portfolio</a>}
                </div>
              </div>
            </header>
          ) : (
            <header className="px-7 pt-6 pb-4 border-b-2 bg-white flex flex-col sm:flex-row sm:items-end justify-between gap-2" style={{ borderColor: activeAccent }}>
              <div>
                <h1 className="text-2xl sm:text-3xl font-black tracking-tight uppercase leading-none text-slate-950">
                  {header.name || "Candidate Name"}
                </h1>
                {header.title && (
                  <p className="text-xs sm:text-sm font-bold mt-1 tracking-wide" style={{ color: activeAccent }}>
                    {header.title}
                  </p>
                )}
              </div>
              <div className="flex flex-wrap sm:justify-end gap-x-3 gap-y-0.5 text-[11px] text-slate-600 font-medium">
                {contact.email && <a href={`mailto:${contact.email}`} className="hover:underline">{contact.email}</a>}
                {contact.phone && <span>• {contact.phone}</span>}
                {contact.location && <span>• {contact.location}</span>}
                {cleanLinkedinHandle && <a href={contact.linkedin} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline">• {cleanLinkedinHandle}</a>}
                {cleanGithubLabel && <a href={contact.github} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline">• {cleanGithubLabel}</a>}
              </div>
            </header>
          )}

          <div className={`flex ${isRightSidebar ? 'flex-row-reverse' : 'flex-row'} flex-1`}>
            <aside data-dark-col={isDarkSidebar ? "true" : "false"} className="w-[31%] min-w-[220px] px-4 py-5 flex flex-col gap-3.5 shrink-0 border-r border-slate-200" style={sidebarBgStyle}>
              {renderSidebarContent()}
            </aside>
            {renderMainBody()}
          </div>
        </div>
      );
    }

    return (
      <div
        id={id}
        className={`resume-canvas bg-white text-slate-900 shadow-xl mx-auto flex ${isRightSidebar ? 'flex-row-reverse' : 'flex-row'} text-left ${activeFont} transition-all duration-200 print:shadow-none print:m-0`}
        style={a4CanvasStyle}
      >
        {renderCustomThemeCss()}
        <aside
          data-dark-col={isDarkSidebar ? "true" : "false"}
          className={`w-[31%] min-w-[220px] px-4 py-5 sm:px-5 flex flex-col gap-4 shrink-0 ${
            isRightSidebar ? 'border-l border-slate-200' : isDarkSidebar ? '' : 'border-r border-slate-200'
          }`}
          style={sidebarBgStyle}
        >
          {renderSidebarContent()}
        </aside>
        {renderMainBody()}
      </div>
    );
  }

  // ========================================================
  // 4B. VERTICAL TIMELINE-RAIL SPLIT
  // ========================================================
  if (templateConfig.layout === 'timeline-split') {
    const bulletChar = getBulletSymbol(templateConfig.bulletStyle);
    return (
      <div
        id={id}
        className={`resume-canvas bg-white text-slate-900 shadow-xl mx-auto flex flex-col ${activeFont} p-8 sm:p-10 transition-all duration-200 print:shadow-none print:m-0`}
        style={a4CanvasStyle}
      >
      {renderCustomThemeCss()}
        <header className="border-b-2 pb-3.5 mb-4 flex flex-col sm:flex-row sm:items-end justify-between gap-3" style={{ borderColor: activeAccent }}>
          <div className="flex items-center gap-3.5">
            {templateConfig.photoPosition === 'header-left' && renderPhotoAvatar('w-16 h-16')}
            <div>
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-950 uppercase">
                {header.name || "Candidate Name"}
              </h1>
              {header.title && <p className="text-sm font-bold mt-0.5" style={{ color: activeAccent }}>{header.title}</p>}
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex flex-wrap sm:justify-end gap-x-3 gap-y-0.5 text-[11px] text-slate-600">
              {contact.email && <span>{contact.email}</span>}
              {contact.phone && <span>• {contact.phone}</span>}
              {contact.location && <span>• {contact.location}</span>}
              {contact.github && <a href={contact.github} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline">• GitHub</a>}
            </div>
            {templateConfig.photoPosition !== 'header-left' && renderPhotoAvatar('w-16 h-16')}
          </div>
        </header>

        {header.summary && (
          <section className={`mb-4 break-inside-avoid ${getHighlightClass('header.summary')}`}>
            <p className="text-xs text-slate-700 leading-relaxed pl-3 border-l-2" style={{ borderColor: activeAccent }}>
              {header.summary}
            </p>
          </section>
        )}

        {experiences.length > 0 && (
          <section className={`mb-4 ${getHighlightClass('experiences')}`}>
            <h2 className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: activeAccent }}>
              Career Timeline
            </h2>
            <div className="space-y-3.5">
              {experiences.map((exp, idx) => (
                <div key={exp.id || idx} className="flex gap-4 break-inside-avoid">
                  <div className="w-28 shrink-0 text-right pt-0.5">
                    <span className="text-[10.5px] font-mono font-semibold text-slate-500 block">{exp.period}</span>
                    {exp.location && <span className="text-[10px] text-slate-400 block">{exp.location}</span>}
                  </div>
                  <div className="flex-1 pl-4 border-l-2 relative pb-1" style={{ borderColor: `${activeAccent}44` }}>
                    <span className="w-2.5 h-2.5 rounded-full absolute -left-[6px] top-[0.38em] border-2 border-white" style={{ backgroundColor: activeAccent }} />
                    <div className="text-xs font-bold text-slate-900">
                      {exp.role} <span className="font-semibold text-slate-600">@ {exp.company}</span>
                    </div>
                    {Array.isArray(exp.bullets) && exp.bullets.length > 0 && (
                      <ul className="space-y-0.5 text-[11.5px] text-slate-700 mt-1">
                        {exp.bullets.map((b, bIdx) => (
                          <li key={bIdx} className="flex items-start gap-1.5">
                            <span className="text-slate-400 shrink-0">{bulletChar}</span>
                            <span>{b}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {projects.length > 0 && (
          <section className={`mb-4 ${getHighlightClass('projects')}`}>
            <h2 className="text-xs font-bold uppercase tracking-widest mb-2.5" style={{ color: activeAccent }}>
              Key Projects
            </h2>
            <div className={projectGridClass}>
              {projects.map((proj, idx) => {
                const isOddLastCard = projectGridClass.includes('grid-cols-2') && projects.length % 2 === 1 && idx === projects.length - 1;
                return (
                <div key={idx} className={`${projectCardClass}${isOddLastCard ? ' sm:col-span-2' : ''}`} style={projectCardStyle}>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-900">{proj.title}</span>
                    {renderProjectLink(proj)}
                  </div>
                  {proj.tech && <span className="text-[10px] font-mono block mt-0.5" style={{ color: activeAccent }}>{proj.tech}</span>}
                  <p className="text-[11px] text-slate-600 mt-1 leading-snug">
                    {Array.isArray(proj.bullets) && proj.bullets.length > 0 ? proj.bullets.join(' • ') : proj.description}
                  </p>
                </div>
                );
              })}
            </div>
          </section>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-200">
          {skills.length > 0 && (
            <section className={`break-inside-avoid ${getHighlightClass('skills')}`}>
              <h2 className="text-[11px] font-bold uppercase tracking-wider mb-1.5" style={{ color: activeAccent }}>Skills</h2>
              <p className="text-[11px] text-slate-700 leading-relaxed">{skills.join(' • ')}</p>
            </section>
          )}
          {education.length > 0 && (
            <section className={`break-inside-avoid ${getHighlightClass('education')}`}>
              <h2 className="text-[11px] font-bold uppercase tracking-wider mb-1.5" style={{ color: activeAccent }}>Education</h2>
              {education.map((edu, idx) => (
                <div key={idx} className="text-[11px] mb-1">
                  <span className="font-bold text-slate-900">{edu.degree}</span> — <span className="text-slate-600">{edu.institution}</span>
                  {edu.year && <span className="text-slate-400 font-mono text-[10px]"> ({edu.year})</span>}
                </div>
              ))}
            </section>
          )}
        </div>
      </div>
    );
  }

  // ========================================================
  // 4C. BENTO TECH & PRODUCT MAKER LAYOUT
  // ========================================================
  if (templateConfig.layout === 'bento-tech') {
    const bulletChar = getBulletSymbol(templateConfig.bulletStyle);
    return (
      <div
        id={id}
        className={`resume-canvas bg-white text-slate-900 shadow-xl mx-auto flex flex-col ${activeFont} p-7 sm:p-9 transition-all duration-200 print:shadow-none print:m-0`}
        style={a4CanvasStyle}
      >
      {renderCustomThemeCss()}
        {/* Bento Grid Header */}
        <header className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mb-4">
          <div className="sm:col-span-2 p-3.5 rounded-xl border border-slate-200 bg-slate-50/80 flex items-center gap-3.5">
            {templateConfig.photoPosition === 'header-left' && renderPhotoAvatar('w-16 h-16')}
            <div className="flex-1 min-w-0">
              <h1 className="text-2xl font-black tracking-tight text-slate-950">{header.name || "Candidate Name"}</h1>
              {header.title && <p className="text-xs font-mono font-bold mt-0.5" style={{ color: activeAccent }}>{header.title}</p>}
              {header.summary && <p className="text-[11px] text-slate-600 mt-1.5 leading-snug">{header.summary}</p>}
            </div>
            {templateConfig.photoPosition !== 'header-left' && renderPhotoAvatar('w-16 h-16')}
          </div>
          <div className="p-3 rounded-xl border text-[11px] flex flex-col justify-center gap-1 bg-white" style={{ borderColor: `${activeAccent}44` }}>
            {contact.email && <div className="truncate font-medium text-slate-800">{contact.email}</div>}
            {contact.phone && <div className="text-slate-600 font-mono text-[10.5px]">{contact.phone}</div>}
            {contact.location && <div className="text-slate-500 text-[10.5px]">{contact.location}</div>}
            <div className="flex flex-wrap gap-1.5 mt-1">
              {contact.github && (
                <a href={contact.github} target="_blank" rel="noreferrer" className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-900 text-white hover:opacity-90">
                  GitHub ↗
                </a>
              )}
              {contact.linkedin && (
                <a href={contact.linkedin} target="_blank" rel="noreferrer" className="text-[10px] font-mono px-1.5 py-0.5 rounded text-white hover:opacity-90" style={{ backgroundColor: activeAccent }}>
                  LinkedIn ↗
                </a>
              )}
              {contact.portfolio && (
                <a href={contact.portfolio} target="_blank" rel="noreferrer" className="text-[10px] font-mono px-1.5 py-0.5 rounded border border-slate-300 text-slate-700 hover:bg-slate-50">
                  Web ↗
                </a>
              )}
            </div>
          </div>
        </header>

        {/* Tech-Stack Pill Matrix */}
        {skills.length > 0 && (
          <section className={`mb-3.5 break-inside-avoid ${getHighlightClass('skills')}`}>
            <h2 className="text-[10.5px] font-mono font-bold uppercase tracking-widest text-slate-500 mb-1.5">
              &lt;Tech_Stack /&gt;
            </h2>
            <div className="flex flex-wrap gap-1.5">
              {skills.map((s, idx) => (
                <span key={idx} className="text-[10.5px] font-mono font-medium px-2 py-0.5 rounded-md border" style={{ backgroundColor: `${activeAccent}0d`, borderColor: `${activeAccent}33`, color: '#0f172a' }}>
                  {s}
                </span>
              ))}
            </div>
          </section>
        )}

        {/* Project Showcase Grid */}
        {projects.length > 0 && (
          <section className={`mb-3.5 ${getHighlightClass('projects')}`}>
            <h2 className="text-[10.5px] font-mono font-bold uppercase tracking-widest text-slate-500 mb-1.5">
              &lt;Shipped_Products_&_Projects /&gt;
            </h2>
            <div className={projectGridClass}>
              {projects.map((proj, idx) => {
                const isOddLastCard = projectGridClass.includes('grid-cols-2') && projects.length % 2 === 1 && idx === projects.length - 1;
                return (
                <div key={idx} className={`${projectCardClass}${isOddLastCard ? ' sm:col-span-2' : ''}`} style={projectCardStyle}>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-900">{proj.title}</span>
                    {renderProjectLink(proj)}
                  </div>
                  {proj.tech && <span className="text-[10px] font-mono block mt-0.5" style={{ color: activeAccent }}>{proj.tech}</span>}
                  {Array.isArray(proj.bullets) && proj.bullets.length > 0 ? (
                    <ul className="list-disc list-outside pl-3.5 space-y-0.5 mt-1 text-[11px] text-slate-700 leading-snug">
                      {proj.bullets.map((b, bIdx) => <li key={bIdx}>{b}</li>)}
                    </ul>
                  ) : proj.description ? (
                    <p className="text-[11px] text-slate-700 mt-1 leading-snug">{proj.description}</p>
                  ) : null}
                </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Experience */}
        {experiences.length > 0 && (
          <section className={`mb-3.5 ${getHighlightClass('experiences')}`}>
            <h2 className="text-[10.5px] font-mono font-bold uppercase tracking-widest text-slate-500 mb-2">
              &lt;Engineering_Experience /&gt;
            </h2>
            <div className="space-y-3">
              {experiences.map((exp, idx) => (
                <div key={exp.id || idx} className="break-inside-avoid">
                  <div className="flex justify-between items-baseline">
                    <span className="text-xs font-bold text-slate-900">{exp.role} <span className="font-normal text-slate-500">@ {exp.company}</span></span>
                    <span className="text-[10px] font-mono font-semibold text-slate-500 whitespace-nowrap shrink-0">{exp.period}</span>
                  </div>
                  {Array.isArray(exp.bullets) && exp.bullets.length > 0 && (
                    <ul className="space-y-0.5 text-[11.5px] text-slate-700 mt-1">
                      {exp.bullets.map((b, bIdx) => (
                        <li key={bIdx} className="flex items-start gap-1.5">
                          <span className="text-slate-400 shrink-0">{bulletChar}</span>
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Education & Certs */}
        {(education.length > 0 || certifications.length > 0) && (
          <section className="pt-2 border-t border-slate-200 flex flex-wrap justify-between gap-4 text-[11px] break-inside-avoid">
            {education.map((edu, idx) => (
              <div key={idx}>
                <span className="font-bold text-slate-900">{edu.degree}</span> — <span className="text-slate-600">{edu.institution}</span>
                {edu.year && <span className="text-slate-400 font-mono"> ({edu.year})</span>}
              </div>
            ))}
            {certifications.length > 0 && (
              <div className="text-slate-600">
                <span className="font-bold text-slate-800">Certs: </span>
                {certifications.map(c => typeof c === 'string' ? c : c.name).join(', ')}
              </div>
            )}
          </section>
        )}
      </div>
    );
  }

  // ========================================================
  // 4D. HIGH-DENSITY 1-PAGE FRESHER & ACADEMIC GRID
  // ========================================================
  if (templateConfig.layout === 'fresher-grid') {
    const bulletChar = getBulletSymbol(templateConfig.bulletStyle);
    return (
      <div
        id={id}
        className={`resume-canvas bg-white text-slate-900 shadow-xl mx-auto flex flex-col ${activeFont} p-6 sm:p-8 transition-all duration-200 print:shadow-none print:m-0`}
        style={a4CanvasStyle}
      >
      {renderCustomThemeCss()}
        <header className="border-b-2 pb-2.5 mb-3 flex items-center justify-between gap-3" style={{ borderColor: activeAccent }}>
          {templateConfig.photoPosition === 'header-left' && renderPhotoAvatar('w-16 h-16')}
          <div className={`flex-1 min-w-0 ${canShowPhoto ? 'text-left' : 'text-center'}`}>
            <h1 className="text-2xl font-black tracking-tight text-slate-950 uppercase">{header.name || "Candidate Name"}</h1>
            {header.title && <p className="text-xs font-bold mt-0.5" style={{ color: activeAccent }}>{header.title}</p>}
            <div className={`flex flex-wrap gap-x-3 gap-y-0.5 mt-1.5 text-[11px] text-slate-600 ${canShowPhoto ? 'justify-start' : 'justify-center'}`}>
              {contact.email && <span>{contact.email}</span>}
              {contact.phone && <span>• {contact.phone}</span>}
              {contact.location && <span>• {contact.location}</span>}
              {contact.github && <a href={contact.github} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline">• GitHub</a>}
              {contact.linkedin && <a href={contact.linkedin} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline">• LinkedIn</a>}
            </div>
          </div>
          {templateConfig.photoPosition !== 'header-left' && renderPhotoAvatar('w-16 h-16')}
        </header>

        {header.summary && (
          <section className={`mb-2.5 break-inside-avoid ${getHighlightClass('header.summary')}`}>
            <h2 className="text-[11px] font-bold uppercase tracking-wider mb-1" style={{ color: activeAccent }}>Career Objective</h2>
            <p className="text-[11.5px] text-slate-700 leading-snug">{header.summary}</p>
          </section>
        )}

        {education.length > 0 && (
          <section className={`mb-2.5 break-inside-avoid ${getHighlightClass('education')}`}>
            <h2 className="text-[11px] font-bold uppercase tracking-wider border-b pb-0.5 mb-1.5" style={{ color: activeAccent, borderColor: '#e2e8f0' }}>
              Education & Academic Credentials
            </h2>
            <div className="space-y-1">
              {education.map((edu, idx) => (
                <div key={idx} className="flex justify-between items-baseline text-xs">
                  <div>
                    <span className="font-bold text-slate-900">{edu.degree}</span>
                    <span className="text-slate-600"> — {edu.institution}</span>
                    {edu.grade && <span className="text-slate-500 font-mono text-[10.5px]"> ({edu.grade})</span>}
                  </div>
                  <span className="text-[10.5px] font-mono text-slate-500">{edu.year}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {projects.length > 0 && (
          <section className={`mb-2.5 ${getHighlightClass('projects')}`}>
            <h2 className="text-[11px] font-bold uppercase tracking-wider border-b pb-0.5 mb-1.5" style={{ color: activeAccent, borderColor: '#e2e8f0' }}>
              Academic & Personal Projects (2x2 Matrix)
            </h2>
            <div className={projectGridClass}>
              {projects.map((proj, idx) => {
                const isOddLastCard = projectGridClass.includes('grid-cols-2') && projects.length % 2 === 1 && idx === projects.length - 1;
                return (
                <div key={idx} className={`${projectCardClass}${isOddLastCard ? ' sm:col-span-2' : ''}`} style={projectCardStyle}>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-900">{proj.title}</span>
                    {renderProjectLink(proj)}
                  </div>
                  {proj.tech && <span className="text-[10px] font-mono block mt-0.5" style={{ color: activeAccent }}>{proj.tech}</span>}
                  {Array.isArray(proj.bullets) && proj.bullets.length > 0 ? (
                    <ul className="list-disc list-outside pl-3.5 space-y-0.5 mt-1 text-[10.5px] text-slate-700 leading-tight">
                      {proj.bullets.map((b, bIdx) => <li key={bIdx}>{b}</li>)}
                    </ul>
                  ) : proj.description ? (
                    <p className="text-[10.5px] text-slate-700 mt-1 leading-tight">{proj.description}</p>
                  ) : null}
                </div>
                );
              })}
            </div>
          </section>
        )}

        {experiences.length > 0 && (
          <section className={`mb-2.5 ${getHighlightClass('experiences')}`}>
            <h2 className="text-[11px] font-bold uppercase tracking-wider border-b pb-0.5 mb-1.5" style={{ color: activeAccent, borderColor: '#e2e8f0' }}>
              Internships & Experience
            </h2>
            <div className="space-y-2">
              {experiences.map((exp, idx) => (
                <div key={exp.id || idx} className="break-inside-avoid">
                  <div className="flex justify-between items-baseline text-xs">
                    <span className="font-bold text-slate-900">{exp.role} <span className="font-semibold text-slate-600">• {exp.company}</span></span>
                    <span className="text-[10px] font-mono text-slate-500">{exp.period}</span>
                  </div>
                  {Array.isArray(exp.bullets) && exp.bullets.length > 0 && (
                    <ul className="space-y-0.5 text-[11px] text-slate-700 mt-0.5">
                      {exp.bullets.map((b, bIdx) => (
                        <li key={bIdx} className="flex items-start gap-1.5">
                          <span className="text-slate-400 shrink-0">{bulletChar}</span>
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {skills.length > 0 && (
          <section className={`mb-2 break-inside-avoid ${getHighlightClass('skills')}`}>
            <h2 className="text-[11px] font-bold uppercase tracking-wider border-b pb-0.5 mb-1.5" style={{ color: activeAccent, borderColor: '#e2e8f0' }}>
              Technical Skills & Tools
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-3 gap-y-1 text-[11px] text-slate-800">
              {skills.map((s, idx) => (
                <div key={idx} className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: activeAccent }} />
                  <span className="truncate font-medium">{s}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {(certifications.length > 0 || languages.length > 0) && (
          <section className="text-[10.5px] text-slate-600 pt-1.5 border-t border-slate-200 break-inside-avoid">
            {certifications.length > 0 && (
              <p><span className="font-bold text-slate-800">Certifications: </span>{certifications.map(c => typeof c === 'string' ? c : c.name).join(', ')}</p>
            )}
            {languages.length > 0 && (
              <p className="mt-0.5"><span className="font-bold text-slate-800">Languages: </span>{languages.map(l => `${l.name} (${l.level || 'Fluent'})`).join(', ')}</p>
            )}
          </section>
        )}
        {renderCustomSectionsBlock()}
      </div>
    );
  }

  // ========================================================
  // 4E. SWISS EDITORIAL GRID (24% Left Labels / 76% Content Rows)
  // ========================================================
  if (templateConfig.layout === 'swiss-editorial') {
    const bulletChar = getBulletSymbol(templateConfig.bulletStyle);
    return (
      <div
        id={id}
        className={`resume-canvas bg-white text-slate-900 shadow-xl mx-auto flex flex-col ${activeFont} p-8 sm:p-10 transition-all duration-200 print:shadow-none print:m-0`}
        style={a4CanvasStyle}
      >
        {renderCustomThemeCss()}
        <header className="pb-4 mb-4 border-b-2 flex items-center justify-between gap-4" style={{ borderColor: '#0f172a' }}>
          <div className="flex items-center gap-4 min-w-0">
            {templateConfig.photoPosition === 'header-left' && renderPhotoAvatar('w-16 h-16')}
            <div className="min-w-0">
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-950 leading-none">
                {header.name || "Candidate Name"}
              </h1>
              {header.title && (
                <p className="text-xs sm:text-sm font-bold tracking-widest uppercase mt-1.5" style={{ color: activeAccent }}>
                  {header.title}
                </p>
              )}
              <div className="flex flex-wrap gap-x-3 gap-y-0.5 mt-2 text-[11px] text-slate-600 font-medium">
                {contact.email && <span>{contact.email}</span>}
                {contact.phone && <span>• {contact.phone}</span>}
                {contact.location && <span>• {contact.location}</span>}
                {contact.linkedin && <a href={contact.linkedin} target="_blank" rel="noreferrer" className="underline">• LinkedIn</a>}
                {contact.github && <a href={contact.github} target="_blank" rel="noreferrer" className="underline">• GitHub</a>}
              </div>
            </div>
          </div>
          {templateConfig.photoPosition !== 'header-left' && renderPhotoAvatar('w-16 h-16')}
        </header>

        <div className="space-y-3.5">
          {header.summary && (
            <section className={`grid grid-cols-12 gap-3 pb-3 border-b border-slate-200 break-inside-avoid ${getHighlightClass('header.summary')}`}>
              <h2 className="col-span-3 text-[10.5px] font-black uppercase tracking-widest pt-0.5" style={{ color: activeAccent }}>Profile</h2>
              <p className="col-span-9 text-[11.5px] text-slate-700 leading-relaxed">{header.summary}</p>
            </section>
          )}

          {experiences.length > 0 && (
            <section className={`grid grid-cols-12 gap-3 pb-3 border-b border-slate-200 ${getHighlightClass('experiences')}`}>
              <h2 className="col-span-3 text-[10.5px] font-black uppercase tracking-widest pt-0.5" style={{ color: activeAccent }}>Experience</h2>
              <div className="col-span-9 space-y-2.5">
                {experiences.map((exp, idx) => (
                  <div key={idx} className="break-inside-avoid">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-xs font-bold text-slate-950">{exp.role}</span>
                      <span className="text-[10.5px] font-mono text-slate-500 shrink-0">{exp.period || exp.dates}</span>
                    </div>
                    <div className="text-[11px] font-semibold mb-1" style={{ color: activeAccent }}>
                      {exp.company}{exp.location ? ` • ${exp.location}` : ''}
                    </div>
                    <ul className="space-y-0.5 text-[11px] text-slate-700 leading-snug">
                      {(exp.bullets || []).map((b, bIdx) => (
                        <li key={bIdx} className="flex items-start gap-1.5">
                          <span className="shrink-0 font-bold" style={{ color: activeAccent }}>{bulletChar}</span>
                          <span className="flex-1">{b}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>
          )}

          {projects.length > 0 && (
            <section className={`grid grid-cols-12 gap-3 pb-3 border-b border-slate-200 ${getHighlightClass('projects')}`}>
              <h2 className="col-span-3 text-[10.5px] font-black uppercase tracking-widest pt-0.5" style={{ color: activeAccent }}>Projects</h2>
              <div className="col-span-9 space-y-2">
                {projects.map((proj, idx) => (
                  <div key={idx} className="break-inside-avoid">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-xs font-bold text-slate-950">{proj.title}</span>
                      {proj.tech && <span className="text-[10px] font-mono text-slate-500">{proj.tech}</span>}
                    </div>
                    <ul className="space-y-0.5 text-[11px] text-slate-700 mt-0.5">
                      {(proj.bullets || []).map((b, bIdx) => (
                        <li key={bIdx} className="flex items-start gap-1.5">
                          <span className="shrink-0 font-bold" style={{ color: activeAccent }}>{bulletChar}</span>
                          <span className="flex-1">{b}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>
          )}

          {education.length > 0 && (
            <section className={`grid grid-cols-12 gap-3 pb-3 border-b border-slate-200 break-inside-avoid ${getHighlightClass('education')}`}>
              <h2 className="col-span-3 text-[10.5px] font-black uppercase tracking-widest pt-0.5" style={{ color: activeAccent }}>Education</h2>
              <div className="col-span-9 space-y-1.5">
                {education.map((edu, idx) => (
                  <div key={idx} className="flex items-baseline justify-between gap-2 text-xs">
                    <div>
                      <span className="font-bold text-slate-900">{edu.degree}</span>
                      <span className="text-slate-600"> — {edu.institution}</span>
                    </div>
                    <span className="text-[10.5px] font-mono text-slate-500 shrink-0">{edu.year || edu.period}</span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {skills.length > 0 && (
            <section className={`grid grid-cols-12 gap-3 break-inside-avoid ${getHighlightClass('skills')}`}>
              <h2 className="col-span-3 text-[10.5px] font-black uppercase tracking-widest pt-0.5" style={{ color: activeAccent }}>Skills</h2>
              <div className="col-span-9 flex flex-wrap gap-1.5">
                {skills.map((s, idx) => (
                  <span key={idx} className="text-[10.5px] px-2 py-0.5 rounded border border-slate-200 bg-slate-50 font-semibold text-slate-800">
                    {s}
                  </span>
                ))}
              </div>
            </section>
          )}
        </div>
        {renderCustomSectionsBlock()}
      </div>
    );
  }

  // ========================================================
  // 4F. SPLIT BAND HEADER (Bold Full-Width Color Band + Asymmetric 1/3-2/3 Grid)
  // ========================================================
  if (templateConfig.layout === 'split-band-header') {
    const bulletChar = getBulletSymbol(templateConfig.bulletStyle);
    return (
      <div
        id={id}
        className={`resume-canvas bg-white text-slate-900 shadow-xl mx-auto flex flex-col ${activeFont} transition-all duration-200 print:shadow-none print:m-0`}
        style={a4CanvasStyle}
      >
        {renderCustomThemeCss()}
        <header className="px-8 py-6 text-white flex items-center justify-between gap-5" style={{ backgroundColor: activeAccent }}>
          <div className="flex items-center gap-4 min-w-0">
            {renderPhotoAvatar('w-20 h-20', 'border-white/90 shadow-md')}
            <div className="min-w-0">
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight uppercase text-white leading-none">
                {header.name || "Candidate Name"}
              </h1>
              {header.title && (
                <p className="text-xs sm:text-sm font-semibold mt-1.5 text-white/90 tracking-wide">
                  {header.title}
                </p>
              )}
              {header.summary && (
                <p className="text-[11px] text-white/85 mt-2 leading-snug max-w-xl">
                  {header.summary}
                </p>
              )}
            </div>
          </div>
        </header>

        <div className="grid grid-cols-12 gap-5 p-7 flex-1">
          <aside className="col-span-4 space-y-4 border-r border-slate-200 pr-4">
            <section className="break-inside-avoid">
              <h3 className="text-[10.5px] font-black uppercase tracking-widest pb-1 mb-2 border-b" style={{ color: activeAccent, borderColor: `${activeAccent}44` }}>Contact</h3>
              <div className="space-y-1 text-[11px] text-slate-700 break-words">
                {contact.email && <div>{contact.email}</div>}
                {contact.phone && <div>{contact.phone}</div>}
                {contact.location && <div>{contact.location}</div>}
                {contact.linkedin && <a href={contact.linkedin} target="_blank" rel="noreferrer" className="block text-blue-600 underline">LinkedIn</a>}
                {contact.github && <a href={contact.github} target="_blank" rel="noreferrer" className="block text-blue-600 underline">GitHub</a>}
                {(contact.website || contact.portfolio) && <a href={contact.website || contact.portfolio} target="_blank" rel="noreferrer" className="block text-blue-600 underline">Portfolio</a>}
              </div>
            </section>

            {skills.length > 0 && (
              <section className="break-inside-avoid">
                <h3 className="text-[10.5px] font-black uppercase tracking-widest pb-1 mb-2 border-b" style={{ color: activeAccent, borderColor: `${activeAccent}44` }}>Core Skills</h3>
                <div className="flex flex-wrap gap-1.5">
                  {skills.map((s, idx) => (
                    <span key={idx} className="text-[10.5px] px-2 py-0.5 rounded-md font-semibold" style={{ backgroundColor: `${activeAccent}12`, color: activeAccent }}>
                      {s}
                    </span>
                  ))}
                </div>
              </section>
            )}

            {education.length > 0 && (
              <section className="break-inside-avoid">
                <h3 className="text-[10.5px] font-black uppercase tracking-widest pb-1 mb-2 border-b" style={{ color: activeAccent, borderColor: `${activeAccent}44` }}>Education</h3>
                <div className="space-y-2">
                  {education.map((edu, idx) => (
                    <div key={idx} className="text-[11px]">
                      <div className="font-bold text-slate-900">{edu.degree}</div>
                      <div className="text-slate-600">{edu.institution}</div>
                      <div className="text-[10px] text-slate-500 font-mono">{edu.year || edu.period}</div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {(certifications.length > 0 || languages.length > 0) && (
              <section className="break-inside-avoid text-[10.5px] text-slate-700 space-y-1.5">
                {certifications.length > 0 && (
                  <div>
                    <h3 className="text-[10.5px] font-black uppercase tracking-widest pb-1 mb-1 border-b" style={{ color: activeAccent, borderColor: `${activeAccent}44` }}>Certifications</h3>
                    {certifications.map((c, idx) => <div key={idx}>• {typeof c === 'string' ? c : c.name}</div>)}
                  </div>
                )}
                {languages.length > 0 && (
                  <div>
                    <h3 className="text-[10.5px] font-black uppercase tracking-widest pb-1 mb-1 border-b" style={{ color: activeAccent, borderColor: `${activeAccent}44` }}>Languages</h3>
                    <div>{languages.map(l => `${l.name} (${l.level || 'Fluent'})`).join(', ')}</div>
                  </div>
                )}
              </section>
            )}
          </aside>

          <main className="col-span-8 space-y-4">
            {experiences.length > 0 && (
              <section>
                <h2 className="text-xs font-black uppercase tracking-widest pb-1 mb-2 border-b-2" style={{ color: activeAccent, borderColor: activeAccent }}>Experience</h2>
                <div className="space-y-3">
                  {experiences.map((exp, idx) => (
                    <div key={idx} className="break-inside-avoid">
                      <div className="flex items-baseline justify-between gap-2">
                        <h3 className="text-xs font-bold text-slate-950">{exp.role}</h3>
                        <span className="text-[10.5px] font-mono text-slate-500">{exp.period || exp.dates}</span>
                      </div>
                      <div className="text-[11px] font-semibold text-slate-600 mb-1">{exp.company}{exp.location ? ` • ${exp.location}` : ''}</div>
                      <ul className="space-y-0.5 text-[11px] text-slate-700 leading-snug">
                        {(exp.bullets || []).map((b, bIdx) => (
                          <li key={bIdx} className="flex items-start gap-1.5">
                            <span className="shrink-0 font-bold" style={{ color: activeAccent }}>{bulletChar}</span>
                            <span className="flex-1">{b}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {projects.length > 0 && (
              <section>
                <h2 className="text-xs font-black uppercase tracking-widest pb-1 mb-2 border-b-2" style={{ color: activeAccent, borderColor: activeAccent }}>Key Projects</h2>
                <div className={projectGridClass}>
                  {projects.map((proj, idx) => (
                    <div key={idx} className={projectCardClass} style={projectCardStyle}>
                      <div className="text-xs font-bold text-slate-950">{proj.title}</div>
                      {proj.tech && <div className="text-[10px] font-mono mt-0.5" style={{ color: activeAccent }}>{proj.tech}</div>}
                      <ul className="space-y-0.5 text-[11px] text-slate-700 mt-1">
                        {(proj.bullets || []).map((b, bIdx) => (
                          <li key={bIdx}>• {b}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </section>
            )}
            {renderCustomSectionsBlock()}
          </main>
        </div>
      </div>
    );
  }

  // ========================================================
  // 4G. CARD STACK MODERN (Notion / Linear Soft Surface Cards)
  // ========================================================
  if (templateConfig.layout === 'card-stack-modern') {
    const bulletChar = getBulletSymbol(templateConfig.bulletStyle);
    return (
      <div
        id={id}
        className={`resume-canvas bg-slate-50 text-slate-900 shadow-xl mx-auto flex flex-col ${activeFont} p-6 sm:p-8 gap-3 transition-all duration-200 print:shadow-none print:m-0`}
        style={a4CanvasStyle}
      >
        {renderCustomThemeCss()}
        <header className="p-4 bg-white rounded-2xl border border-slate-200/90 shadow-2xs flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            {renderPhotoAvatar('w-16 h-16')}
            <div className="min-w-0">
              <h1 className="text-2xl font-black tracking-tight text-slate-950">{header.name || "Candidate Name"}</h1>
              {header.title && <p className="text-xs font-bold mt-0.5" style={{ color: activeAccent }}>{header.title}</p>}
              <div className="flex flex-wrap gap-x-3 gap-y-0.5 mt-1.5 text-[10.5px] text-slate-600">
                {contact.email && <span>{contact.email}</span>}
                {contact.phone && <span>• {contact.phone}</span>}
                {contact.location && <span>• {contact.location}</span>}
                {contact.linkedin && <a href={contact.linkedin} target="_blank" rel="noreferrer" className="text-blue-600 underline">• LinkedIn</a>}
              </div>
            </div>
          </div>
        </header>

        {header.summary && (
          <section className="p-3.5 bg-white rounded-xl border border-slate-200/90 shadow-2xs break-inside-avoid">
            <h2 className="text-[10.5px] font-black uppercase tracking-widest mb-1" style={{ color: activeAccent }}>Summary</h2>
            <p className="text-[11.5px] text-slate-700 leading-snug">{header.summary}</p>
          </section>
        )}

        {experiences.length > 0 && (
          <section className="p-3.5 bg-white rounded-xl border border-slate-200/90 shadow-2xs space-y-2.5">
            <h2 className="text-[10.5px] font-black uppercase tracking-widest" style={{ color: activeAccent }}>Experience</h2>
            {experiences.map((exp, idx) => (
              <div key={idx} className="pt-2 first:pt-0 border-t first:border-t-0 border-slate-100 break-inside-avoid">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-xs font-bold text-slate-950">{exp.role} <span className="font-semibold text-slate-600">@ {exp.company}</span></span>
                  <span className="text-[10px] font-mono font-semibold text-slate-500 whitespace-nowrap shrink-0">{exp.period || exp.dates}</span>
                </div>
                <ul className="mt-1 space-y-0.5 text-[11px] text-slate-700">
                  {(exp.bullets || []).map((b, bIdx) => (
                    <li key={bIdx} className="flex items-start gap-1.5">
                      <span className="shrink-0 font-bold" style={{ color: activeAccent }}>{bulletChar}</span>
                      <span className="flex-1">{b}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </section>
        )}

        {projects.length > 0 && (
          <section className="p-3.5 bg-white rounded-xl border border-slate-200/90 shadow-2xs space-y-2">
            <h2 className="text-[10.5px] font-black uppercase tracking-widest" style={{ color: activeAccent }}>Projects</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {projects.map((proj, idx) => (
                <div key={idx} className="p-2.5 rounded-lg bg-slate-50 border border-slate-200/70 break-inside-avoid">
                  <div className="text-xs font-bold text-slate-950">{proj.title}</div>
                  {proj.tech && <div className="text-[10px] font-mono mt-0.5" style={{ color: activeAccent }}>{proj.tech}</div>}
                  <ul className="mt-1 space-y-0.5 text-[10.5px] text-slate-700">
                    {(proj.bullets || []).map((b, bIdx) => <li key={bIdx}>• {b}</li>)}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {education.length > 0 && (
            <section className="p-3.5 bg-white rounded-xl border border-slate-200/90 shadow-2xs break-inside-avoid">
              <h2 className="text-[10.5px] font-black uppercase tracking-widest mb-1.5" style={{ color: activeAccent }}>Education</h2>
              {education.map((edu, idx) => (
                <div key={idx} className="text-[11px] mb-1 last:mb-0">
                  <div className="font-bold text-slate-900">{edu.degree}</div>
                  <div className="text-slate-600">{edu.institution} • {edu.year || edu.period}</div>
                </div>
              ))}
            </section>
          )}
          {skills.length > 0 && (
            <section className="p-3.5 bg-white rounded-xl border border-slate-200/90 shadow-2xs break-inside-avoid">
              <h2 className="text-[10.5px] font-black uppercase tracking-widest mb-1.5" style={{ color: activeAccent }}>Skills</h2>
              <div className="flex flex-wrap gap-1">
                {skills.map((s, idx) => (
                  <span key={idx} className="text-[10px] px-2 py-0.5 rounded-full font-semibold" style={{ backgroundColor: `${activeAccent}15`, color: activeAccent }}>
                    {s}
                  </span>
                ))}
              </div>
            </section>
          )}
        </div>
        {renderCustomSectionsBlock()}
      </div>
    );
  }

  // ========================================================
  // 4H. RIBBON EXECUTIVE (Sharp Left Accent Ribbon + Clean Timeline)
  // ========================================================
  if (templateConfig.layout === 'ribbon-executive') {
    const bulletChar = getBulletSymbol(templateConfig.bulletStyle);
    return (
      <div
        id={id}
        className={`resume-canvas bg-white text-slate-900 shadow-xl mx-auto flex ${activeFont} transition-all duration-200 print:shadow-none print:m-0`}
        style={a4CanvasStyle}
      >
        {renderCustomThemeCss()}
        <div className="w-2.5 shrink-0" style={{ backgroundColor: activeAccent }} />
        <div className="flex-1 p-7 sm:p-9 flex flex-col gap-3.5">
          <header className="flex items-center justify-between gap-4 pb-3 border-b border-slate-200">
            <div className="flex items-center gap-3.5 min-w-0">
              {templateConfig.photoPosition === 'header-left' && renderPhotoAvatar('w-16 h-16')}
              <div className="min-w-0">
                <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-950 uppercase">{header.name || "Candidate Name"}</h1>
                {header.title && <p className="text-sm font-bold mt-0.5" style={{ color: activeAccent }}>{header.title}</p>}
              </div>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <div className="text-right text-[11px] text-slate-600 space-y-0.5">
                {contact.email && <div>{contact.email}</div>}
                {contact.phone && <div>{contact.phone}</div>}
                {contact.location && <div>{contact.location}</div>}
              </div>
              {templateConfig.photoPosition !== 'header-left' && renderPhotoAvatar('w-16 h-16')}
            </div>
          </header>

          {header.summary && (
            <section className="break-inside-avoid">
              <p className="text-[11.5px] text-slate-700 leading-relaxed italic">{header.summary}</p>
            </section>
          )}

          {experiences.length > 0 && (
            <section>
              <h2 className="text-xs font-black uppercase tracking-widest mb-2" style={{ color: activeAccent }}>Leadership & Experience</h2>
              <div className="space-y-2.5">
                {experiences.map((exp, idx) => (
                  <div key={idx} className="pl-3 border-l-2 break-inside-avoid" style={{ borderColor: `${activeAccent}44` }}>
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-xs font-bold text-slate-950">{exp.role} — {exp.company}</span>
                      <span className="text-[10.5px] font-mono text-slate-500">{exp.period || exp.dates}</span>
                    </div>
                    <ul className="mt-1 space-y-0.5 text-[11px] text-slate-700">
                      {(exp.bullets || []).map((b, bIdx) => (
                        <li key={bIdx} className="flex items-start gap-1.5">
                          <span className="shrink-0 font-bold" style={{ color: activeAccent }}>{bulletChar}</span>
                          <span className="flex-1">{b}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>
          )}

          {projects.length > 0 && (
            <section>
              <h2 className="text-xs font-black uppercase tracking-widest mb-2" style={{ color: activeAccent }}>Key Projects</h2>
              <div className={projectGridClass}>
                {projects.map((proj, idx) => (
                  <div key={idx} className={projectCardClass} style={projectCardStyle}>
                    <div className="text-xs font-bold text-slate-950">{proj.title}</div>
                    {proj.tech && <div className="text-[10px] font-mono mt-0.5" style={{ color: activeAccent }}>{proj.tech}</div>}
                    <ul className="mt-1 space-y-0.5 text-[10.5px] text-slate-700">
                      {(proj.bullets || []).map((b, bIdx) => <li key={bIdx}>• {b}</li>)}
                    </ul>
                  </div>
                ))}
              </div>
            </section>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
            {education.length > 0 && (
              <section className="break-inside-avoid">
                <h2 className="text-xs font-black uppercase tracking-widest mb-1.5" style={{ color: activeAccent }}>Education</h2>
                {education.map((edu, idx) => (
                  <div key={idx} className="text-[11px] mb-1">
                    <div className="font-bold text-slate-900">{edu.degree}</div>
                    <div className="text-slate-600">{edu.institution} ({edu.year || edu.period})</div>
                  </div>
                ))}
              </section>
            )}
            {skills.length > 0 && (
              <section className="break-inside-avoid">
                <h2 className="text-xs font-black uppercase tracking-widest mb-1.5" style={{ color: activeAccent }}>Skills</h2>
                <p className="text-[11px] text-slate-700 leading-relaxed">{skills.join('  •  ')}</p>
              </section>
            )}
          </div>
          {renderCustomSectionsBlock()}
        </div>
      </div>
    );
  }

  // ========================================================
  // 5. UNIVERSAL PARAMETRIC RENDERER (Supports remaining 70+ ATS Templates)
  // ========================================================
  const density = templateConfig.density || 'balanced';
  const headerStyle = templateConfig.headerStyle || 'accent-bar';
  const dividerStyle = templateConfig.dividerStyle || 'solid-accent';
  const bulletStyle = templateConfig.bulletStyle || 'disc';
  const skillsLayout = templateConfig.skillsLayout || 'inline-pipe';
  const bulletChar = getBulletSymbol(bulletStyle);

  // Density spacing maps
  const paddingMap = {
    'ultra-compact': 'p-6 sm:p-7',
    'compact': 'p-7 sm:p-9',
    'balanced': 'p-8 sm:p-11',
    'spacious': 'p-10 sm:p-12'
  };

  const sectionMarginMap = {
    'ultra-compact': 'mb-2.5',
    'compact': 'mb-3',
    'balanced': 'mb-3.5',
    'spacious': 'mb-4.5'
  };

  const itemSpaceMap = {
    'ultra-compact': 'space-y-2',
    'compact': 'space-y-2.5',
    'balanced': 'space-y-3.5',
    'spacious': 'space-y-4'
  };

  // Section divider builder
  const renderDivider = (title, icon) => {
    switch (dividerStyle) {
      case 'solid-accent':
        return (
          <h2 className="text-xs font-bold uppercase tracking-wider border-b-2 pb-1 mb-2 flex items-center gap-1.5" style={{ color: activeAccent, borderColor: activeAccent }}>
            {icon}
            <span>{title}</span>
          </h2>
        );
      case 'double-rule':
        return (
          <h2 className="text-xs font-bold uppercase tracking-wider border-b-4 border-double pb-1 mb-2 text-slate-900" style={{ borderColor: activeAccent }}>
            <span>{title}</span>
          </h2>
        );
      case 'left-callout':
        return (
          <h2 className="text-xs font-bold uppercase tracking-wider pl-2.5 border-l-4 pb-0.5 mb-2 text-slate-900 flex items-center gap-1.5" style={{ borderLeftColor: activeAccent }}>
            <span>{title}</span>
          </h2>
        );
      case 'dashed':
        return (
          <h2 className="text-xs font-bold uppercase tracking-wider border-b border-dashed pb-1 mb-2 text-slate-800" style={{ borderColor: activeAccent }}>
            <span>{title}</span>
          </h2>
        );
      case 'pill-header':
        return (
          <div className="mb-2">
            <span className="inline-block text-[10.5px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded text-white" style={{ backgroundColor: activeAccent }}>
              {title}
            </span>
          </div>
        );
      case 'none':
        return (
          <h2 className="text-xs font-bold uppercase tracking-wider pb-0.5 mb-1.5 text-slate-900">
            <span>{title}</span>
          </h2>
        );
      case 'subtle-gray':
      default:
        return (
          <h2 className="text-xs font-bold uppercase tracking-wider border-b border-slate-200 pb-1 mb-2 text-slate-900 flex items-center gap-1.5">
            <span>{title}</span>
          </h2>
        );
    }
  };

  // Header Renderer
  const renderHeader = () => {
    if (headerStyle === 'centered-formal') {
      return (
        <header className="text-center border-b pb-3.5 mb-3.5" style={{ borderColor: `${activeAccent}44` }}>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-wide uppercase text-slate-950">
            {header.name || "Candidate Name"}
          </h1>
          {header.title && (
            <p className="text-xs sm:text-sm italic font-medium mt-1 text-slate-700 tracking-wider">
              {header.title}
            </p>
          )}
          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 mt-2 text-[11px] text-slate-600">
            {contact.location && <span>{contact.location}</span>}
            {contact.phone && <span>• {contact.phone}</span>}
            {contact.email && <span>• {contact.email}</span>}
            {contact.linkedin && <span>• {contact.linkedin.replace(/^https?:\/\/(www\.)?linkedin\.com\/in\//i, 'in/')}</span>}
            {contact.github && <span>• {contact.github.replace(/^https?:\/\/(www\.)?github\.com\//i, 'github/')}</span>}
          </div>
        </header>
      );
    }

    if (headerStyle === 'badge-head') {
      return (
        <header className="border-b pb-3 mb-3" style={{ borderColor: '#e2e8f0' }}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-950">
                  {header.name || "Candidate Name"}
                </h1>
                {header.title && (
                  <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full text-white" style={{ backgroundColor: activeAccent }}>
                    {header.title}
                  </span>
                )}
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-x-3 text-xs text-slate-600">
              {contact.email && <span>{contact.email}</span>}
              {contact.phone && <span>• {contact.phone}</span>}
              {contact.location && <span>• {contact.location}</span>}
            </div>
          </div>
        </header>
      );
    }

    if (headerStyle === 'bordered-box') {
      return (
        <header className="p-3.5 rounded-xl border mb-3.5 bg-slate-50/70" style={{ borderColor: `${activeAccent}33` }}>
          <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
            <div>
              <h1 className="text-2xl font-black text-slate-950 tracking-tight">
                {header.name || "Candidate Name"}
              </h1>
              {header.title && (
                <p className="text-xs font-bold mt-0.5" style={{ color: activeAccent }}>
                  {header.title}
                </p>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-x-3 text-[11px] text-slate-600">
              {contact.email && <span>{contact.email}</span>}
              {contact.phone && <span>• {contact.phone}</span>}
              {contact.location && <span>• {contact.location}</span>}
            </div>
          </div>
        </header>
      );
    }

    if (headerStyle === 'left-accent') {
      return (
        <header className="pl-3.5 border-l-4 mb-3.5 py-0.5" style={{ borderColor: activeAccent }}>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-950">
            {header.name || "Candidate Name"}
          </h1>
          {header.title && (
            <p className="text-xs sm:text-sm font-bold tracking-wide mt-0.5" style={{ color: activeAccent }}>
              {header.title}
            </p>
          )}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1 text-xs text-slate-600">
            {contact.email && <span>{contact.email}</span>}
            {contact.phone && <span>• {contact.phone}</span>}
            {contact.location && <span>• {contact.location}</span>}
            {contact.linkedin && <span>• {contact.linkedin.replace(/^https?:\/\/(www\.)?linkedin\.com\/in\//i, 'in/')}</span>}
          </div>
        </header>
      );
    }

    if (headerStyle === 'top-strip') {
      return (
        <header className="pt-2 border-t-4 border-b pb-3 mb-3.5" style={{ borderTopColor: activeAccent, borderBottomColor: '#e2e8f0' }}>
          <div className="flex flex-col sm:flex-row sm:items-baseline justify-between">
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-950">
              {header.name || "Candidate Name"}
            </h1>
            {header.title && (
              <span className="text-xs font-bold tracking-wide" style={{ color: activeAccent }}>
                {header.title}
              </span>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1 text-xs text-slate-600">
            {contact.email && <span>{contact.email}</span>}
            {contact.phone && <span>• {contact.phone}</span>}
            {contact.location && <span>• {contact.location}</span>}
          </div>
        </header>
      );
    }

    if (headerStyle === 'dark-banner') {
      return (
        <header className="px-6 py-4 rounded-xl text-white mb-3.5 flex items-center justify-between gap-4" style={{ backgroundColor: activeAccent }}>
          {templateConfig.photoPosition === 'header-left' && renderPhotoAvatar('w-16 h-16', 'border-white/80')}
          <div className="flex-1 min-w-0">
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight uppercase text-white">
              {header.name || "Candidate Name"}
            </h1>
            {header.title && (
              <p className="text-sm font-semibold mt-0.5 tracking-wide text-white/90">
                {header.title}
              </p>
            )}
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-2 text-[11px] text-white/90 font-medium">
              {contact.email && <span>{contact.email}</span>}
              {contact.phone && <span>• {contact.phone}</span>}
              {contact.location && <span>• {contact.location}</span>}
              {contact.linkedin && <span>• {contact.linkedin.replace(/^https?:\/\/(www\.|[a-z]{2}\.)?linkedin\.com\/in\//i, 'in/').replace(/\/+$/, '')}</span>}
            </div>
          </div>
          {templateConfig.photoPosition !== 'header-left' && renderPhotoAvatar('w-16 h-16', 'border-white/80')}
        </header>
      );
    }

    // Default: Accent Bar / Minimal Line
    return (
      <header className="border-b-2 pb-3 mb-3.5 flex items-center justify-between gap-4" style={{ borderColor: activeAccent }}>
        {templateConfig.photoPosition === 'header-left' && renderPhotoAvatar('w-16 h-16')}
        <div className="flex-1 min-w-0">
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-950 uppercase">
            {header.name || "Candidate Name"}
          </h1>
          {header.title && (
            <p className="text-sm sm:text-base font-semibold mt-1 tracking-wide" style={{ color: activeAccent }}>
              {header.title}
            </p>
          )}
          <div className="flex flex-wrap items-start gap-x-4 gap-y-1.5 mt-2 text-xs leading-snug text-slate-600 font-medium">
            {contact.email && (
              <span className="inline-flex items-start gap-1.5">
                <Mail className="w-[1em] h-[1em] text-slate-400 shrink-0 mt-[0.16em]" />
                <span>{contact.email}</span>
              </span>
            )}
            {contact.phone && (
              <span className="inline-flex items-start gap-1.5">
                <Phone className="w-[1em] h-[1em] text-slate-400 shrink-0 mt-[0.16em]" />
                <span>{contact.phone}</span>
              </span>
            )}
            {contact.location && (
              <span className="inline-flex items-start gap-1.5">
                <MapPin className="w-[1em] h-[1em] text-slate-400 shrink-0 mt-[0.16em]" />
                <span>{contact.location}</span>
              </span>
            )}
            {contact.linkedin && (
              <span className="inline-flex items-start gap-1.5">
                <Globe className="w-[1em] h-[1em] text-slate-400 shrink-0 mt-[0.16em]" />
                <a href={contact.linkedin} target="_blank" rel="noreferrer" className="text-slate-600 hover:text-blue-600 hover:underline">
                  {contact.linkedin.replace(/^https?:\/\/(www\.|[a-z]{2}\.)?linkedin\.com\/in\//i, 'in/').replace(/\/+$/, '')}
                </a>
              </span>
            )}
            {contact.github && contact.github.replace(/^https?:\/\/(www\.)?github\.com\/?/i, '').replace(/\/+$/, '') && (
              <span className="inline-flex items-start gap-1.5">
                <Code className="w-[1em] h-[1em] text-slate-400 shrink-0 mt-[0.16em]" />
                <a href={contact.github} target="_blank" rel="noreferrer" className="text-slate-600 hover:text-blue-600 hover:underline">
                  {`github.com/${contact.github.replace(/^https?:\/\/(www\.)?github\.com\/?/i, '').replace(/\/+$/, '')}`}
                </a>
              </span>
            )}
            {(contact.website || contact.portfolio) && (
              <span className="inline-flex items-start gap-1.5">
                <Globe className="w-[1em] h-[1em] text-slate-400 shrink-0 mt-[0.16em]" />
                <a href={contact.website || contact.portfolio} target="_blank" rel="noreferrer" className="text-slate-600 hover:text-blue-600 hover:underline">
                  {(contact.website || contact.portfolio).replace(/^https?:\/\//i, '').replace(/\/+$/, '')}
                </a>
              </span>
            )}
          </div>
        </div>
        {templateConfig.photoPosition !== 'header-left' && renderPhotoAvatar('w-16 h-16')}
      </header>
    );
  };

  // Skills format renderer
  const renderSkills = () => {
    if (!skills.length) return null;

    if (skillsLayout === 'inline-pipe') {
      return (
        <p className="text-xs text-slate-800 leading-relaxed font-medium">
          {skills.join('  |  ')}
        </p>
      );
    }

    if (skillsLayout === 'dots') {
      return (
        <p className="text-xs text-slate-800 leading-relaxed font-medium">
          {skills.join('  •  ')}
        </p>
      );
    }

    if (skillsLayout === 'pills') {
      return (
        <div className="flex flex-wrap gap-1.5">
          {skills.map((s, idx) => (
            <span
              key={idx}
              className="text-[11px] font-medium px-2.5 py-0.5 rounded-full"
              style={{ backgroundColor: `${activeAccent}12`, color: activeAccent, border: `1px solid ${activeAccent}33` }}
            >
              {s}
            </span>
          ))}
        </div>
      );
    }

    // Default tags
    return (
      <div className="flex flex-wrap gap-1.5">
        {skills.map((s, idx) => (
          <span
            key={idx}
            className="bg-slate-50 border border-slate-200 text-slate-800 text-[11px] font-medium px-2.5 py-0.5 rounded"
          >
            {s}
          </span>
        ))}
      </div>
    );
  };

  return (
    <div
      id={id}
      className={`resume-canvas bg-white text-slate-900 shadow-xl mx-auto flex flex-col ${activeFont} ${paddingMap[density] || 'p-8 sm:p-10'} transition-all duration-200 print:shadow-none print:m-0`}
      style={a4CanvasStyle}
    >
      {renderCustomThemeCss()}
      {/* 1. Header */}
      {renderHeader()}

      {/* 2. Professional Summary */}
      {header.summary && (
        <section className={`${sectionMarginMap[density] || 'mb-3.5'} break-inside-avoid ${getHighlightClass('header.summary')}`}>
          {renderDivider("Professional Summary")}
          <p className="text-xs text-slate-700 leading-relaxed text-justify">
            {header.summary}
          </p>
        </section>
      )}

      {/* 3. Core Skills & IT Tools */}
      {(skills.length > 0 || itSkills.length > 0) && (
        <section className={`${sectionMarginMap[density] || 'mb-3.5'} break-inside-avoid ${getHighlightClass('skills')}`}>
          {renderDivider("Skills & Core Competencies")}
          {skills.length > 0 && renderSkills()}
          {itSkills.length > 0 && (
            <div className={skills.length > 0 ? 'mt-2 pt-1.5 border-t border-slate-100' : ''}>
              <span className="text-[10.5px] font-bold text-slate-700 uppercase tracking-wider block mb-1">
                IT &amp; Technical Tools
              </span>
              <p className="text-xs text-slate-700 leading-relaxed">{itSkills.join(' • ')}</p>
            </div>
          )}
        </section>
      )}

      {/* 4. Work Experience */}
      {experiences.length > 0 && (
        <section className={`${sectionMarginMap[density] || 'mb-3.5'} ${getHighlightClass('experiences')}`}>
          {renderDivider("Work Experience")}
          <div className={`flex flex-col ${itemSpaceMap[density] || 'gap-3.5'}`}>
            {experiences.map((exp, expIdx) => (
              <div key={exp.id || expIdx} className="flex flex-col gap-0.5">
                <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-0.5 break-inside-avoid">
                  <div className="flex flex-wrap items-baseline gap-1.5">
                    <span className="text-xs font-bold text-slate-900">{exp.role}</span>
                    <span className="text-xs font-semibold text-slate-600">• {exp.company}</span>
                    {exp.location && !(exp.company || '').toLowerCase().includes(exp.location.toLowerCase()) && <span className="text-xs text-slate-500">({exp.location})</span>}
                  </div>
                  <span className="text-[11px] font-mono text-slate-500 font-medium whitespace-nowrap shrink-0">
                    {exp.period}
                  </span>
                </div>

                {Array.isArray(exp.bullets) && exp.bullets.length > 0 && (
                  <ul className="space-y-1 text-xs text-slate-700 leading-relaxed mt-0.5">
                    {exp.bullets.map((b, bIdx) => (
                      <li key={bIdx} className="flex items-start gap-1.5">
                        <span className="shrink-0 text-slate-400 font-bold select-none">{bulletChar}</span>
                        <span className="flex-1">{b}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 5. Key Projects */}
      {projects.length > 0 && (
        <section className={`${sectionMarginMap[density] || 'mb-3.5'} ${getHighlightClass('projects')}`}>
          {renderDivider("Key Projects & Initiatives")}
          <div className={projectGridClass}>
            {projects.map((proj, idx) => (
              <div key={idx} className={projectCardClass} style={projectCardStyle}>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-900">{proj.title}</span>
                  {renderProjectLink(proj)}
                </div>
                {proj.tech && <span className="text-[10px] font-mono block mt-0.5" style={{ color: activeAccent }}>{proj.tech}</span>}
                {Array.isArray(proj.bullets) && proj.bullets.length > 0 ? (
                  <ul className="space-y-0.5 mt-1 text-[11px] text-slate-600 leading-snug">
                      {proj.bullets.map((b, bIdx) => (
                        <li key={bIdx} className="flex items-start gap-1.5">
                          <span className="shrink-0 text-slate-400 font-bold select-none">•</span>
                          <span className="flex-1">{b}</span>
                        </li>
                      ))}
                    </ul>
                ) : proj.description ? (
                  <p className="text-[11px] text-slate-600 mt-1 leading-snug">{proj.description}</p>
                ) : null}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 6. Education & Credentials */}
      {(education.length > 0 || certifications.length > 0) && (
        <section className={sectionMarginMap[density] || 'mb-3'}>
          {renderDivider("Education & Credentials")}
          <div className="flex flex-wrap justify-between gap-4 text-xs text-slate-700">
            {education.length > 0 && (
              <div className="flex flex-col gap-2 flex-1 min-w-[240px]">
                {education.map((edu, idx) => (
                  <div key={idx} className="text-slate-700 font-medium text-[11px]">
                    <span className="font-bold text-slate-900 block">{edu.degree}</span>
                    {edu.institution && <span className="text-slate-600 block text-[10.5px]">{edu.institution}</span>}
                    {(edu.year || edu.details || edu.grade) && (
                      <span className="text-slate-500 block text-[10px] font-mono mt-0.5">
                        {[edu.year, edu.details, edu.grade].filter(Boolean).join(" | ")}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}

            {certifications.length > 0 && (
              <div className="flex flex-col gap-1.5">
                <span className="font-bold text-slate-900 uppercase text-[10.5px] block">Certifications</span>
                <div className="flex flex-wrap gap-1">
                  {certifications.map((c, idx) => (
                    <span key={idx} className="bg-slate-50 border border-slate-200 px-2 py-0.5 rounded text-[10.5px]">
                      {typeof c === 'string' ? c : c.name || ''}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* 7. Languages */}
      {languages.length > 0 && (
        <section className="mb-2">
          {renderDivider("Languages")}
          <div className="flex flex-wrap gap-2 text-xs text-slate-700">
            {languages.map((l, idx) => (
              <span key={idx} className="bg-slate-50 border border-slate-200 px-2 py-0.5 rounded text-[10.5px]">
                {l.name} {l.level ? `(${l.level})` : ''}
              </span>
            ))}
          </div>
        </section>
      )}

      {/* 8. Universal Domain-Specific Custom Sections (Only shown when present in candidate's CV) */}
      {customSections.length > 0 && customSections.map((sec, sIdx) => (
        <section key={sIdx} className={`${sectionMarginMap[density] || 'mb-3.5'} break-inside-avoid`}>
          {renderDivider(sec.title)}
          <ul className="space-y-1 text-xs text-slate-700 leading-snug">
            {(Array.isArray(sec.items) ? sec.items : []).map((item, iIdx) => (
              <li key={iIdx} className="flex items-start gap-2">
                <span className="shrink-0 font-bold select-none" style={{ color: activeAccent }}>•</span>
                <span className="flex-1">{item}</span>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

/**
 * RESUMEAI PRO — 75 ATS TEMPLATES CATALOG
 * 
 * Curated across 7 distinct professional categories.
 * Each template specifies strict layout, typography, density, and divider tokens
 * ensuring 100% data preservation and strict 1 to 2 A4 page budget.
 */

export const CATEGORIES = [
  { id: 'all', label: 'All Templates', count: 230 },
  { id: 'photo-modern', label: 'Photo Modern', count: 55 },
  { id: 'two-column', label: 'Two-Column Modern', count: 48 },
  { id: 'executive', label: 'Executive & Corporate', count: 29 },
  { id: 'tech', label: 'Tech & Engineering', count: 30 },
  { id: 'ivy', label: 'Academic & Classical', count: 17 },
  { id: 'compact', label: 'Compact 1-Page', count: 18 },
  { id: 'finance', label: 'Finance & Consulting', count: 17 },
  { id: 'creative', label: 'Creative & Minimal', count: 16 }
];

export const TEMPLATES = [
  // ==========================================
  // 1. EXECUTIVE & CORPORATE (12 TEMPLATES)
  // ==========================================
  {
    id: 'modern-executive',
    name: 'Modern Executive',
    category: 'executive',
    categoryLabel: 'Executive & Corporate',
    badge: 'Flagship ATS',
    description: 'Clean linear hierarchy with subtle accent styling. Universally preferred by enterprise recruiters.',
    layout: 'single-column',
    headerStyle: 'accent-bar',
    dividerStyle: 'solid-accent',
    fontFamily: 'font-sans',
    density: 'balanced',
    bulletStyle: 'disc',
    skillsLayout: 'inline-pipe',
    accentColor: '#2563eb'
  },
  {
    id: 'corporate-slate',
    name: 'Corporate Slate',
    category: 'executive',
    categoryLabel: 'Executive & Corporate',
    badge: 'Enterprise Grade',
    description: 'Deep slate accents with authoritative header structure. Engineered for senior management.',
    layout: 'single-column',
    headerStyle: 'bordered-box',
    dividerStyle: 'subtle-gray',
    fontFamily: 'font-sans',
    density: 'balanced',
    bulletStyle: 'disc',
    skillsLayout: 'tags',
    accentColor: '#334155'
  },
  {
    id: 'c-suite-prestige',
    name: 'C-Suite Prestige',
    category: 'executive',
    categoryLabel: 'Executive & Corporate',
    badge: 'Board Level',
    description: 'Refined serif typography with prominent career milestones. Tailored for VP and C-level roles.',
    layout: 'single-column',
    headerStyle: 'centered-formal',
    dividerStyle: 'double-rule',
    fontFamily: 'font-serif',
    density: 'compact',
    bulletStyle: 'disc',
    skillsLayout: 'dots',
    accentColor: '#1e293b'
  },
  {
    id: 'wall-street-leader',
    name: 'Wall Street Leader',
    category: 'executive',
    categoryLabel: 'Executive & Corporate',
    badge: 'Global Banking',
    description: 'Strict, no-nonsense financial leadership layout with clear quantitative emphasis.',
    layout: 'single-column',
    headerStyle: 'minimal',
    dividerStyle: 'solid-accent',
    fontFamily: 'font-serif',
    density: 'compact',
    bulletStyle: 'hyphen',
    skillsLayout: 'inline-pipe',
    accentColor: '#0f172a'
  },
  {
    id: 'global-director',
    name: 'Global Director',
    category: 'executive',
    categoryLabel: 'Executive & Corporate',
    badge: 'Multi-National',
    description: 'Polished international corporate layout with clean contact banner and section tags.',
    layout: 'banner-two-column',
    headerStyle: 'badge-head',
    dividerStyle: 'left-callout',
    fontFamily: 'font-sans',
    density: 'balanced',
    bulletStyle: 'circle',
    skillsLayout: 'pills',
    accentColor: '#1d4ed8'
  },
  {
    id: 'enterprise-lead',
    name: 'Enterprise Lead',
    category: 'executive',
    categoryLabel: 'Executive & Corporate',
    badge: 'Operations',
    description: 'Structured linear format for program directors, VPs, and enterprise operations leads.',
    layout: 'single-column',
    headerStyle: 'left-accent',
    dividerStyle: 'solid-accent',
    fontFamily: 'font-sans',
    density: 'balanced',
    bulletStyle: 'disc',
    skillsLayout: 'tags',
    accentColor: '#0284c7'
  },
  {
    id: 'boardroom-elite',
    name: 'Boardroom Elite',
    category: 'executive',
    categoryLabel: 'Executive & Corporate',
    badge: 'Governance',
    description: 'Formal double-bordered styling emphasizing board governance, advisory, and steering history.',
    layout: 'single-column',
    headerStyle: 'centered-formal',
    dividerStyle: 'double-rule',
    fontFamily: 'font-serif',
    density: 'compact',
    bulletStyle: 'disc',
    skillsLayout: 'inline-pipe',
    accentColor: '#1e1b4b'
  },
  {
    id: 'metro-executive',
    name: 'Metro Executive',
    category: 'executive',
    categoryLabel: 'Executive & Corporate',
    badge: 'Metropolitan',
    description: 'Modern urban corporate styling with bold subheadings and high readability.',
    layout: 'two-column-right',
    headerStyle: 'left-accent',
    dividerStyle: 'left-callout',
    fontFamily: 'font-sans',
    density: 'balanced',
    bulletStyle: 'arrow',
    skillsLayout: 'tags',
    accentColor: '#0369a1'
  },
  {
    id: 'summit-leadership',
    name: 'Summit Leadership',
    category: 'executive',
    categoryLabel: 'Executive & Corporate',
    badge: 'Strategic',
    description: 'Crisp header strip highlighting executive core competencies and strategic achievements.',
    layout: 'header-banner',
    headerStyle: 'top-strip',
    dividerStyle: 'solid-accent',
    fontFamily: 'font-sans',
    density: 'balanced',
    bulletStyle: 'disc',
    skillsLayout: 'pills',
    accentColor: '#1e3a8a'
  },

  // ==========================================
  // 2. TECH & ENGINEERING (12 TEMPLATES)
  // ==========================================
  {
    id: 'tech-minimal',
    name: 'Tech Minimalist',
    category: 'tech',
    categoryLabel: 'Tech & Engineering',
    badge: 'Dev Favorite',
    description: 'Streamlined monospace-friendly format with skill tags. Built for Engineering & Product.',
    layout: 'single-column',
    headerStyle: 'clean-modern',
    dividerStyle: 'subtle-gray',
    fontFamily: 'font-sans',
    density: 'compact',
    bulletStyle: 'disc',
    skillsLayout: 'tags',
    accentColor: '#2563eb'
  },
  {
    id: 'silicon-valley',
    name: 'Silicon Valley Standard',
    category: 'tech',
    categoryLabel: 'Tech & Engineering',
    badge: 'Big-Tech ATS',
    description: 'Clean engineering standard across leading product & cloud teams. Metrics-first with crisp technical tags.',
    layout: 'bento-tech',
    headerStyle: 'minimal',
    dividerStyle: 'solid-accent',
    fontFamily: 'font-sans',
    density: 'compact',
    bulletStyle: 'disc',
    skillsLayout: 'tags',
    accentColor: '#0284c7'
  },
  {
    id: 'devsecops-pro',
    name: 'DevSecOps & Cloud Pro',
    category: 'tech',
    categoryLabel: 'Tech & Engineering',
    badge: 'Cloud & Infra',
    description: 'Designed for SRE, Kubernetes, and Cloud Security engineers with dedicated infrastructure badges.',
    layout: 'two-column-dark',
    headerStyle: 'badge-head',
    dividerStyle: 'left-callout',
    fontFamily: 'font-mono',
    density: 'compact',
    bulletStyle: 'arrow',
    skillsLayout: 'pills',
    accentColor: '#0f766e'
  },
  {
    id: 'fullstack-architect',
    name: 'Full Stack Architect',
    category: 'tech',
    categoryLabel: 'Tech & Engineering',
    badge: 'Full Stack',
    description: 'Balanced visual framework separating frontend, backend, database, and system architecture.',
    layout: 'bento-tech',
    headerStyle: 'accent-bar',
    dividerStyle: 'solid-accent',
    fontFamily: 'font-sans',
    density: 'compact',
    bulletStyle: 'disc',
    skillsLayout: 'grid-cards',
    accentColor: '#4f46e5'
  },
  {
    id: 'terminal-mono',
    name: 'Terminal Monospace',
    category: 'tech',
    categoryLabel: 'Tech & Engineering',
    badge: 'Pure Mono',
    description: 'Clean terminal aesthetic with monospace headers and crisp bullet alignments for hackers.',
    layout: 'bento-tech',
    headerStyle: 'left-accent',
    dividerStyle: 'dashed',
    fontFamily: 'font-mono',
    density: 'compact',
    bulletStyle: 'hyphen',
    skillsLayout: 'dots',
    accentColor: '#0284c7'
  },
  {
    id: 'cloud-native',
    name: 'Cloud-Native Builder',
    category: 'tech',
    categoryLabel: 'Tech & Engineering',
    badge: 'AWS / GCP / K8s',
    description: 'Tailored for distributed systems practitioners. High clarity for complex microservice projects.',
    layout: 'two-column-right',
    headerStyle: 'accent-bar',
    dividerStyle: 'left-callout',
    fontFamily: 'font-sans',
    density: 'compact',
    bulletStyle: 'disc',
    skillsLayout: 'pills',
    accentColor: '#d97706'
  },
  {
    id: 'data-ai-scientist',
    name: 'AI & Data Scientist',
    category: 'tech',
    categoryLabel: 'Tech & Engineering',
    badge: 'ML / PyTorch / LLM',
    description: 'Optimized for ML models, publication citations, and production LLM pipeline highlights.',
    layout: 'banner-two-column',
    headerStyle: 'bordered-box',
    dividerStyle: 'solid-accent',
    fontFamily: 'font-sans',
    density: 'compact',
    bulletStyle: 'disc',
    skillsLayout: 'tags',
    accentColor: '#7c3aed'
  },
  {
    id: 'cybersecurity-analyst',
    name: 'Cybersecurity & InfoSec',
    category: 'tech',
    categoryLabel: 'Tech & Engineering',
    badge: 'Security / SOC',
    description: 'Accreditation-first layout highlighting certifications (CISSP, CEH), zero-trust architecture, and pen-testing.',
    layout: 'two-column-dark',
    headerStyle: 'left-accent',
    dividerStyle: 'solid-accent',
    fontFamily: 'font-sans',
    density: 'compact',
    bulletStyle: 'diamond',
    skillsLayout: 'pills',
    accentColor: '#dc2626'
  },
  {
    id: 'mobile-ios-android',
    name: 'Mobile Engineer (iOS/Android)',
    category: 'tech',
    categoryLabel: 'Tech & Engineering',
    badge: 'Swift / Kotlin',
    description: 'App store metrics, clean UI architecture, and mobile SDK expertise highlighted seamlessly.',
    layout: 'bento-tech',
    headerStyle: 'clean-modern',
    dividerStyle: 'subtle-gray',
    fontFamily: 'font-sans',
    density: 'compact',
    bulletStyle: 'disc',
    skillsLayout: 'tags',
    accentColor: '#0891b2'
  },
  {
    id: 'product-technologist',
    name: 'Technical Product Lead',
    category: 'tech',
    categoryLabel: 'Tech & Engineering',
    badge: 'Tech PM',
    description: 'Connects deep engineering rigor with user growth, roadmap delivery, and ROI outcomes.',
    layout: 'bento-tech',
    headerStyle: 'accent-bar',
    dividerStyle: 'solid-accent',
    fontFamily: 'font-sans',
    density: 'balanced',
    bulletStyle: 'arrow',
    skillsLayout: 'inline-pipe',
    accentColor: '#2563eb'
  },

  // ==========================================
  // 3. ACADEMIC & CLASSICAL (10 TEMPLATES)
  // ==========================================
  {
    id: 'classic-ivy',
    name: 'Classical Academic Serif',
    category: 'ivy',
    categoryLabel: 'Academic & Classical',
    badge: 'Academic Standard',
    description: 'Traditional centered serif design. The gold standard for Finance, Consulting & Legal.',
    layout: 'centered-formal',
    headerStyle: 'centered-formal',
    dividerStyle: 'subtle-gray',
    fontFamily: 'font-serif',
    density: 'compact',
    bulletStyle: 'disc',
    skillsLayout: 'dots',
    accentColor: '#1e293b'
  },
  {
    id: 'oxford-traditional',
    name: 'Chancellor Traditional',
    category: 'ivy',
    categoryLabel: 'Academic & Classical',
    badge: 'Royal Blue',
    description: 'Deep navy accents, classical serif heading rules, and prioritized scholarly credentials.',
    layout: 'centered-formal',
    headerStyle: 'centered-formal',
    dividerStyle: 'double-rule',
    fontFamily: 'font-serif',
    density: 'compact',
    bulletStyle: 'disc',
    skillsLayout: 'inline-pipe',
    accentColor: '#1e3a8a'
  },
  {
    id: 'harvard-fellow',
    name: 'Dean’s Fellow Crimson',
    category: 'ivy',
    categoryLabel: 'Academic & Classical',
    badge: 'Law & Policy',
    description: 'Crimson-bordered classical academic template built for law clerks, policy advocates, and fellows.',
    layout: 'centered-formal',
    headerStyle: 'centered-formal',
    dividerStyle: 'solid-accent',
    fontFamily: 'font-serif',
    density: 'compact',
    bulletStyle: 'disc',
    skillsLayout: 'dots',
    accentColor: '#991b1b'
  },
  {
    id: 'cambridge-scholar',
    name: 'Senior Research Scholar',
    category: 'ivy',
    categoryLabel: 'Academic & Classical',
    badge: 'Research Standard',
    description: 'Clear division between publications, laboratory leadership, and pedagogical appointments.',
    layout: 'single-column',
    headerStyle: 'clean-modern',
    dividerStyle: 'double-rule',
    fontFamily: 'font-serif',
    density: 'compact',
    bulletStyle: 'circle',
    skillsLayout: 'inline-pipe',
    accentColor: '#0f766e'
  },
  {
    id: 'princeton-research',
    name: 'Principal Science & R&D',
    category: 'ivy',
    categoryLabel: 'Academic & Classical',
    badge: 'Pure Science',
    description: 'Warm amber accent rules with an immaculate hierarchical structure for scientists and researchers.',
    layout: 'bento-tech',
    headerStyle: 'accent-bar',
    dividerStyle: 'solid-accent',
    fontFamily: 'font-serif',
    density: 'compact',
    bulletStyle: 'disc',
    skillsLayout: 'inline-pipe',
    accentColor: '#c2410c'
  },
  {
    id: 'stanford-polymath',
    name: 'Interdisciplinary Polymath',
    category: 'ivy',
    categoryLabel: 'Academic & Classical',
    badge: 'Interdisciplinary',
    description: 'Where modern product dynamism meets academic rigor. Sans-serif body with serif headings.',
    layout: 'bento-tech',
    headerStyle: 'clean-modern',
    dividerStyle: 'left-callout',
    fontFamily: 'font-sans',
    density: 'balanced',
    bulletStyle: 'disc',
    skillsLayout: 'tags',
    accentColor: '#831843'
  },
  {
    id: 'mit-scholar',
    name: 'STEM Lab Investigator',
    category: 'ivy',
    categoryLabel: 'Academic & Classical',
    badge: 'STEM / Labs',
    description: 'Engineering excellence format with clean project breakouts and patent or publication slots.',
    layout: 'bento-tech',
    headerStyle: 'badge-head',
    dividerStyle: 'solid-accent',
    fontFamily: 'font-sans',
    density: 'compact',
    bulletStyle: 'hyphen',
    skillsLayout: 'pills',
    accentColor: '#be123c'
  },

  // ==========================================
  // 4. COMPACT 1-PAGE HIGH-DENSITY (10 TEMPLATES)
  // ==========================================
  {
    id: 'compact-ats',
    name: 'Compact Density ATS',
    category: 'compact',
    categoryLabel: 'Compact 1-Page',
    badge: 'Strict 1-2 Page',
    description: 'Maximum content density. Compounds 5-10 verbose years into strictly 1-2 readable pages.',
    layout: 'compact-dense',
    headerStyle: 'minimal',
    dividerStyle: 'solid-accent',
    fontFamily: 'font-sans',
    density: 'ultra-compact',
    bulletStyle: 'disc',
    skillsLayout: 'inline-pipe',
    accentColor: '#2563eb'
  },
  {
    id: 'one-page-max',
    name: 'One Page Powerhouse',
    category: 'compact',
    categoryLabel: 'Compact 1-Page',
    badge: '1-Page Guaranteed',
    description: 'Engineered specifically for candidates who must pack their entire profile strictly into 1 page.',
    layout: 'fresher-grid',
    headerStyle: 'accent-bar',
    dividerStyle: 'solid-accent',
    fontFamily: 'font-sans',
    density: 'ultra-compact',
    bulletStyle: 'disc',
    skillsLayout: 'tags',
    accentColor: '#0284c7'
  },
  {
    id: 'micro-grid-ats',
    name: 'Micro-Grid High Yield',
    category: 'compact',
    categoryLabel: 'Compact 1-Page',
    badge: 'Dense Micro-Grid',
    description: 'Micro line-heights and streamlined inline metadata to ensure zero line overflowing.',
    layout: 'fresher-grid',
    headerStyle: 'bordered-box',
    dividerStyle: 'subtle-gray',
    fontFamily: 'font-sans',
    density: 'ultra-compact',
    bulletStyle: 'circle',
    skillsLayout: 'pills',
    accentColor: '#475569'
  },
  {
    id: 'fresher-first',
    name: 'Fresher First 1-Page',
    category: 'compact',
    categoryLabel: 'Compact 1-Page',
    badge: 'Fresher Pure 1-Page',
    description: 'No empty whitespace gaps! Elevates education, coursework, and college projects to fill 1 full page.',
    layout: 'fresher-grid',
    headerStyle: 'clean-modern',
    dividerStyle: 'solid-accent',
    fontFamily: 'font-sans',
    density: 'compact',
    bulletStyle: 'disc',
    skillsLayout: 'tags',
    accentColor: '#2563eb'
  },
  {
    id: 'condensed-pro',
    name: 'Condensed Pro',
    category: 'compact',
    categoryLabel: 'Compact 1-Page',
    badge: 'High-Velocity',
    description: 'Tight padding and horizontal contact arrangements for fast scanning by agency recruiters.',
    layout: 'compact-dense',
    headerStyle: 'minimal',
    dividerStyle: 'solid-accent',
    fontFamily: 'font-sans',
    density: 'ultra-compact',
    bulletStyle: 'hyphen',
    skillsLayout: 'inline-pipe',
    accentColor: '#0f766e'
  },
  {
    id: 'hyper-dense-executive',
    name: 'Hyper-Dense Executive',
    category: 'compact',
    categoryLabel: 'Compact 1-Page',
    badge: '10-Yr Condensed',
    description: 'Allows 10+ years of senior experience to fit strictly within 2 A4 pages without omission.',
    layout: 'compact-dense',
    headerStyle: 'accent-bar',
    dividerStyle: 'left-callout',
    fontFamily: 'font-sans',
    density: 'ultra-compact',
    bulletStyle: 'disc',
    skillsLayout: 'dots',
    accentColor: '#1e293b'
  },
  {
    id: 'tight-matrix',
    name: 'Tight Matrix ATS',
    category: 'compact',
    categoryLabel: 'Compact 1-Page',
    badge: 'Space-Efficient',
    description: 'Uses compact inline separators and space-efficient tags to preserve every single bullet.',
    layout: 'fresher-grid',
    headerStyle: 'clean-modern',
    dividerStyle: 'subtle-gray',
    fontFamily: 'font-sans',
    density: 'ultra-compact',
    bulletStyle: 'diamond',
    skillsLayout: 'tags',
    accentColor: '#4338ca'
  },
  {
    id: 'streamline-one',
    name: 'Streamline 1-Page',
    category: 'compact',
    categoryLabel: 'Compact 1-Page',
    badge: 'Essentialist',
    description: 'Essentialist 1-page template removing all unnecessary visual clutter for maximum punch.',
    layout: 'fresher-grid',
    headerStyle: 'left-accent',
    dividerStyle: 'solid-accent',
    fontFamily: 'font-sans',
    density: 'compact',
    bulletStyle: 'arrow',
    skillsLayout: 'pills',
    accentColor: '#0d9488'
  },

  // ==========================================
  // 5. TWO-COLUMN MODERN (11 TEMPLATES)
  // ==========================================
  {
    id: 'two-column-pro',
    name: 'Modern Two-Column Pro',
    category: 'two-column',
    categoryLabel: 'Two-Column Modern',
    badge: 'Dual Column',
    description: 'Distinct sidebar for skills, contact and education. High visual appeal with ATS linear safety.',
    layout: 'two-column-left',
    headerStyle: 'clean-modern',
    dividerStyle: 'solid-accent',
    fontFamily: 'font-sans',
    density: 'balanced',
    bulletStyle: 'disc',
    skillsLayout: 'tags',
    accentColor: '#2563eb'
  },
  {
    id: 'sidebar-accent',
    name: 'Sidebar Accent Slate',
    category: 'two-column',
    categoryLabel: 'Two-Column Modern',
    badge: 'Accent Left Rail',
    description: 'Slate tinted left rail housing contact, skills, and languages with main body experience.',
    layout: 'two-column-dark',
    headerStyle: 'accent-bar',
    dividerStyle: 'subtle-gray',
    fontFamily: 'font-sans',
    density: 'compact',
    bulletStyle: 'disc',
    skillsLayout: 'pills',
    accentColor: '#334155'
  },
  {
    id: 'dual-stream',
    name: 'Dual Stream Pro',
    category: 'two-column',
    categoryLabel: 'Two-Column Modern',
    badge: 'Asymmetric Split',
    description: '30/70 asymmetric width ratio giving maximum runway to work experience bullet points.',
    layout: 'two-column-right',
    headerStyle: 'minimal',
    dividerStyle: 'solid-accent',
    fontFamily: 'font-sans',
    density: 'compact',
    bulletStyle: 'circle',
    skillsLayout: 'tags',
    accentColor: '#0284c7'
  },
  {
    id: 'metro-split',
    name: 'Metro Split',
    category: 'two-column',
    categoryLabel: 'Two-Column Modern',
    badge: 'Modern Metro',
    description: 'Clean modern grid format separating credentials and technical capabilities into parallel streams.',
    layout: 'banner-two-column',
    headerStyle: 'left-accent',
    dividerStyle: 'left-callout',
    fontFamily: 'font-sans',
    density: 'balanced',
    bulletStyle: 'arrow',
    skillsLayout: 'pills',
    accentColor: '#4f46e5'
  },
  {
    id: 'nordic-dual',
    name: 'Nordic Clean Dual',
    category: 'two-column',
    categoryLabel: 'Two-Column Modern',
    badge: 'Scandinavian Clean',
    description: 'Inspired by Scandinavian design: clean lines, generous typography, and subtle border dividers.',
    layout: 'two-column-left',
    headerStyle: 'clean-modern',
    dividerStyle: 'subtle-gray',
    fontFamily: 'font-sans',
    density: 'balanced',
    bulletStyle: 'disc',
    skillsLayout: 'tags',
    accentColor: '#0f766e'
  },
  {
    id: 'executive-split',
    name: 'Executive Rail Split',
    category: 'two-column',
    categoryLabel: 'Two-Column Modern',
    badge: 'Corporate Sidebar',
    description: 'Corporate split layout with formal navy header spanning across both columns.',
    layout: 'banner-two-column',
    headerStyle: 'accent-bar',
    dividerStyle: 'solid-accent',
    fontFamily: 'font-serif',
    density: 'compact',
    bulletStyle: 'disc',
    skillsLayout: 'dots',
    accentColor: '#1e3a8a'
  },
  {
    id: 'tech-sidebar',
    name: 'Tech Skills Rail',
    category: 'two-column',
    categoryLabel: 'Two-Column Modern',
    badge: 'Skills Rail',
    description: 'Dedicated developer skills sidebar with language chips, tooling tags, and GitHub badges.',
    layout: 'two-column-dark',
    headerStyle: 'badge-head',
    dividerStyle: 'solid-accent',
    fontFamily: 'font-sans',
    density: 'compact',
    bulletStyle: 'disc',
    skillsLayout: 'tags',
    accentColor: '#0284c7'
  },
  {
    id: 'hybrid-ats',
    name: 'Hybrid ATS Duo',
    category: 'two-column',
    categoryLabel: 'Two-Column Modern',
    badge: 'Hybrid Pro',
    description: 'Combines full-width summary and education with two-column split experience and skills.',
    layout: 'two-column-right',
    headerStyle: 'top-strip',
    dividerStyle: 'left-callout',
    fontFamily: 'font-sans',
    density: 'compact',
    bulletStyle: 'diamond',
    skillsLayout: 'pills',
    accentColor: '#2563eb'
  },
  {
    id: 'crest-column',
    name: 'Crest Column',
    category: 'two-column',
    categoryLabel: 'Two-Column Modern',
    badge: 'Top Crest Dual',
    description: 'Distinctive top crest banner housing name and title, leading into a two-column body.',
    layout: 'timeline-split',
    headerStyle: 'bordered-box',
    dividerStyle: 'solid-accent',
    fontFamily: 'font-sans',
    density: 'balanced',
    bulletStyle: 'disc',
    skillsLayout: 'tags',
    accentColor: '#7c3aed'
  },
  {
    id: 'matrix-duo',
    name: 'Matrix Duo Balanced',
    category: 'two-column',
    categoryLabel: 'Two-Column Modern',
    badge: 'Balanced Dual',
    description: 'Symmetrically balanced layout that evenly distributes credentials and professional achievements.',
    layout: 'two-column-right',
    headerStyle: 'clean-modern',
    dividerStyle: 'subtle-gray',
    fontFamily: 'font-sans',
    density: 'compact',
    bulletStyle: 'circle',
    skillsLayout: 'inline-pipe',
    accentColor: '#059669'
  },
  {
    id: 'monolith-split',
    name: 'Monolith Split',
    category: 'two-column',
    categoryLabel: 'Two-Column Modern',
    badge: 'High-Contrast Rail',
    description: 'High-contrast dark sidebar with crisp white body for standout executive presentation.',
    layout: 'two-column-dark',
    headerStyle: 'left-accent',
    dividerStyle: 'solid-accent',
    fontFamily: 'font-sans',
    density: 'compact',
    bulletStyle: 'arrow',
    skillsLayout: 'pills',
    accentColor: '#18181b'
  },
  {
    id: 'bento-two-col',
    name: 'Bento Dual Cards',
    category: 'two-column',
    categoryLabel: 'Two-Column Modern',
    badge: 'Bento Cards',
    description: 'Enhancv-style rounded bento cards in both columns on a soft slate backdrop for modern clarity.',
    layout: 'two-column-bento',
    headerStyle: 'clean-modern',
    dividerStyle: 'solid-accent',
    fontFamily: 'Plus Jakarta Sans',
    density: 'balanced',
    bulletStyle: 'disc',
    skillsLayout: 'pills',
    accentColor: '#2563eb'
  },
  {
    id: 'aura-gradient-split',
    name: 'Aura Bento Emerald',
    category: 'two-column',
    categoryLabel: 'Two-Column Modern',
    badge: 'Modern Cards',
    description: 'Rounded emerald-accented dual-column card grid engineered for product managers & leaders.',
    layout: 'two-column-bento',
    headerStyle: 'clean-modern',
    dividerStyle: 'solid-accent',
    fontFamily: 'DM Sans',
    density: 'balanced',
    bulletStyle: 'arrow',
    skillsLayout: 'pills',
    accentColor: '#059669'
  },
  {
    id: 'verge-header-span',
    name: 'Verge Span Executive',
    category: 'two-column',
    categoryLabel: 'Two-Column Modern',
    badge: 'Full Header + 2Col',
    description: 'Bold full-width executive name header spanning above a crisp 32/68 dual-column body.',
    layout: 'two-column-header-span',
    headerStyle: 'accent-bar',
    dividerStyle: 'solid-accent',
    fontFamily: 'font-sans',
    density: 'balanced',
    bulletStyle: 'disc',
    skillsLayout: 'tags',
    accentColor: '#1e3a8a'
  },
  {
    id: 'apex-span-split',
    name: 'Apex Span Indigo',
    category: 'two-column',
    categoryLabel: 'Two-Column Modern',
    badge: 'Span Header',
    description: 'High-contrast indigo header span with balanced left competencies rail and right career track.',
    layout: 'two-column-header-span',
    headerStyle: 'accent-bar',
    dividerStyle: 'subtle-gray',
    fontFamily: 'Poppins',
    density: 'compact',
    bulletStyle: 'circle',
    skillsLayout: 'pills',
    accentColor: '#4f46e5'
  },
  {
    id: 'obsidian-right-dark',
    name: 'Obsidian Right Dark',
    category: 'two-column',
    categoryLabel: 'Two-Column Modern',
    badge: 'Dark Right Rail',
    description: 'Inverted modern contrast: crisp white experience column on left with dark slate right sidebar.',
    layout: 'two-column-right-dark',
    headerStyle: 'clean-modern',
    dividerStyle: 'solid-accent',
    fontFamily: 'font-sans',
    density: 'balanced',
    bulletStyle: 'disc',
    skillsLayout: 'tags',
    accentColor: '#0f172a'
  },
  {
    id: 'midnight-right-rail',
    name: 'Midnight Right Rail',
    category: 'two-column',
    categoryLabel: 'Two-Column Modern',
    badge: 'Inverted Split',
    description: 'Sleek dark right-hand sidebar for skills & education while keeping experience primary on left.',
    layout: 'two-column-right-dark',
    headerStyle: 'clean-modern',
    dividerStyle: 'solid-accent',
    fontFamily: 'Work Sans',
    density: 'compact',
    bulletStyle: 'arrow',
    skillsLayout: 'pills',
    accentColor: '#2563eb'
  },
  {
    id: 'pulse-timeline-duo',
    name: 'Pulse Timeline Split',
    category: 'two-column',
    categoryLabel: 'Two-Column Modern',
    badge: 'Timeline + Sidebar',
    description: 'Two-column layout featuring a vertical career timeline rail with circular accent nodes.',
    layout: 'two-column-timeline',
    headerStyle: 'clean-modern',
    dividerStyle: 'solid-accent',
    fontFamily: 'font-sans',
    density: 'balanced',
    bulletStyle: 'disc',
    skillsLayout: 'pills',
    accentColor: '#0d9488'
  },
  {
    id: 'chronicle-timeline-duo',
    name: 'Chronicle Serif Duo',
    category: 'two-column',
    categoryLabel: 'Two-Column Modern',
    badge: 'Editorial Timeline',
    description: 'Editorial serif typography paired with a left competency rail and vertical career timeline.',
    layout: 'two-column-timeline',
    headerStyle: 'clean-modern',
    dividerStyle: 'solid-accent',
    fontFamily: 'Merriweather',
    density: 'balanced',
    bulletStyle: 'disc',
    skillsLayout: 'tags',
    accentColor: '#334155'
  },
  {
    id: 'navy-executive-dark',
    name: 'Navy Dark Sidebar',
    category: 'two-column',
    categoryLabel: 'Two-Column Modern',
    badge: 'Dark Executive',
    description: 'Authoritative dark left sidebar engineered for directors, consultants, and senior leads.',
    layout: 'two-column-dark',
    headerStyle: 'clean-modern',
    dividerStyle: 'solid-accent',
    fontFamily: 'Lato',
    density: 'balanced',
    bulletStyle: 'disc',
    skillsLayout: 'tags',
    accentColor: '#1d4ed8'
  },
  {
    id: 'crimson-banner-split',
    name: 'Crimson Top Banner',
    category: 'two-column',
    categoryLabel: 'Two-Column Modern',
    badge: 'Hero Banner',
    description: 'Striking crimson executive top banner paired with a structured two-column career body.',
    layout: 'banner-two-column',
    headerStyle: 'top-strip',
    dividerStyle: 'solid-accent',
    fontFamily: 'Montserrat',
    density: 'balanced',
    bulletStyle: 'disc',
    skillsLayout: 'tags',
    accentColor: '#be123c'
  },
  {
    id: 'teal-banner-modern',
    name: 'Teal Banner Dual',
    category: 'two-column',
    categoryLabel: 'Two-Column Modern',
    badge: 'Banner + 2Col',
    description: 'Modern teal full-width header banner with clean two-column skill & project presentation.',
    layout: 'banner-two-column',
    headerStyle: 'top-strip',
    dividerStyle: 'solid-accent',
    fontFamily: 'Open Sans',
    density: 'balanced',
    bulletStyle: 'arrow',
    skillsLayout: 'pills',
    accentColor: '#0d9488'
  },
  {
    id: 'flowcv-minimal-split',
    name: 'FlowCV Clean Split',
    category: 'two-column',
    categoryLabel: 'Two-Column Modern',
    badge: 'Flow Modern',
    description: 'Ultra-clean modern two-column split inspired by top European tech CV layouts.',
    layout: 'two-column-left',
    headerStyle: 'clean-modern',
    dividerStyle: 'subtle-gray',
    fontFamily: 'Roboto',
    density: 'compact',
    bulletStyle: 'disc',
    skillsLayout: 'pills',
    accentColor: '#0284c7'
  },
  {
    id: 'kick-violet-bento',
    name: 'Violet Bento Studio',
    category: 'two-column',
    categoryLabel: 'Two-Column Modern',
    badge: 'Bento Violet',
    description: 'Contemporary violet-accented bento card two-column design for product & design leaders.',
    layout: 'two-column-bento',
    headerStyle: 'clean-modern',
    dividerStyle: 'solid-accent',
    fontFamily: 'Plus Jakarta Sans',
    density: 'balanced',
    bulletStyle: 'circle',
    skillsLayout: 'pills',
    accentColor: '#7c3aed'
  },
  {
    id: 'amber-span-pro',
    name: 'Amber Span Pro',
    category: 'two-column',
    categoryLabel: 'Two-Column Modern',
    badge: 'Span + 2Col',
    description: 'Warm amber accent rule under a full-width header with crisp two-column experience flow.',
    layout: 'two-column-header-span',
    headerStyle: 'accent-bar',
    dividerStyle: 'solid-accent',
    fontFamily: 'Source Sans 3',
    density: 'balanced',
    bulletStyle: 'disc',
    skillsLayout: 'tags',
    accentColor: '#d97706'
  },
  {
    id: 'graphite-right-split',
    name: 'Graphite Right Split',
    category: 'two-column',
    categoryLabel: 'Two-Column Modern',
    badge: '68/32 Split',
    description: 'Balanced 68/32 right-hand sidebar keeping work history wide and readable.',
    layout: 'two-column-right',
    headerStyle: 'clean-modern',
    dividerStyle: 'subtle-gray',
    fontFamily: 'IBM Plex Sans',
    density: 'balanced',
    bulletStyle: 'hyphen',
    skillsLayout: 'tags',
    accentColor: '#475569'
  },
  {
    id: 'emerald-timeline-rail',
    name: 'Emerald Timeline Rail',
    category: 'two-column',
    categoryLabel: 'Two-Column Modern',
    badge: 'Timeline Split',
    description: 'Left competency rail paired with an emerald-accented career progression timeline.',
    layout: 'two-column-timeline',
    headerStyle: 'clean-modern',
    dividerStyle: 'solid-accent',
    fontFamily: 'Nunito',
    density: 'balanced',
    bulletStyle: 'disc',
    skillsLayout: 'pills',
    accentColor: '#059669'
  },
  {
    id: 'slate-hero-banner',
    name: 'Slate Hero Banner',
    category: 'two-column',
    categoryLabel: 'Two-Column Modern',
    badge: 'Executive Banner',
    description: 'Deep slate executive top banner paired with an airy two-column ATS layout.',
    layout: 'banner-two-column',
    headerStyle: 'top-strip',
    dividerStyle: 'solid-accent',
    fontFamily: 'font-sans',
    density: 'balanced',
    bulletStyle: 'disc',
    skillsLayout: 'tags',
    accentColor: '#1e293b'
  },

  // ==========================================
  // 6. FINANCE & CONSULTING (10 TEMPLATES)
  // ==========================================
  {
    id: 'mckinsey-consultant',
    name: 'Management Strategy Consultant',
    category: 'finance',
    categoryLabel: 'Finance & Consulting',
    badge: 'Strategy Standard',
    description: 'Structured top-down pyramid hierarchy highlighting problem solving, impact metrics, and client ROI.',
    layout: 'single-column',
    headerStyle: 'minimal',
    dividerStyle: 'solid-accent',
    fontFamily: 'font-serif',
    density: 'compact',
    bulletStyle: 'disc',
    skillsLayout: 'inline-pipe',
    accentColor: '#1e3a8a'
  },
  {
    id: 'goldman-analyst',
    name: 'Investment Banking Analyst',
    category: 'finance',
    categoryLabel: 'Finance & Consulting',
    badge: 'Investment Banking',
    description: 'The strict M&A and capital markets template. Emphasizes deal sizes, valuation models, and quantitative rigor.',
    layout: 'single-column',
    headerStyle: 'centered-formal',
    dividerStyle: 'double-rule',
    fontFamily: 'font-serif',
    density: 'compact',
    bulletStyle: 'hyphen',
    skillsLayout: 'dots',
    accentColor: '#0f172a'
  },
  {
    id: 'bain-advisory',
    name: 'Executive Advisory Lead',
    category: 'finance',
    categoryLabel: 'Finance & Consulting',
    badge: 'Management Consulting',
    description: 'Crimson accent line with structured case engagement formats and clear leadership points.',
    layout: 'single-column',
    headerStyle: 'accent-bar',
    dividerStyle: 'solid-accent',
    fontFamily: 'font-sans',
    density: 'compact',
    bulletStyle: 'disc',
    skillsLayout: 'tags',
    accentColor: '#b91c1c'
  },
  {
    id: 'private-equity',
    name: 'Private Equity & VC Lead',
    category: 'finance',
    categoryLabel: 'Finance & Consulting',
    badge: 'PE / VC Lead',
    description: 'Focused on portfolio performance, EBITDA multiples, fund deployments, and board advisory roles.',
    layout: 'single-column',
    headerStyle: 'bordered-box',
    dividerStyle: 'solid-accent',
    fontFamily: 'font-serif',
    density: 'compact',
    bulletStyle: 'disc',
    skillsLayout: 'inline-pipe',
    accentColor: '#1e293b'
  },
  {
    id: 'quant-trader',
    name: 'Quantitative Trader',
    category: 'finance',
    categoryLabel: 'Finance & Consulting',
    badge: 'Quant Finance',
    description: 'Sharpe ratio, alpha generation, and algorithmic execution prioritized for quantitative hedge funds.',
    layout: 'bento-tech',
    headerStyle: 'clean-modern',
    dividerStyle: 'subtle-gray',
    fontFamily: 'font-mono',
    density: 'ultra-compact',
    bulletStyle: 'hyphen',
    skillsLayout: 'tags',
    accentColor: '#059669'
  },
  {
    id: 'venture-partner',
    name: 'Venture Partner & Angel',
    category: 'finance',
    categoryLabel: 'Finance & Consulting',
    badge: 'Venture Capital',
    description: 'Modern clean format balancing startup advisory, term sheet negotiations, and fund governance.',
    layout: 'two-column-right',
    headerStyle: 'left-accent',
    dividerStyle: 'left-callout',
    fontFamily: 'font-sans',
    density: 'balanced',
    bulletStyle: 'arrow',
    skillsLayout: 'tags',
    accentColor: '#6366f1'
  },
  {
    id: 'fintech-disruptor',
    name: 'FinTech & Neo-Banking',
    category: 'finance',
    categoryLabel: 'Finance & Consulting',
    badge: 'Neo-Banking',
    description: 'Where financial compliance meets high-growth digital banking innovation and product velocity.',
    layout: 'banner-two-column',
    headerStyle: 'badge-head',
    dividerStyle: 'solid-accent',
    fontFamily: 'font-sans',
    density: 'compact',
    bulletStyle: 'circle',
    skillsLayout: 'pills',
    accentColor: '#0284c7'
  },

  // ==========================================
  // 7. CREATIVE & MINIMAL (10 TEMPLATES)
  // ==========================================
  {
    id: 'swiss-minimalist',
    name: 'Swiss Minimalist (Bauhaus)',
    category: 'creative',
    categoryLabel: 'Creative & Minimal',
    badge: 'Bauhaus Clean',
    description: 'Rooted in International Typographic Style. High grid discipline, neutral palette, and pure legibility.',
    layout: 'single-column',
    headerStyle: 'minimal',
    dividerStyle: 'subtle-gray',
    fontFamily: 'font-sans',
    density: 'balanced',
    bulletStyle: 'hyphen',
    skillsLayout: 'inline-pipe',
    accentColor: '#18181b'
  },
  {
    id: 'neo-modernist',
    name: 'Neo-Modernist',
    category: 'creative',
    categoryLabel: 'Creative & Minimal',
    badge: 'Modern Geometric',
    description: 'Geometric typography with crisp pill badges and balanced breathing room between sections.',
    layout: 'bento-tech',
    headerStyle: 'clean-modern',
    dividerStyle: 'left-callout',
    fontFamily: 'font-sans',
    density: 'balanced',
    bulletStyle: 'arrow',
    skillsLayout: 'pills',
    accentColor: '#4f46e5'
  },
  {
    id: 'editorial-curator',
    name: 'Editorial Curator',
    category: 'creative',
    categoryLabel: 'Creative & Minimal',
    badge: 'Typographic Clean',
    description: 'Magazine editorial aesthetics with serif headers and refined line heights for creative writers and editors.',
    layout: 'single-column',
    headerStyle: 'centered-formal',
    dividerStyle: 'double-rule',
    fontFamily: 'font-serif',
    density: 'balanced',
    bulletStyle: 'disc',
    skillsLayout: 'dots',
    accentColor: '#44403c'
  },
  {
    id: 'linear-studio',
    name: 'Linear Studio Clean',
    category: 'creative',
    categoryLabel: 'Creative & Minimal',
    badge: 'Linear Style',
    description: 'Inspired by modern software tools like Linear and Raycast. Subtle gray borders with vibrant accents.',
    layout: 'timeline-split',
    headerStyle: 'badge-head',
    dividerStyle: 'solid-accent',
    fontFamily: 'font-sans',
    density: 'compact',
    bulletStyle: 'disc',
    skillsLayout: 'tags',
    accentColor: '#5b21b6'
  },
  {
    id: 'product-designer',
    name: 'Product & UX Designer',
    category: 'creative',
    categoryLabel: 'Creative & Minimal',
    badge: 'UI/UX Craft',
    description: 'Balances case study narratives, design systems experience, and user research metrics elegantly.',
    layout: 'two-column-right',
    headerStyle: 'accent-bar',
    dividerStyle: 'solid-accent',
    fontFamily: 'font-sans',
    density: 'balanced',
    bulletStyle: 'circle',
    skillsLayout: 'pills',
    accentColor: '#0ea5e9'
  },
  {
    id: 'atelier-creative',
    name: 'Atelier Creative Studio',
    category: 'creative',
    categoryLabel: 'Creative & Minimal',
    badge: 'Studio Atelier',
    description: 'Warm terra-cotta accents with refined typography for creative directors, architects, and studio leads.',
    layout: 'two-column-dark',
    headerStyle: 'left-accent',
    dividerStyle: 'subtle-gray',
    fontFamily: 'font-serif',
    density: 'balanced',
    bulletStyle: 'disc',
    skillsLayout: 'inline-pipe',
    accentColor: '#9a3412'
  },
  // ==========================================
  // 8. PHOTO MODERN & PORTRAIT SERIES (35 TEMPLATES)
  // ==========================================
  ...[
    { id: 'photo-exec-navy', name: 'Executive Portrait Navy', badge: 'Photo Two-Col', layout: 'two-column-dark', photoPosition: 'sidebar-top', defaultPhotoShape: 'circle', accentColor: '#1e3a8a', fontFamily: 'font-sans', headerStyle: 'dark-banner', skillsLayout: 'pills' },
    { id: 'photo-metro-split', name: 'Metro Split Portrait', badge: 'Photo Modern', layout: 'two-column-left', photoPosition: 'sidebar-top', defaultPhotoShape: 'circle', accentColor: '#2563eb', fontFamily: 'font-sans', headerStyle: 'left-accent', skillsLayout: 'pills' },
    { id: 'photo-nordic-aura', name: 'Nordic Aura Portrait', badge: 'Minimal Photo', layout: 'two-column-nordic', photoPosition: 'sidebar-top', defaultPhotoShape: 'rounded', accentColor: '#0f766e', fontFamily: 'font-sans', headerStyle: 'minimal-line', skillsLayout: 'pills' },
    { id: 'photo-royal-crest', name: 'Royal Crest Sidebar', badge: 'Gold & Navy', layout: 'two-column-royal', photoPosition: 'sidebar-top', defaultPhotoShape: 'circle', accentColor: '#b45309', fontFamily: 'font-serif', headerStyle: 'accent-bar', skillsLayout: 'inline-pipe' },
    { id: 'photo-slate-pro', name: 'Slate Pro Sidebar', badge: 'Corporate Photo', layout: 'two-column-slate', photoPosition: 'sidebar-top', defaultPhotoShape: 'rounded', accentColor: '#334155', fontFamily: 'font-sans', headerStyle: 'left-accent', skillsLayout: 'pills' },
    { id: 'photo-mint-fresh', name: 'Mint Fresh Fresher', badge: 'Fresher Photo', layout: 'two-column-mint', photoPosition: 'sidebar-top', defaultPhotoShape: 'circle', accentColor: '#059669', fontFamily: 'font-sans', headerStyle: 'accent-bar', skillsLayout: 'pills' },
    { id: 'photo-right-horizon', name: 'Right Horizon Portrait', badge: 'Right Sidebar', layout: 'two-column-right', photoPosition: 'sidebar-top', defaultPhotoShape: 'circle', accentColor: '#4f46e5', fontFamily: 'font-sans', headerStyle: 'accent-bar', skillsLayout: 'pills' },
    { id: 'photo-obsidian-lead', name: 'Obsidian Tech Lead', badge: 'Dark Sidebar', layout: 'two-column-sidebar', photoPosition: 'sidebar-top', defaultPhotoShape: 'rounded', accentColor: '#0284c7', fontFamily: 'font-sans', headerStyle: 'dark-banner', skillsLayout: 'pills' },
    { id: 'photo-banner-azure', name: 'Azure Top Banner', badge: 'Banner Photo', layout: 'single-column', photoPosition: 'header-right', defaultPhotoShape: 'circle', accentColor: '#0284c7', fontFamily: 'font-sans', headerStyle: 'dark-banner', skillsLayout: 'pills' },
    { id: 'photo-banner-indigo', name: 'Indigo Executive Header', badge: 'Header Left', layout: 'single-column', photoPosition: 'header-left', defaultPhotoShape: 'rounded', accentColor: '#4338ca', fontFamily: 'font-sans', headerStyle: 'accent-bar', skillsLayout: 'pills' },
    { id: 'photo-clean-corner', name: 'Clean Corner Portrait', badge: 'ATS Photo', layout: 'single-column', photoPosition: 'header-right', defaultPhotoShape: 'rounded', accentColor: '#1d4ed8', fontFamily: 'font-sans', headerStyle: 'minimal-line', skillsLayout: 'inline-pipe' },
    { id: 'photo-ivy-scholar', name: 'Ivy Portrait Classic', badge: 'Academic Photo', layout: 'classic-ivy', photoPosition: 'header-right', defaultPhotoShape: 'rounded', accentColor: '#1e293b', fontFamily: 'font-serif', headerStyle: 'centered', skillsLayout: 'inline-pipe' },
    { id: 'photo-tech-matrix', name: 'Tech Matrix Portrait', badge: 'Dev Photo', layout: 'tech-minimal', photoPosition: 'header-right', defaultPhotoShape: 'rounded', accentColor: '#0f172a', fontFamily: 'font-mono', headerStyle: 'minimal-line', skillsLayout: 'pills' },
    { id: 'photo-compact-pro', name: 'Compact 1-Page Photo', badge: '1-Page Photo', layout: 'compact-page', photoPosition: 'header-right', defaultPhotoShape: 'circle', accentColor: '#2563eb', fontFamily: 'font-sans', headerStyle: 'accent-bar', skillsLayout: 'inline-pipe' },
    { id: 'photo-timeline-arc', name: 'Timeline Arc Portrait', badge: 'Timeline Photo', layout: 'timeline-split', photoPosition: 'header-right', defaultPhotoShape: 'circle', accentColor: '#7c3aed', fontFamily: 'font-sans', headerStyle: 'accent-bar', skillsLayout: 'pills' },
    { id: 'photo-bento-studio', name: 'Bento Grid Portrait', badge: 'Bento Photo', layout: 'bento-tech', photoPosition: 'header-right', defaultPhotoShape: 'rounded', accentColor: '#0d9488', fontFamily: 'font-sans', headerStyle: 'accent-bar', skillsLayout: 'pills' },
    { id: 'photo-fresher-spark', name: 'Fresher Spark Grid', badge: 'Campus Photo', layout: 'fresher-grid', photoPosition: 'header-right', defaultPhotoShape: 'circle', accentColor: '#2563eb', fontFamily: 'font-sans', headerStyle: 'accent-bar', skillsLayout: 'pills' },
    { id: 'photo-crimson-director', name: 'Crimson Director Split', badge: 'Leadership', layout: 'two-column-dark', photoPosition: 'sidebar-top', defaultPhotoShape: 'rounded', accentColor: '#be123c', fontFamily: 'font-sans', headerStyle: 'dark-banner', skillsLayout: 'pills' },
    { id: 'photo-emerald-growth', name: 'Emerald Growth Lead', badge: 'Sales/Mktg', layout: 'two-column-left', photoPosition: 'sidebar-top', defaultPhotoShape: 'circle', accentColor: '#047857', fontFamily: 'font-sans', headerStyle: 'left-accent', skillsLayout: 'pills' },
    { id: 'photo-violet-product', name: 'Violet Product Craft', badge: 'PM Photo', layout: 'two-column-right', photoPosition: 'sidebar-top', defaultPhotoShape: 'rounded', accentColor: '#6d28d9', fontFamily: 'font-sans', headerStyle: 'accent-bar', skillsLayout: 'pills' },
    { id: 'photo-amber-consult', name: 'Amber Strategy Split', badge: 'Consulting', layout: 'two-column-slate', photoPosition: 'sidebar-top', defaultPhotoShape: 'circle', accentColor: '#d97706', fontFamily: 'font-sans', headerStyle: 'accent-bar', skillsLayout: 'inline-pipe' },
    { id: 'photo-cobalt-finance', name: 'Cobalt Finance Portrait', badge: 'Finance Photo', layout: 'single-column', photoPosition: 'header-right', defaultPhotoShape: 'rounded', accentColor: '#1e40af', fontFamily: 'font-serif', headerStyle: 'minimal-line', skillsLayout: 'inline-pipe' },
    { id: 'photo-teal-clinical', name: 'Teal Healthcare Pro', badge: 'Medical Photo', layout: 'two-column-nordic', photoPosition: 'sidebar-top', defaultPhotoShape: 'circle', accentColor: '#0f766e', fontFamily: 'font-sans', headerStyle: 'accent-bar', skillsLayout: 'pills' },
    { id: 'photo-rose-hr', name: 'Rose People Partner', badge: 'HR Photo', layout: 'two-column-mint', photoPosition: 'sidebar-top', defaultPhotoShape: 'circle', accentColor: '#e11d48', fontFamily: 'font-sans', headerStyle: 'left-accent', skillsLayout: 'pills' },
    { id: 'photo-charcoal-architect', name: 'Charcoal Architect', badge: 'Senior Eng', layout: 'two-column-sidebar', photoPosition: 'sidebar-top', defaultPhotoShape: 'rounded', accentColor: '#334155', fontFamily: 'font-sans', headerStyle: 'dark-banner', skillsLayout: 'pills' },
    { id: 'photo-sky-designer', name: 'Sky UI/UX Portfolio', badge: 'Design Photo', layout: 'bento-tech', photoPosition: 'header-left', defaultPhotoShape: 'circle', accentColor: '#0284c7', fontFamily: 'font-sans', headerStyle: 'accent-bar', skillsLayout: 'pills' },
    { id: 'photo-plum-editorial', name: 'Plum Editorial Serif', badge: 'Editorial', layout: 'single-column', photoPosition: 'header-left', defaultPhotoShape: 'rounded', accentColor: '#7e22ce', fontFamily: 'font-serif', headerStyle: 'left-accent', skillsLayout: 'inline-pipe' },
    { id: 'photo-ocean-remote', name: 'Ocean Global Remote', badge: 'Global ATS', layout: 'two-column-left', photoPosition: 'sidebar-top', defaultPhotoShape: 'circle', accentColor: '#0369a1', fontFamily: 'font-sans', headerStyle: 'accent-bar', skillsLayout: 'pills' },
    { id: 'photo-bronze-legal', name: 'Bronze Counsel Portrait', badge: 'Legal/CA', layout: 'classic-ivy', photoPosition: 'header-right', defaultPhotoShape: 'rounded', accentColor: '#92400e', fontFamily: 'font-serif', headerStyle: 'minimal-line', skillsLayout: 'inline-pipe' },
    { id: 'photo-cyan-devops', name: 'Cyan Cloud & DevOps', badge: 'Cloud Photo', layout: 'tech-minimal', photoPosition: 'header-left', defaultPhotoShape: 'rounded', accentColor: '#0891b2', fontFamily: 'font-mono', headerStyle: 'accent-bar', skillsLayout: 'pills' },
    { id: 'photo-forest-ops', name: 'Forest Operations Lead', badge: 'Ops Photo', layout: 'two-column-right', photoPosition: 'sidebar-top', defaultPhotoShape: 'circle', accentColor: '#15803d', fontFamily: 'font-sans', headerStyle: 'left-accent', skillsLayout: 'pills' },
    { id: 'photo-graphite-analyst', name: 'Graphite Data Analyst', badge: 'Data Photo', layout: 'timeline-split', photoPosition: 'header-left', defaultPhotoShape: 'rounded', accentColor: '#475569', fontFamily: 'font-sans', headerStyle: 'minimal-line', skillsLayout: 'pills' },
    { id: 'photo-magenta-brand', name: 'Magenta Brand Studio', badge: 'Brand Photo', layout: 'two-column-dark', photoPosition: 'sidebar-top', defaultPhotoShape: 'circle', accentColor: '#be185d', fontFamily: 'font-sans', headerStyle: 'dark-banner', skillsLayout: 'pills' },
    { id: 'photo-sapphire-campus', name: 'Sapphire Graduate', badge: 'Grad Photo', layout: 'fresher-grid', photoPosition: 'header-left', defaultPhotoShape: 'circle', accentColor: '#2563eb', fontFamily: 'font-sans', headerStyle: 'accent-bar', skillsLayout: 'pills' },
    { id: 'photo-titanium-ultra', name: 'Titanium Ultra Compact', badge: 'Dense Photo', layout: 'compact-page', photoPosition: 'header-left', defaultPhotoShape: 'rounded', accentColor: '#0f172a', fontFamily: 'font-sans', headerStyle: 'minimal-line', skillsLayout: 'inline-pipe' },
  ].map((t) => ({
    ...t,
    category: 'photo-modern',
    categoryLabel: 'Photo Modern',
    description: `Modern photo-ready ${t.layout.replace(/-/g, ' ')} layout with clean optional portrait framing and full ATS readability.`,
    dividerStyle: 'solid-accent',
    density: 'balanced',
    bulletStyle: 'disc',
    supportsPhoto: true,
  })),
  // ==========================================
  // 9. MODERN 2025-2026 DESIGN ARCHETYPES (120 TEMPLATES — TOTAL 230)
  // ==========================================
  ...[
    // 20 Swiss Editorial, Split-Band, Card-Stack, Ribbon for Executive & Corporate
    ...Array.from({ length: 20 }, (_, i) => {
      const layouts = ['swiss-editorial', 'split-band-header', 'card-stack-modern', 'ribbon-executive', 'banner-two-column'];
      const accents = ['#1e3a8a', '#0f172a', '#0369a1', '#047857', '#7c2d12', '#334155', '#4338ca', '#b45309', '#0f766e', '#be123c'];
      const fonts = ['font-sans', 'font-serif', 'font-sans', 'font-sans', 'font-serif'];
      const names = [
        'Zurich Swiss Executive', 'Apex Split-Band Director', 'Notion Card VP', 'Ribbon Crest Leader', 'Manhattan Banner Pro',
        'Geneva Editorial Suite', 'Horizon Split Strategy', 'Linear Card Principal', 'Crimson Ribbon Chief', 'Sterling Banner Lead',
        'Chancellor Grid Managing', 'Cobalt Split Operations', 'Slate Card Generalist', 'Emerald Ribbon Partner', 'Indigo Banner VP',
        'Nordic Swiss Director', 'Teal Split Governance', 'Amber Card Executive', 'Navy Ribbon Counsel', 'Charcoal Banner Suite'
      ];
      return {
        id: `exec-modern-${i + 1}`,
        name: names[i],
        category: 'executive',
        categoryLabel: 'Executive & Corporate',
        badge: i % 2 === 0 ? 'Modern Grid' : 'Executive Pro',
        layout: layouts[i % layouts.length],
        accentColor: accents[i % accents.length],
        fontFamily: fonts[i % fonts.length],
        tier: i % 3 === 0 ? 'premium' : 'featured'
      };
    }),
    // 20 Tech & Engineering Modern (Bento, Timeline, Card Stack, Swiss Mono, Split Band)
    ...Array.from({ length: 20 }, (_, i) => {
      const layouts = ['bento-tech', 'card-stack-modern', 'swiss-editorial', 'two-column-bento', 'timeline-split'];
      const accents = ['#0284c7', '#2563eb', '#0f172a', '#0d9488', '#7c3aed', '#059669', '#4f46e5', '#0891b2', '#dc2626', '#334155'];
      const fonts = ['font-mono', 'font-sans', 'font-mono', 'font-sans', 'font-sans'];
      const names = [
        'Linear Bento Dev', 'Vercel Card Engineer', 'Swiss Mono Staff', 'Cyber Two-Col Bento', 'Git Timeline Architect',
        'Docker Grid Principal', 'Rust Stack Card', 'Kube Swiss SRE', 'Cloud Bento Lead', 'AI Ops Timeline',
        'NextJS Bento Maker', 'Go Card Backend', 'PyData Swiss Grid', 'Platform Two-Col Bento', 'DevOps Arc Timeline',
        'Systems Bento Pro', 'GraphQL Card Stack', 'Compiler Swiss Mono', 'Fullstack Bento UI', 'SRE Arc Timeline'
      ];
      return {
        id: `tech-modern-${i + 1}`,
        name: names[i],
        category: 'tech',
        categoryLabel: 'Tech & Engineering',
        badge: i % 2 === 0 ? 'Bento / Card' : 'Tech Modern',
        layout: layouts[i % layouts.length],
        accentColor: accents[i % accents.length],
        fontFamily: fonts[i % fonts.length],
        tier: i % 3 === 0 ? 'premium' : 'featured'
      };
    }),
    // 20 Two-Column Modern (Bento, Timeline, Header-Span, Dark-Right, Banner-Two-Col)
    ...Array.from({ length: 20 }, (_, i) => {
      const layouts = ['two-column-bento', 'two-column-timeline', 'two-column-header-span', 'two-column-right-dark', 'split-band-header'];
      const accents = ['#2563eb', '#0f766e', '#6d28d9', '#be123c', '#0369a1', '#15803d', '#b45309', '#334155', '#4f46e5', '#0891b2'];
      const names = [
        'Metro Bento Two-Col', 'Arc Timeline Two-Col', 'Span Header Pro', 'Obsidian Right Split', 'Sapphire Split-Band',
        'Mint Bento Two-Col', 'Violet Timeline Split', 'Crimson Header Span', 'Slate Right Dark', 'Teal Split-Band',
        'Cobalt Bento Split', 'Emerald Timeline Col', 'Indigo Header Span', 'Navy Right Dark', 'Amber Split-Band',
        'Rose Bento Two-Col', 'Cyan Timeline Split', 'Forest Header Span', 'Plum Right Dark', 'Azure Split-Band'
      ];
      return {
        id: `twocol-modern-${i + 1}`,
        name: names[i],
        category: 'two-column',
        categoryLabel: 'Two-Column Modern',
        badge: 'Two-Col 2026',
        layout: layouts[i % layouts.length],
        accentColor: accents[i % accents.length],
        fontFamily: 'font-sans',
        tier: i % 2 === 0 ? 'featured' : 'premium'
      };
    }),
    // 20 Photo Modern Additions (Swiss, Split-Band, Card Stack, Ribbon with Photo Left/Right)
    ...Array.from({ length: 20 }, (_, i) => {
      const layouts = ['split-band-header', 'card-stack-modern', 'swiss-editorial', 'ribbon-executive', 'two-column-bento'];
      const accents = ['#1d4ed8', '#0f766e', '#7c3aed', '#be185d', '#0369a1', '#047857', '#b45309', '#334155', '#4338ca', '#dc2626'];
      const names = [
        'Photo Split-Band Azure', 'Photo Card-Stack Pro', 'Photo Swiss Editorial', 'Photo Ribbon Exec', 'Photo Bento Studio',
        'Photo Split-Band Teal', 'Photo Card-Stack Violet', 'Photo Swiss Noir', 'Photo Ribbon Crimson', 'Photo Bento Ocean',
        'Photo Split-Band Emerald', 'Photo Card-Stack Amber', 'Photo Swiss Slate', 'Photo Ribbon Indigo', 'Photo Bento Rose',
        'Photo Split-Band Navy', 'Photo Card-Stack Mint', 'Photo Swiss Plum', 'Photo Ribbon Cobalt', 'Photo Bento Graphite'
      ];
      return {
        id: `photo-modern-v2-${i + 1}`,
        name: names[i],
        category: 'photo-modern',
        categoryLabel: 'Photo Modern',
        badge: 'Photo 2026',
        layout: layouts[i % layouts.length],
        photoPosition: i % 2 === 0 ? 'header-left' : 'header-right',
        defaultPhotoShape: i % 2 === 0 ? 'circle' : 'rounded',
        supportsPhoto: true,
        accentColor: accents[i % accents.length],
        fontFamily: i % 4 === 0 ? 'font-serif' : 'font-sans',
        tier: i % 2 === 0 ? 'featured' : 'premium'
      };
    }),
    // 10 Ivy League & Academic Modern
    ...Array.from({ length: 10 }, (_, i) => {
      const layouts = ['swiss-editorial', 'ribbon-executive', 'classic-ivy', 'timeline-split', 'single-column'];
      const accents = ['#1e293b', '#1e3a8a', '#7c2d12', '#0f766e', '#4338ca'];
      const names = [
        'Fellowship Swiss Serif', 'Scholar Ribbon Classic', 'Academic Serif Arch', 'Faculty Timeline Pro', 'Editorial Thesis CV',
        'Postdoc Research Grid', 'Dean’s Ribbon Faculty', 'STEM Thesis Classic', 'Research Horizon Arc', 'Honors Academic Pro'
      ];
      return {
        id: `ivy-modern-${i + 1}`,
        name: names[i],
        category: 'ivy',
        categoryLabel: 'Academic & Classical',
        badge: 'Academic 2026',
        layout: layouts[i % layouts.length],
        accentColor: accents[i % accents.length],
        fontFamily: 'font-serif',
        tier: 'standard'
      };
    }),
    // 10 Compact 1-Page Modern
    ...Array.from({ length: 10 }, (_, i) => {
      const layouts = ['compact-page', 'fresher-grid', 'ribbon-executive', 'card-stack-modern', 'swiss-editorial'];
      const accents = ['#2563eb', '#0f172a', '#059669', '#4f46e5', '#0284c7'];
      const names = [
        'Ultra-Dense 1-Page Pro', 'Campus Spark Grid', 'Crisp Ribbon 1-Page', 'Mini Card Stack', 'Swiss Compact 1-Page',
        'Rapid ATS 1-Page', 'Grad Grid Compact', 'Sharp Ribbon Brief', 'Clean Card 1-Page', 'Swiss Brief ATS'
      ];
      return {
        id: `compact-modern-${i + 1}`,
        name: names[i],
        category: 'compact',
        categoryLabel: 'Compact 1-Page',
        badge: '1-Page Fit',
        layout: layouts[i % layouts.length],
        accentColor: accents[i % accents.length],
        fontFamily: 'font-sans',
        tier: 'standard'
      };
    }),
    // 10 Finance & Consulting Modern
    ...Array.from({ length: 10 }, (_, i) => {
      const layouts = ['swiss-editorial', 'ribbon-executive', 'split-band-header', 'two-column-slate', 'classic-ivy'];
      const accents = ['#1e3a8a', '#334155', '#0f766e', '#92400e', '#1e293b'];
      const names = [
        'Strategy Swiss Grid', 'IB Ribbon Analyst', 'Advisory Split-Band', 'Capital Slate Col', 'Audit Classic Serif',
        'Growth Strategy Swiss', 'M&A Ribbon VP', 'Deal Split Advisory', 'Tax Consulting Slate', 'CA & Audit Classic'
      ];
      return {
        id: `finance-modern-${i + 1}`,
        name: names[i],
        category: 'finance',
        categoryLabel: 'Finance & Consulting',
        badge: 'Consulting Pro',
        layout: layouts[i % layouts.length],
        accentColor: accents[i % accents.length],
        fontFamily: i % 2 === 0 ? 'font-serif' : 'font-sans',
        tier: i % 2 === 0 ? 'premium' : 'featured'
      };
    }),
    // 10 Creative & Minimal Modern
    ...Array.from({ length: 10 }, (_, i) => {
      const layouts = ['card-stack-modern', 'split-band-header', 'swiss-editorial', 'bento-tech', 'ribbon-executive'];
      const accents = ['#e11d48', '#7c3aed', '#0ea5e9', '#d97706', '#059669'];
      const names = [
        'UI Card Studio', 'Design Split-Band', 'Bauhaus Swiss Minimal', 'Product Bento Craft', 'Atelier Ribbon Rose',
        'Portfolio Card Minimal', 'Coral Split Brand', 'Monochrome Swiss Art', 'UX Bento Showcase', 'Studio Ribbon Mint'
      ];
      return {
        id: `creative-modern-${i + 1}`,
        name: names[i],
        category: 'creative',
        categoryLabel: 'Creative & Minimal',
        badge: 'Modern Craft',
        layout: layouts[i % layouts.length],
        accentColor: accents[i % accents.length],
        fontFamily: 'font-sans',
        tier: 'featured'
      };
    }),
  ].map((t) => ({
    ...t,
    description: `Distinct ${t.layout.replace(/-/g, ' ')} 2026 design crafted for ${t.categoryLabel} with strict ATS hierarchy.`,
    headerStyle: 'accent-bar',
    dividerStyle: 'solid-accent',
    density: 'balanced',
    bulletStyle: 'disc',
    skillsLayout: 'pills',
  })),
];

// Helper to find a template by ID
export function getTemplateById(id) {
  if (!id) return TEMPLATES[0];
  const found = TEMPLATES.find(t => t.id === id);
  return found || TEMPLATES[0];
}

const PRO_LAYOUTS = new Set([
  'banner-two-column', 'two-column-dark', 'two-column-right-dark',
  'two-column-bento', 'two-column-timeline', 'two-column-header-span',
  'bento-tech', 'timeline-split', 'header-banner', 'photo-split'
]);

// Classify every template into 'standard' (Quick Pass) or 'pro' (Pro Pass)
export function getTemplateTier(tpl) {
  if (!tpl) return 'standard';
  if (tpl.tier === 'pro' || tpl.tier === 'featured') return 'pro';
  if (tpl.tier === 'standard') return 'standard';
  if (tpl.category === 'photo-modern' || tpl.category === 'two-column' || tpl.category === 'creative') return 'pro';
  if (PRO_LAYOUTS.has(tpl.layout)) return 'pro';
  return 'standard';
}

/**
 * RESUMEAI PRO — PREVIEW-MIRRORED WORD (.DOCX) EXPORTER
 *
 * Mirrors the live canvas layout in MS Word:
 * - Two-Column Layouts (Left, Dark-Left, Right-Split, Dark-Right, Banner+2Col, Header-Span, Bento, Timeline)
 *   rendered as real borderless 2-column Word Tables with exact sidebar/main shading
 * - Single-Column & Centered Layouts with matching accent borders & typography
 * - Preserves selected Accent Color, Name Color, Text Color, Sidebar/Main Colors & Font Family
 * - Preserves clickable ExternalHyperlink URLs for Email, LinkedIn, GitHub, Portfolio & Projects
 */

import { sanitizeCandidateFilename } from './pdfExporter.js';
import { getTemplateById } from '../data/templateCatalog.js';
import { isDarkHex } from './resumeStyles.js';

function cleanHex(color, fallback = '0F172A') {
  if (!color || typeof color !== 'string') return fallback;
  const c = color.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{6}$/.test(c)) return c.toUpperCase();
  if (/^[0-9a-fA-F]{3}$/.test(c)) {
    return c.split('').map(ch => ch + ch).join('').toUpperCase();
  }
  return fallback;
}

function resolveDocxFontName(fontId = 'font-sans') {
  const f = String(fontId).toLowerCase();
  if (f.includes('mono')) return 'Consolas';
  if (f.includes('serif') || f.includes('georgia') || f.includes('merriweather') || f.includes('lora') || f.includes('garamond') || f.includes('baskerville') || f.includes('playfair')) {
    return 'Georgia';
  }
  if (f === 'font-sans' || !f) return 'Calibri';
  return fontId;
}

export async function exportResumeToDocx(resume) {
  if (!resume) throw new Error('No resume data provided for DOCX export.');

  const filename = sanitizeCandidateFilename(resume.header?.name, 'docx');

  try {
    const {
      Document,
      Packer,
      Paragraph,
      TextRun,
      ExternalHyperlink,
      Table,
      TableRow,
      TableCell,
      WidthType,
      BorderStyle,
      AlignmentType,
      ShadingType
    } = await import('docx');

    const header = resume.header || {};
    const contact = resume.contact || {};
    const skills = Array.isArray(resume.skills) ? resume.skills : [];
    const experiences = Array.isArray(resume.experiences) ? resume.experiences : [];
    const education = Array.isArray(resume.education) ? resume.education : [];
    const projects = Array.isArray(resume.projects) ? resume.projects : [];
    const certifications = Array.isArray(resume.certifications) ? resume.certifications : [];
    const languages = Array.isArray(resume.languages) ? resume.languages : [];

    const styleProfile = resume.styleProfile || {};
    const templateId = styleProfile.templateId || resume.templateId || 'modern-executive';
    const tplConfig = getTemplateById(templateId);
    const layout = styleProfile.layoutType || tplConfig.layout || 'single-column';

    const accentHex = cleanHex(styleProfile.accentColor || tplConfig.accentColor, '2563EB');
    const nameHex = cleanHex(styleProfile.nameColor, '0F172A');
    const bodyHex = cleanHex(styleProfile.textColor, '334155');
    const headingHex = cleanHex(styleProfile.textColor, '0F172A');
    const fontName = resolveDocxFontName(styleProfile.fontFamily || tplConfig.fontFamily);

    const isTwoCol = [
      'two-column-left',
      'two-column-sidebar',
      'two-column-dark',
      'two-column-right',
      'two-column-right-dark',
      'banner-two-column',
      'two-column-bento',
      'two-column-header-span',
      'two-column-timeline'
    ].includes(layout);

    const isRightSidebar = layout === 'two-column-right' || layout === 'two-column-right-dark';
    const isBannerTop = layout === 'banner-two-column';
    const isHeaderSpan = layout === 'two-column-header-span';
    const isDarkSidebar = styleProfile.sidebarBg
      ? isDarkHex(styleProfile.sidebarBg)
      : (layout === 'two-column-dark' || layout === 'two-column-right-dark');

    const sidebarBgHex = styleProfile.sidebarBg
      ? cleanHex(styleProfile.sidebarBg, 'F8FAFC')
      : isDarkSidebar
      ? '0F172A'
      : 'F4F7FB';
    const mainBgHex = styleProfile.mainBg ? cleanHex(styleProfile.mainBg, 'FFFFFF') : 'FFFFFF';

    const makeLinkRun = (label, url, colorHex = accentHex, size = 18) => {
      if (!url || !/^(https?:|mailto:)/i.test(url)) {
        return new TextRun({ text: label, size, color: colorHex, font: fontName });
      }
      return new ExternalHyperlink({
        link: url,
        children: [new TextRun({ text: label, size, color: colorHex, underline: {}, font: fontName })]
      });
    };

    const noBorder = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' };
    const noBorders = { top: noBorder, bottom: noBorder, left: noBorder, right: noBorder, insideHorizontal: noBorder, insideVertical: noBorder };

    const makeSectionTitle = (title, colorHex = accentHex, borderHex = accentHex) =>
      new Paragraph({
        children: [new TextRun({ text: title.toUpperCase(), bold: true, size: 20, color: colorHex, font: fontName })],
        border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: borderHex } },
        spacing: { before: 160, after: 80 }
      });

    const buildMainParagraphs = (includeHeader = true) => {
      const paras = [];
      const mainTextColor = isDarkHex('#' + mainBgHex) ? 'F1F5F9' : bodyHex;
      const mainHeadingColor = isDarkHex('#' + mainBgHex) ? 'FFFFFF' : nameHex;

      if (includeHeader) {
        paras.push(
          new Paragraph({
            children: [new TextRun({ text: (header.name || 'Candidate Name').toUpperCase(), bold: true, size: 36, color: mainHeadingColor, font: fontName })],
            spacing: { after: 40 }
          })
        );
        if (header.title) {
          paras.push(
            new Paragraph({
              children: [new TextRun({ text: header.title, bold: true, size: 22, color: accentHex, font: fontName })],
              border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: 'E2E8F0' } },
              spacing: { after: 120 }
            })
          );
        }
      }

      if (header.summary) {
        paras.push(makeSectionTitle('Executive Profile', mainHeadingColor, 'CBD5E1'));
        paras.push(
          new Paragraph({
            children: [new TextRun({ text: header.summary, size: 19, color: mainTextColor, font: fontName })],
            spacing: { after: 120 }
          })
        );
      }

      if (experiences.length > 0) {
        paras.push(makeSectionTitle('Professional Experience', mainHeadingColor, 'CBD5E1'));
        experiences.forEach(exp => {
          paras.push(
            new Paragraph({
              children: [
                new TextRun({ text: exp.role || 'Role', bold: true, size: 20, color: mainHeadingColor, font: fontName }),
                exp.company ? new TextRun({ text: ` — ${exp.company}`, bold: true, size: 19, color: '475569', font: fontName }) : new TextRun(''),
                exp.location ? new TextRun({ text: ` (${exp.location})`, size: 18, color: '64748B', font: fontName }) : new TextRun(''),
                exp.period ? new TextRun({ text: `   [${exp.period}]`, size: 17, color: '64748B', font: fontName }) : new TextRun('')
              ],
              spacing: { before: 100, after: 40 }
            })
          );
          if (Array.isArray(exp.bullets)) {
            exp.bullets.forEach(b => {
              paras.push(
                new Paragraph({
                  children: [new TextRun({ text: b, size: 19, color: mainTextColor, font: fontName })],
                  bullet: { level: 0 },
                  spacing: { before: 20, after: 20 }
                })
              );
            });
          }
        });
      }

      if (projects.length > 0) {
        paras.push(makeSectionTitle('Key Projects', mainHeadingColor, 'CBD5E1'));
        projects.forEach(p => {
          const pLink = p.link || p.url;
          const label = pLink && pLink.includes('play.google.com') ? ' [Play Store]' : pLink && pLink.includes('vercel.app') ? ' [Live Demo]' : pLink ? ' [Link]' : '';
          paras.push(
            new Paragraph({
              children: [
                new TextRun({ text: p.title || 'Project', bold: true, size: 20, color: mainHeadingColor, font: fontName }),
                pLink ? makeLinkRun(label, pLink, accentHex, 17) : new TextRun('')
              ],
              spacing: { before: 90, after: 20 }
            })
          );
          if (p.tech) {
            paras.push(
              new Paragraph({
                children: [new TextRun({ text: String(p.tech), size: 17, color: accentHex, font: fontName })],
                spacing: { after: 30 }
              })
            );
          }
          if (Array.isArray(p.bullets) && p.bullets.length > 0) {
            p.bullets.forEach(b => {
              paras.push(
                new Paragraph({
                  children: [new TextRun({ text: b, size: 18, color: mainTextColor, font: fontName })],
                  bullet: { level: 0 },
                  spacing: { before: 15, after: 15 }
                })
              );
            });
          } else if (p.description) {
            paras.push(
              new Paragraph({
                children: [new TextRun({ text: p.description, size: 18, color: mainTextColor, font: fontName })],
                spacing: { after: 40 }
              })
            );
          }
        });
      }

      return paras;
    };

    const buildSidebarParagraphs = (includeContact = true) => {
      const paras = [];
      const sideText = isDarkSidebar ? 'E2E8F0' : bodyHex;
      const sideHeading = isDarkSidebar ? '93C5FD' : accentHex;
      const sideTitle = isDarkSidebar ? 'FFFFFF' : headingHex;
      const sideSub = isDarkSidebar ? 'CBD5E1' : '475569';

      if (includeContact) {
        paras.push(makeSectionTitle('Contact', sideHeading, sideHeading));
        if (contact.email) {
          paras.push(new Paragraph({ children: [makeLinkRun(contact.email, `mailto:${contact.email}`, sideText, 18)], spacing: { after: 30 } }));
        }
        if (contact.phone) {
          paras.push(new Paragraph({ children: [new TextRun({ text: contact.phone, size: 18, color: sideText, font: fontName })], spacing: { after: 30 } }));
        }
        if (contact.location) {
          paras.push(new Paragraph({ children: [new TextRun({ text: contact.location, size: 18, color: sideText, font: fontName })], spacing: { after: 30 } }));
        }
        if (contact.linkedin) {
          const cleanLi = contact.linkedin.replace(/^https?:\/\/(www\.|[a-z]{2}\.)?linkedin\.com\/in\//i, 'in/').replace(/\/+$/, '');
          paras.push(new Paragraph({ children: [makeLinkRun(cleanLi, contact.linkedin, sideText, 18)], spacing: { after: 30 } }));
        }
        if (contact.github) {
          const ghHandle = contact.github.replace(/^https?:\/\/(www\.)?github\.com\/?/i, '').replace(/\/+$/, '');
          if (ghHandle) {
            paras.push(new Paragraph({ children: [makeLinkRun(`github.com/${ghHandle}`, contact.github, sideText, 18)], spacing: { after: 30 } }));
          }
        }
        if (contact.portfolio) {
          paras.push(new Paragraph({ children: [makeLinkRun(contact.portfolio.replace(/^https?:\/\//i, ''), contact.portfolio, sideText, 18)], spacing: { after: 40 } }));
        }
      }

      if (skills.length > 0) {
        paras.push(makeSectionTitle('Core Competencies', sideHeading, sideHeading));
        skills.forEach(s => {
          paras.push(
            new Paragraph({
              children: [
                new TextRun({ text: '• ', bold: true, size: 18, color: sideHeading, font: fontName }),
                new TextRun({ text: s, size: 18, color: sideText, font: fontName })
              ],
              spacing: { before: 20, after: 20 }
            })
          );
        });
      }

      if (education.length > 0) {
        paras.push(makeSectionTitle('Education', sideHeading, sideHeading));
        education.forEach(edu => {
          paras.push(
            new Paragraph({
              children: [new TextRun({ text: edu.degree || '', bold: true, size: 19, color: sideTitle, font: fontName })],
              spacing: { before: 60, after: 20 }
            })
          );
          if (edu.institution) {
            paras.push(new Paragraph({ children: [new TextRun({ text: edu.institution, size: 18, color: sideSub, font: fontName })], spacing: { after: 15 } }));
          }
          if (edu.year || edu.grade) {
            paras.push(new Paragraph({ children: [new TextRun({ text: [edu.year, edu.grade].filter(Boolean).join(' • '), size: 17, color: sideSub, font: fontName })], spacing: { after: 40 } }));
          }
        });
      }

      if (certifications.length > 0) {
        paras.push(makeSectionTitle('Certifications', sideHeading, sideHeading));
        certifications.forEach(c => {
          const txt = typeof c === 'string' ? c : c.name || '';
          if (txt) {
            paras.push(
              new Paragraph({
                children: [new TextRun({ text: `• ${txt}`, size: 18, color: sideText, font: fontName })],
                spacing: { before: 15, after: 15 }
              })
            );
          }
        });
      }

      if (languages.length > 0) {
        paras.push(makeSectionTitle('Languages', sideHeading, sideHeading));
        paras.push(
          new Paragraph({
            children: [new TextRun({ text: languages.map(l => `${l.name}${l.level ? ` (${l.level})` : ''}`).join(' • '), size: 18, color: sideText, font: fontName })],
            spacing: { after: 40 }
          })
        );
      }

      return paras;
    };

    let sections;

    if (isTwoCol) {
      const docChildren = [];

      // Full-Width Top Banner / Header Span if applicable
      if (isBannerTop || isHeaderSpan) {
        const bannerBg = isBannerTop ? accentHex : 'FFFFFF';
        const bannerText = isBannerTop ? 'FFFFFF' : nameHex;
        const bannerSub = isBannerTop ? 'E2E8F0' : accentHex;
        docChildren.push(
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            borders: noBorders,
            rows: [
              new TableRow({
                children: [
                  new TableCell({
                    shading: { type: ShadingType.CLEAR, fill: bannerBg },
                    margins: { top: 280, bottom: 240, left: 360, right: 360 },
                    children: [
                      new Paragraph({
                        children: [new TextRun({ text: (header.name || 'Candidate Name').toUpperCase(), bold: true, size: 36, color: bannerText, font: fontName })],
                        spacing: { after: 40 }
                      }),
                      header.title
                        ? new Paragraph({
                            children: [new TextRun({ text: header.title, bold: true, size: 22, color: bannerSub, font: fontName })],
                            spacing: { after: 60 }
                          })
                        : new Paragraph(''),
                      new Paragraph({
                        children: [
                          new TextRun({
                            text: [contact.email, contact.phone, contact.location, contact.linkedin, contact.github]
                              .filter(Boolean)
                              .join('  •  '),
                            size: 17,
                            color: bannerSub,
                            font: fontName
                          })
                        ]
                      })
                    ]
                  })
                ]
              })
            ]
          })
        );
      }

      const sideCell = new TableCell({
        width: { size: 33, type: WidthType.PERCENTAGE },
        shading: { type: ShadingType.CLEAR, fill: sidebarBgHex },
        margins: { top: 320, bottom: 320, left: 260, right: 260 },
        children: buildSidebarParagraphs(!(isBannerTop || isHeaderSpan))
      });

      const mainCell = new TableCell({
        width: { size: 67, type: WidthType.PERCENTAGE },
        shading: { type: ShadingType.CLEAR, fill: mainBgHex },
        margins: { top: 320, bottom: 320, left: 320, right: 320 },
        children: buildMainParagraphs(!(isBannerTop || isHeaderSpan))
      });

      docChildren.push(
        new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          borders: noBorders,
          rows: [
            new TableRow({
              children: isRightSidebar ? [mainCell, sideCell] : [sideCell, mainCell]
            })
          ]
        })
      );

      sections = [
        {
          properties: {
            page: { margin: { top: 0, bottom: 0, left: 0, right: 0 } }
          },
          children: docChildren
        }
      ];
    } else {
      // Single-Column Layout
      const isCentered = layout === 'centered-formal' || tplConfig.headerStyle === 'centered-formal';
      const align = isCentered ? AlignmentType.CENTER : AlignmentType.LEFT;
      const singleChildren = [
        new Paragraph({
          alignment: align,
          children: [new TextRun({ text: (header.name || 'Candidate Name').toUpperCase(), bold: true, size: 36, color: nameHex, font: fontName })],
          spacing: { after: 40 }
        }),
        ...(header.title
          ? [
              new Paragraph({
                alignment: align,
                children: [new TextRun({ text: header.title, bold: true, size: 22, color: accentHex, font: fontName })],
                spacing: { after: 60 }
              })
            ]
          : []),
        new Paragraph({
          alignment: align,
          border: { bottom: { style: BorderStyle.SINGLE, size: 8, color: accentHex } },
          children: [
            new TextRun({
              text: [contact.email, contact.phone, contact.location, contact.linkedin, contact.github]
                .filter(Boolean)
                .join('  •  '),
              size: 18,
              color: '475569',
              font: fontName
            })
          ],
          spacing: { after: 140 }
        }),
        ...buildMainParagraphs(false),
        ...(skills.length > 0
          ? [
              makeSectionTitle('Core Skills & Expertise', accentHex, accentHex),
              new Paragraph({
                children: [new TextRun({ text: skills.join('  •  '), size: 19, color: bodyHex, font: fontName })],
                spacing: { after: 120 }
              })
            ]
          : []),
        ...(education.length > 0
          ? [
              makeSectionTitle('Education', accentHex, accentHex),
              ...education.map(
                edu =>
                  new Paragraph({
                    children: [
                      new TextRun({ text: [edu.degree, edu.institution].filter(Boolean).join(' — '), bold: true, size: 19, color: headingHex, font: fontName }),
                      edu.year || edu.grade ? new TextRun({ text: ` (${[edu.year, edu.grade].filter(Boolean).join(' | ')})`, size: 18, color: '64748B', font: fontName }) : new TextRun('')
                    ],
                    spacing: { before: 40, after: 40 }
                  })
              )
            ]
          : []),
        ...(certifications.length > 0
          ? [
              makeSectionTitle('Certifications', accentHex, accentHex),
              new Paragraph({
                children: [new TextRun({ text: certifications.map(c => (typeof c === 'string' ? c : c.name || '')).filter(Boolean).join('  •  '), size: 18, color: bodyHex, font: fontName })],
                spacing: { after: 80 }
              })
            ]
          : [])
      ];

      sections = [
        {
          properties: {
            page: { margin: { top: 680, bottom: 680, left: 720, right: 720 } }
          },
          children: singleChildren
        }
      ];
    }

    const doc = new Document({ sections });
    const blob = await Packer.toBlob(doc);
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);

    return { success: true, filename };
  } catch (err) {
    console.error('DOCX Export error:', err);
    throw new Error(err.message || 'Failed to generate DOCX document.');
  }
}

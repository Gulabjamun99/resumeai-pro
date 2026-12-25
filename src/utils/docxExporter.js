/**
 * RESUMEAI PRO — PREVIEW-MIRRORED WORD (.DOCX) EXPORTER
 *
 * Mirrors the live canvas layout in MS Word (A4 DXA 11906 x 16838):
 * - TableLayoutType.FIXED locks 32% / 68% column widths so Word never compresses or squishes columns
 * - Honors live fontScale and lineHeight adjustments from Download Preview
 * - Right-aligned TabStops + shaded pills on Experience dates matching the preview
 * - 2-Column Shaded Project Cards Table with spacing between rows
 * - Preserves Accent Color, Name Color, Text Color, Sidebar/Main/Card Colors, Font Family & Clickable Hyperlinks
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
      TableLayoutType,
      WidthType,
      BorderStyle,
      AlignmentType,
      ShadingType,
      TabStopType,
      ImageRun
    } = await import('docx');

    const header = resume.header || {};
    const contact = resume.contact || {};
    const skills = Array.isArray(resume.skills) ? resume.skills : [];
    const experiences = Array.isArray(resume.experiences) ? resume.experiences : [];
    const education = Array.isArray(resume.education) ? resume.education : [];
    const projects = Array.isArray(resume.projects) ? resume.projects : [];
    const certifications = Array.isArray(resume.certifications) ? resume.certifications : [];
    const languages = Array.isArray(resume.languages) ? resume.languages : [];
    const customSections = Array.isArray(resume.customSections) ? resume.customSections : [];

    const styleProfile = resume.styleProfile || {};
    const templateId = styleProfile.templateId || resume.templateId || 'modern-executive';
    const tplConfig = getTemplateById(templateId);
    const layout = styleProfile.layoutType || tplConfig.layout || 'single-column';

    const fontScale = Number(styleProfile.fontScale) > 0 ? Number(styleProfile.fontScale) : 1.0;
    const lineHeightRatio = Number(styleProfile.lineHeight) > 0 ? Number(styleProfile.lineHeight) : 1.25;

    const makeDocxPhotoParagraph = (alignment = AlignmentType.CENTER) => {
      if (!header.photo || header.showPhoto === false) return null;
      try {
        const match = String(header.photo).match(/^data:image\/(png|jpe?g|webp);base64,(.+)$/i);
        if (!match) return null;
        const binStr = atob(match[2]);
        const bytes = new Uint8Array(binStr.length);
        for (let i = 0; i < binStr.length; i++) bytes[i] = binStr.charCodeAt(i);
        return new Paragraph({
          alignment,
          spacing: { after: 120 },
          children: [
            new ImageRun({
              data: bytes,
              transformation: { width: 76, height: 76 }
            })
          ]
        });
      } catch {
        return null;
      }
    };
    const lineTwips = Math.round(240 * Math.max(1.1, Math.min(1.45, lineHeightRatio)));
    const sz = (halfPt) => Math.max(14, Math.round(halfPt * fontScale));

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
    const isBentoTech = layout === 'bento-tech';
    const isFresherGrid = layout === 'fresher-grid';
    const isDarkSidebar = styleProfile.sidebarBg
      ? isDarkHex(styleProfile.sidebarBg)
      : (layout === 'two-column-dark' || layout === 'two-column-right-dark');

    const sidebarBgHex = styleProfile.sidebarBg
      ? cleanHex(styleProfile.sidebarBg, 'F8FAFC')
      : isDarkSidebar
      ? '0F172A'
      : 'F4F7FB';
    const mainBgHex = styleProfile.mainBg ? cleanHex(styleProfile.mainBg, 'FFFFFF') : 'FFFFFF';
    const cardBgHex = styleProfile.cardBg ? cleanHex(styleProfile.cardBg, 'F8FAFC') : 'F8FAFC';

    // Exact A4 Page Dimensions in DXA (210mm x 297mm)
    const A4_WIDTH_DXA = 11906;
    const A4_HEIGHT_DXA = 16838;
    const SIDE_COL_DXA = 3810; // ~32%
    const MAIN_COL_DXA = 8096; // ~68%

    const makeLinkRun = (label, url, colorHex = accentHex, size = sz(18)) => {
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
    const cardBorder = { style: BorderStyle.SINGLE, size: 6, color: 'CBD5E1' };
    const cardBorders = { top: cardBorder, bottom: cardBorder, left: cardBorder, right: cardBorder, insideHorizontal: noBorder, insideVertical: noBorder };

    const makeSectionTitle = (title, colorHex = accentHex, borderHex = accentHex) =>
      new Paragraph({
        children: [new TextRun({ text: title.toUpperCase(), bold: true, size: sz(20), color: colorHex, font: fontName })],
        border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: borderHex } },
        spacing: { before: 180, after: 80, line: lineTwips }
      });

    // Build 2-Column Shaded Project Cards Table matching Preview
    const buildProjectsGridTable = (projList, containerWidthDxa) => {
      const gapDxa = 140;
      const colW = Math.floor((containerWidthDxa - gapDxa) / 2);
      const cardDark = isDarkHex('#' + cardBgHex);
      const pTitleColor = cardDark ? 'FFFFFF' : nameHex;
      const pTextColor = cardDark ? 'E2E8F0' : bodyHex;
      const rows = [];

      for (let i = 0; i < projList.length; i += 2) {
        const pair = [projList[i], projList[i + 1] || null];
        const cells = [];

        pair.forEach((p, idx) => {
          if (idx === 1) {
            cells.push(
              new TableCell({
                width: { size: gapDxa, type: WidthType.DXA },
                borders: noBorders,
                children: [new Paragraph('')]
              })
            );
          }

          if (!p) {
            cells.push(
              new TableCell({
                width: { size: colW, type: WidthType.DXA },
                borders: noBorders,
                children: [new Paragraph('')]
              })
            );
            return;
          }

          const pLink = p.link || p.url;
          const label = pLink && pLink.includes('play.google.com')
            ? 'Play Store ↗'
            : pLink && pLink.includes('vercel.app')
            ? 'Live Demo ↗'
            : pLink
            ? 'Link ↗'
            : '';

          const cellChildren = [
            new Paragraph({
              tabStops: [{ type: TabStopType.RIGHT, position: colW - 280 }],
              children: [
                new TextRun({ text: p.title || 'Project', bold: true, size: sz(19), color: pTitleColor, font: fontName }),
                ...(pLink ? [new TextRun({ text: '\t', font: fontName }), makeLinkRun(label, pLink, accentHex, sz(16))] : [])
              ],
              spacing: { after: 30, line: lineTwips }
            })
          ];

          if (p.tech) {
            cellChildren.push(
              new Paragraph({
                children: [new TextRun({ text: String(p.tech), size: sz(16), color: accentHex, font: fontName })],
                spacing: { after: 40, line: lineTwips }
              })
            );
          }

          if (Array.isArray(p.bullets) && p.bullets.length > 0) {
            p.bullets.forEach(b => {
              cellChildren.push(
                new Paragraph({
                  children: [
                    new TextRun({ text: '• ', size: sz(17), color: '94A3B8', font: fontName }),
                    new TextRun({ text: b, size: sz(17), color: pTextColor, font: fontName })
                  ],
                  spacing: { before: 20, after: 20, line: lineTwips }
                })
              );
            });
          } else if (p.description) {
            cellChildren.push(
              new Paragraph({
                children: [new TextRun({ text: p.description, size: sz(17), color: pTextColor, font: fontName })],
                spacing: { after: 30, line: lineTwips }
              })
            );
          }

          cells.push(
            new TableCell({
              width: { size: colW, type: WidthType.DXA },
              shading: { type: ShadingType.CLEAR, fill: cardBgHex },
              borders: cardBorders,
              margins: { top: 140, bottom: 140, left: 160, right: 160 },
              children: cellChildren
            })
          );
        });

        rows.push(new TableRow({ cantSplit: true, children: cells }));
        if (i + 2 < projList.length) {
          rows.push(
            new TableRow({
              children: [
                new TableCell({
                  columnSpan: 3,
                  borders: noBorders,
                  margins: { top: 0, bottom: 0, left: 0, right: 0 },
                  children: [new Paragraph({ spacing: { before: 0, after: 70 } })]
                })
              ]
            })
          );
        }
      }

      return new Table({
        width: { size: containerWidthDxa, type: WidthType.DXA },
        columnWidths: [colW, gapDxa, colW],
        layout: TableLayoutType.FIXED,
        borders: noBorders,
        rows
      });
    };

    const buildMainElements = (includeHeader = true, contentWidthDxa = MAIN_COL_DXA - 680) => {
      const elements = [];
      const mainDark = isDarkHex('#' + mainBgHex);
      const mainTextColor = mainDark ? 'F1F5F9' : bodyHex;
      const mainHeadingColor = mainDark ? 'FFFFFF' : nameHex;

      if (includeHeader) {
        elements.push(
          new Paragraph({
            children: [new TextRun({ text: (header.name || 'Candidate Name').toUpperCase(), bold: true, size: sz(42), color: mainHeadingColor, font: fontName })],
            spacing: { after: 40 }
          })
        );
        if (header.title) {
          elements.push(
            new Paragraph({
              children: [new TextRun({ text: header.title, bold: true, size: sz(22), color: accentHex, font: fontName })],
              border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: 'E2E8F0' } },
              spacing: { after: 140 }
            })
          );
        }
      }

      if (header.summary) {
        elements.push(makeSectionTitle('Executive Profile', mainHeadingColor, 'CBD5E1'));
        elements.push(
          new Paragraph({
            children: [new TextRun({ text: header.summary, size: sz(19), color: mainTextColor, font: fontName })],
            spacing: { after: 130, line: lineTwips }
          })
        );
      }

      if (experiences.length > 0) {
        elements.push(makeSectionTitle('Professional Experience', mainHeadingColor, 'CBD5E1'));
        experiences.forEach(exp => {
          elements.push(
            new Paragraph({
              tabStops: [{ type: TabStopType.RIGHT, position: contentWidthDxa }],
              keepNext: true,
              children: [
                new TextRun({ text: exp.role || 'Role', bold: true, size: sz(20), color: mainHeadingColor, font: fontName }),
                exp.company ? new TextRun({ text: ` — ${exp.company}`, bold: true, size: sz(19), color: '475569', font: fontName }) : new TextRun(''),
                exp.location ? new TextRun({ text: ` (${exp.location})`, size: sz(18), color: '64748B', font: fontName }) : new TextRun(''),
                ...(exp.period
                  ? [
                      new TextRun({ text: '\t', font: fontName }),
                      new TextRun({
                        text: ` ${exp.period} `,
                        size: sz(17),
                        color: '475569',
                        shading: { type: ShadingType.CLEAR, fill: 'F1F5F9' },
                        font: fontName
                      })
                    ]
                  : [])
              ],
              spacing: { before: 120, after: 40, line: lineTwips }
            })
          );
          if (Array.isArray(exp.bullets)) {
            exp.bullets.forEach(b => {
              elements.push(
                new Paragraph({
                  children: [
                    new TextRun({ text: '• ', size: sz(19), color: '94A3B8', font: fontName }),
                    new TextRun({ text: b, size: sz(19), color: mainTextColor, font: fontName })
                  ],
                  spacing: { before: 25, after: 25, line: lineTwips }
                })
              );
            });
          }
        });
      }

      if (projects.length > 0) {
        elements.push(makeSectionTitle('Key Projects', mainHeadingColor, 'CBD5E1'));
        elements.push(buildProjectsGridTable(projects, contentWidthDxa));
      }

      return elements;
    };

    const buildSidebarParagraphs = (includeContact = true) => {
      const paras = [];
      const sideText = isDarkSidebar ? 'E2E8F0' : bodyHex;
      const sideHeading = isDarkSidebar ? '93C5FD' : accentHex;
      const sideTitle = isDarkSidebar ? 'FFFFFF' : headingHex;
      const sideSub = isDarkSidebar ? 'CBD5E1' : '475569';

      const photoPara = makeDocxPhotoParagraph(AlignmentType.CENTER);
      if (photoPara && includeContact) {
        paras.push(photoPara);
      }

      if (includeContact) {
        paras.push(makeSectionTitle('Contact', sideHeading, sideHeading));
        if (contact.email) {
          paras.push(new Paragraph({ children: [makeLinkRun(contact.email, `mailto:${contact.email}`, sideText, sz(18))], spacing: { after: 35, line: lineTwips } }));
        }
        if (contact.phone) {
          paras.push(new Paragraph({ children: [new TextRun({ text: contact.phone, size: sz(18), color: sideText, font: fontName })], spacing: { after: 35, line: lineTwips } }));
        }
        if (contact.location) {
          paras.push(new Paragraph({ children: [new TextRun({ text: contact.location, size: sz(18), color: sideText, font: fontName })], spacing: { after: 35, line: lineTwips } }));
        }
        if (contact.linkedin) {
          const cleanLi = contact.linkedin.replace(/^https?:\/\/(www\.|[a-z]{2}\.)?linkedin\.com\/in\//i, 'in/').replace(/\/+$/, '');
          paras.push(new Paragraph({ children: [makeLinkRun(cleanLi, contact.linkedin, sideText, sz(18))], spacing: { after: 35, line: lineTwips } }));
        }
        if (contact.github) {
          const ghHandle = contact.github.replace(/^https?:\/\/(www\.)?github\.com\/?/i, '').replace(/\/+$/, '');
          if (ghHandle) {
            paras.push(new Paragraph({ children: [makeLinkRun(`github.com/${ghHandle}`, contact.github, sideText, sz(18))], spacing: { after: 35, line: lineTwips } }));
          }
        }
        const portfolioUrl = contact.website || contact.portfolio;
        if (portfolioUrl) {
          paras.push(new Paragraph({ children: [makeLinkRun(portfolioUrl.replace(/^https?:\/\//i, ''), portfolioUrl, sideText, sz(18))], spacing: { after: 45, line: lineTwips } }));
        }
      }

      if (skills.length > 0) {
        paras.push(makeSectionTitle('Core Competencies', sideHeading, sideHeading));
        skills.forEach(s => {
          paras.push(
            new Paragraph({
              children: [
                new TextRun({ text: '• ', bold: true, size: sz(18), color: sideHeading, font: fontName }),
                new TextRun({ text: s, size: sz(18), color: sideText, font: fontName })
              ],
              spacing: { before: 20, after: 25, line: lineTwips }
            })
          );
        });
      }

      if (education.length > 0) {
        paras.push(makeSectionTitle('Education', sideHeading, sideHeading));
        education.forEach(edu => {
          paras.push(
            new Paragraph({
              children: [new TextRun({ text: edu.degree || '', bold: true, size: sz(19), color: sideTitle, font: fontName })],
              spacing: { before: 70, after: 20, line: lineTwips }
            })
          );
          if (edu.institution) {
            paras.push(new Paragraph({ children: [new TextRun({ text: edu.institution, size: sz(18), color: sideSub, font: fontName })], spacing: { after: 15, line: lineTwips } }));
          }
          if (edu.year || edu.grade) {
            paras.push(new Paragraph({ children: [new TextRun({ text: [edu.year, edu.grade].filter(Boolean).join(' • '), size: sz(17), color: sideSub, font: fontName })], spacing: { after: 40, line: lineTwips } }));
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
                children: [new TextRun({ text: `• ${txt}`, size: sz(18), color: sideText, font: fontName })],
                spacing: { before: 20, after: 20, line: lineTwips }
              })
            );
          }
        });
      }

      if (languages.length > 0) {
        paras.push(makeSectionTitle('Languages', sideHeading, sideHeading));
        paras.push(
          new Paragraph({
            children: [new TextRun({ text: languages.map(l => `${l.name}${l.level ? ` (${l.level})` : ''}`).join(' • '), size: sz(18), color: sideText, font: fontName })],
            spacing: { after: 40, line: lineTwips }
          })
        );
      }

      return paras;
    };

    let sections;

    if (isTwoCol) {
      const docChildren = [];

      if (isBannerTop || isHeaderSpan) {
        const bannerBg = isBannerTop ? accentHex : 'FFFFFF';
        const bannerText = isBannerTop ? 'FFFFFF' : nameHex;
        const bannerSub = isBannerTop ? 'E2E8F0' : accentHex;
        docChildren.push(
          new Table({
            width: { size: A4_WIDTH_DXA, type: WidthType.DXA },
            columnWidths: [A4_WIDTH_DXA],
            layout: TableLayoutType.FIXED,
            borders: noBorders,
            rows: [
              new TableRow({
                children: [
                  new TableCell({
                    width: { size: A4_WIDTH_DXA, type: WidthType.DXA },
                    shading: { type: ShadingType.CLEAR, fill: bannerBg },
                    margins: { top: 280, bottom: 240, left: 380, right: 380 },
                    children: [
                      new Paragraph({
                        children: [new TextRun({ text: (header.name || 'Candidate Name').toUpperCase(), bold: true, size: sz(42), color: bannerText, font: fontName })],
                        spacing: { after: 35 }
                      }),
                      ...(header.title
                        ? [
                            new Paragraph({
                              children: [new TextRun({ text: header.title, bold: true, size: sz(22), color: bannerSub, font: fontName })],
                              spacing: { after: 60 }
                            })
                          ]
                        : []),
                      new Paragraph({
                        children: [
                          new TextRun({
                            text: [contact.email, contact.phone, contact.location, contact.linkedin, contact.github]
                              .filter(Boolean)
                              .join('  •  '),
                            size: sz(17),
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
        width: { size: SIDE_COL_DXA, type: WidthType.DXA },
        shading: { type: ShadingType.CLEAR, fill: sidebarBgHex },
        margins: { top: 240, bottom: 240, left: 280, right: 260 },
        children: buildSidebarParagraphs(!(isBannerTop || isHeaderSpan))
      });

      const mainCell = new TableCell({
        width: { size: MAIN_COL_DXA, type: WidthType.DXA },
        shading: { type: ShadingType.CLEAR, fill: mainBgHex },
        margins: { top: 240, bottom: 240, left: 340, right: 340 },
        children: buildMainElements(!(isBannerTop || isHeaderSpan), MAIN_COL_DXA - 680)
      });

      docChildren.push(
        new Table({
          width: { size: A4_WIDTH_DXA, type: WidthType.DXA },
          columnWidths: isRightSidebar ? [MAIN_COL_DXA, SIDE_COL_DXA] : [SIDE_COL_DXA, MAIN_COL_DXA],
          layout: TableLayoutType.FIXED,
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
            page: {
              size: { width: A4_WIDTH_DXA, height: A4_HEIGHT_DXA },
              margin: { top: 440, bottom: 440, left: 0, right: 0 }
            }
          },
          children: docChildren
        }
      ];
    } else {
      const SINGLE_CONTENT_DXA = A4_WIDTH_DXA - 1440;
      const isCentered = layout === 'centered-formal' || tplConfig.headerStyle === 'centered-formal' || isFresherGrid;
      const align = isCentered ? AlignmentType.CENTER : AlignmentType.LEFT;

      const singleChildren = [];

      const singlePhotoPara = makeDocxPhotoParagraph(align);
      if (singlePhotoPara) {
        singleChildren.push(singlePhotoPara);
      }

      if (isBentoTech) {
        singleChildren.push(
          new Table({
            width: { size: SINGLE_CONTENT_DXA, type: WidthType.DXA },
            columnWidths: [Math.floor(SINGLE_CONTENT_DXA * 0.65), Math.floor(SINGLE_CONTENT_DXA * 0.35)],
            layout: TableLayoutType.FIXED,
            borders: noBorders,
            rows: [
              new TableRow({
                children: [
                  new TableCell({
                    width: { size: Math.floor(SINGLE_CONTENT_DXA * 0.65), type: WidthType.DXA },
                    shading: { type: ShadingType.CLEAR, fill: cardBgHex },
                    borders: cardBorders,
                    margins: { top: 160, bottom: 160, left: 200, right: 200 },
                    children: [
                      new Paragraph({ children: [new TextRun({ text: header.name || 'Candidate Name', bold: true, size: sz(36), color: nameHex, font: fontName })], spacing: { after: 35 } }),
                      ...(header.title ? [new Paragraph({ children: [new TextRun({ text: header.title, bold: true, size: sz(20), color: accentHex, font: fontName })] })] : [])
                    ]
                  }),
                  new TableCell({
                    width: { size: Math.floor(SINGLE_CONTENT_DXA * 0.35), type: WidthType.DXA },
                    borders: cardBorders,
                    margins: { top: 160, bottom: 160, left: 180, right: 180 },
                    children: [
                      ...(contact.email ? [new Paragraph({ children: [makeLinkRun(contact.email, `mailto:${contact.email}`, bodyHex, sz(17))] })] : []),
                      ...(contact.phone ? [new Paragraph({ children: [new TextRun({ text: contact.phone, size: sz(17), color: bodyHex, font: fontName })] })] : []),
                      ...(contact.github ? [new Paragraph({ children: [makeLinkRun('GitHub ↗', contact.github, accentHex, sz(17))] })] : []),
                      ...(contact.linkedin ? [new Paragraph({ children: [makeLinkRun('LinkedIn ↗', contact.linkedin, accentHex, sz(17))] })] : [])
                    ]
                  })
                ]
              })
            ]
          })
        );
      } else {
        singleChildren.push(
          new Paragraph({
            alignment: align,
            children: [new TextRun({ text: (header.name || 'Candidate Name').toUpperCase(), bold: true, size: sz(42), color: nameHex, font: fontName })],
            spacing: { after: 40 }
          }),
          ...(header.title
            ? [
                new Paragraph({
                  alignment: align,
                  children: [new TextRun({ text: header.title, bold: true, size: sz(22), color: accentHex, font: fontName })],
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
                size: sz(18),
                color: '475569',
                font: fontName
              })
            ],
            spacing: { after: 140 }
          })
        );
      }

      singleChildren.push(
        ...buildMainElements(false, SINGLE_CONTENT_DXA),
        ...(skills.length > 0
          ? [
              makeSectionTitle('Core Skills & Expertise', accentHex, accentHex),
              new Paragraph({
                children: [new TextRun({ text: skills.join('  •  '), size: sz(19), color: bodyHex, font: fontName })],
                spacing: { after: 120, line: lineTwips }
              })
            ]
          : []),
        ...(education.length > 0
          ? [
              makeSectionTitle('Education', accentHex, accentHex),
              ...education.map(
                edu =>
                  new Paragraph({
                    tabStops: [{ type: TabStopType.RIGHT, position: SINGLE_CONTENT_DXA }],
                    children: [
                      new TextRun({ text: [edu.degree, edu.institution].filter(Boolean).join(' — '), bold: true, size: sz(19), color: headingHex, font: fontName }),
                      ...(edu.grade ? [new TextRun({ text: ` (${edu.grade})`, size: sz(18), color: '64748B', font: fontName })] : []),
                      ...(edu.year ? [new TextRun({ text: '\t', font: fontName }), new TextRun({ text: edu.year, size: sz(18), color: '64748B', font: fontName })] : [])
                    ],
                    spacing: { before: 40, after: 40, line: lineTwips }
                  })
              )
            ]
          : []),
        ...(certifications.length > 0
          ? [
              makeSectionTitle('Certifications', accentHex, accentHex),
              new Paragraph({
                children: [new TextRun({ text: certifications.map(c => (typeof c === 'string' ? c : c.name || '')).filter(Boolean).join('  •  '), size: sz(18), color: bodyHex, font: fontName })],
                spacing: { after: 80, line: lineTwips }
              })
            ]
          : []),
        ...customSections.flatMap((sec) => [
          makeSectionTitle(sec.title || 'Additional Details', accentHex, accentHex),
          ...(Array.isArray(sec.items) ? sec.items : []).map(
            (item) =>
              new Paragraph({
                children: [
                  new TextRun({ text: '•  ', bold: true, size: sz(18), color: accentHex, font: fontName }),
                  new TextRun({ text: String(item), size: sz(18), color: bodyHex, font: fontName })
                ],
                spacing: { after: 45, line: lineTwips }
              })
          )
        ])
      );

      sections = [
        {
          properties: {
            page: {
              size: { width: A4_WIDTH_DXA, height: A4_HEIGHT_DXA },
              margin: { top: 640, bottom: 640, left: 720, right: 720 }
            }
          },
          children: singleChildren
        }
      ];
    }

    const doc = new Document({ sections });

    // Direct Android/iOS WebView bridge (zero blob/revokeObjectURL race condition!)
    if (typeof window !== 'undefined' && window.ResuFrameDownload && typeof window.ResuFrameDownload.postMessage === 'function') {
      const b64 = await Packer.toBase64String(doc);
      if (!b64) {
        throw new Error('Could not encode Word (.docx) file for app download.');
      }
      window.ResuFrameDownload.postMessage(JSON.stringify({ filename, base64: b64 }));
      return { success: true, filename, via: 'native_bridge' };
    }

    const blob = await Packer.toBlob(doc);
    const blobUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = blobUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(blobUrl), 15000);

    return { success: true, filename };
  } catch (err) {
    console.error('DOCX Export error:', err);
    throw new Error(err.message || 'Failed to generate DOCX document.');
  }
}

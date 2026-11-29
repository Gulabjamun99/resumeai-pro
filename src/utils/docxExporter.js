/**
 * RESUMEAI PRO — PREVIEW-MIRRORED WORD (.DOCX) EXPORTER
 *
 * Mirrors the live canvas layout in MS Word (A4 DXA 11906 x 16838):
 * - Two-Column Layouts (Left, Dark-Left, Right-Split, Dark-Right, Banner+2Col, Header-Span, Bento, Timeline)
 *   rendered as real 2-column Word Tables with explicit DXA columnWidths (32%/68%) and exact shading
 * - Right-aligned TabStops on Experience dates matching the preview
 * - 2-Column Shaded Project Cards Table matching the preview's Key Projects grid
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
      WidthType,
      BorderStyle,
      AlignmentType,
      ShadingType,
      TabStopType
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
    const cardBorder = { style: BorderStyle.SINGLE, size: 4, color: 'E2E8F0' };
    const cardBorders = { top: cardBorder, bottom: cardBorder, left: cardBorder, right: cardBorder, insideHorizontal: noBorder, insideVertical: noBorder };

    const makeSectionTitle = (title, colorHex = accentHex, borderHex = accentHex) =>
      new Paragraph({
        children: [new TextRun({ text: title.toUpperCase(), bold: true, size: 19, color: colorHex, font: fontName })],
        border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: borderHex } },
        spacing: { before: 150, after: 70 }
      });

    // Build 2-Column Shaded Project Cards Table matching Preview
    const buildProjectsGridTable = (projList, containerWidthDxa) => {
      const colW = Math.floor((containerWidthDxa - 120) / 2);
      const cardDark = isDarkHex('#' + cardBgHex);
      const pTitleColor = cardDark ? 'FFFFFF' : nameHex;
      const pTextColor = cardDark ? 'E2E8F0' : bodyHex;
      const rows = [];

      for (let i = 0; i < projList.length; i += 2) {
        const pair = [projList[i], projList[i + 1] || null];
        const cells = pair.map(p => {
          if (!p) {
            return new TableCell({
              width: { size: colW, type: WidthType.DXA },
              borders: noBorders,
              children: [new Paragraph('')]
            });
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
              tabStops: [{ type: TabStopType.RIGHT, position: colW - 240 }],
              children: [
                new TextRun({ text: p.title || 'Project', bold: true, size: 18, color: pTitleColor, font: fontName }),
                ...(pLink ? [new TextRun({ text: '\t', font: fontName }), makeLinkRun(label, pLink, accentHex, 15)] : [])
              ],
              spacing: { after: 20 }
            })
          ];

          if (p.tech) {
            cellChildren.push(
              new Paragraph({
                children: [new TextRun({ text: String(p.tech), size: 15, color: accentHex, font: fontName })],
                spacing: { after: 30 }
              })
            );
          }

          if (Array.isArray(p.bullets) && p.bullets.length > 0) {
            p.bullets.forEach(b => {
              cellChildren.push(
                new Paragraph({
                  children: [
                    new TextRun({ text: '• ', size: 16, color: '94A3B8', font: fontName }),
                    new TextRun({ text: b, size: 16, color: pTextColor, font: fontName })
                  ],
                  spacing: { before: 15, after: 15 }
                })
              );
            });
          } else if (p.description) {
            cellChildren.push(
              new Paragraph({
                children: [new TextRun({ text: p.description, size: 16, color: pTextColor, font: fontName })],
                spacing: { after: 20 }
              })
            );
          }

          return new TableCell({
            width: { size: colW, type: WidthType.DXA },
            shading: { type: ShadingType.CLEAR, fill: cardBgHex },
            borders: cardBorders,
            margins: { top: 100, bottom: 100, left: 130, right: 130 },
            children: cellChildren
          });
        });

        rows.push(new TableRow({ children: cells }));
      }

      return new Table({
        width: { size: containerWidthDxa, type: WidthType.DXA },
        columnWidths: [colW, colW],
        borders: noBorders,
        rows
      });
    };

    const buildMainElements = (includeHeader = true, contentWidthDxa = MAIN_COL_DXA - 640) => {
      const elements = [];
      const mainDark = isDarkHex('#' + mainBgHex);
      const mainTextColor = mainDark ? 'F1F5F9' : bodyHex;
      const mainHeadingColor = mainDark ? 'FFFFFF' : nameHex;

      if (includeHeader) {
        elements.push(
          new Paragraph({
            children: [new TextRun({ text: (header.name || 'Candidate Name').toUpperCase(), bold: true, size: 36, color: mainHeadingColor, font: fontName })],
            spacing: { after: 30 }
          })
        );
        if (header.title) {
          elements.push(
            new Paragraph({
              children: [new TextRun({ text: header.title, bold: true, size: 21, color: accentHex, font: fontName })],
              border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: 'E2E8F0' } },
              spacing: { after: 100 }
            })
          );
        }
      }

      if (header.summary) {
        elements.push(makeSectionTitle('Executive Profile', mainHeadingColor, 'CBD5E1'));
        elements.push(
          new Paragraph({
            children: [new TextRun({ text: header.summary, size: 18, color: mainTextColor, font: fontName })],
            spacing: { after: 100 }
          })
        );
      }

      if (experiences.length > 0) {
        elements.push(makeSectionTitle('Professional Experience', mainHeadingColor, 'CBD5E1'));
        experiences.forEach(exp => {
          elements.push(
            new Paragraph({
              tabStops: [{ type: TabStopType.RIGHT, position: contentWidthDxa }],
              children: [
                new TextRun({ text: exp.role || 'Role', bold: true, size: 19, color: mainHeadingColor, font: fontName }),
                exp.company ? new TextRun({ text: ` — ${exp.company}`, bold: true, size: 18, color: '475569', font: fontName }) : new TextRun(''),
                exp.location ? new TextRun({ text: ` (${exp.location})`, size: 17, color: '64748B', font: fontName }) : new TextRun(''),
                ...(exp.period ? [new TextRun({ text: '\t', font: fontName }), new TextRun({ text: exp.period, size: 16, color: '64748B', font: fontName })] : [])
              ],
              spacing: { before: 90, after: 30 }
            })
          );
          if (Array.isArray(exp.bullets)) {
            exp.bullets.forEach(b => {
              elements.push(
                new Paragraph({
                  children: [
                    new TextRun({ text: '• ', size: 18, color: '94A3B8', font: fontName }),
                    new TextRun({ text: b, size: 18, color: mainTextColor, font: fontName })
                  ],
                  spacing: { before: 15, after: 15 }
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

      if (includeContact) {
        paras.push(makeSectionTitle('Contact', sideHeading, sideHeading));
        if (contact.email) {
          paras.push(new Paragraph({ children: [makeLinkRun(contact.email, `mailto:${contact.email}`, sideText, 17)], spacing: { after: 25 } }));
        }
        if (contact.phone) {
          paras.push(new Paragraph({ children: [new TextRun({ text: contact.phone, size: 17, color: sideText, font: fontName })], spacing: { after: 25 } }));
        }
        if (contact.location) {
          paras.push(new Paragraph({ children: [new TextRun({ text: contact.location, size: 17, color: sideText, font: fontName })], spacing: { after: 25 } }));
        }
        if (contact.linkedin) {
          const cleanLi = contact.linkedin.replace(/^https?:\/\/(www\.|[a-z]{2}\.)?linkedin\.com\/in\//i, 'in/').replace(/\/+$/, '');
          paras.push(new Paragraph({ children: [makeLinkRun(cleanLi, contact.linkedin, sideText, 17)], spacing: { after: 25 } }));
        }
        if (contact.github) {
          const ghHandle = contact.github.replace(/^https?:\/\/(www\.)?github\.com\/?/i, '').replace(/\/+$/, '');
          if (ghHandle) {
            paras.push(new Paragraph({ children: [makeLinkRun(`github.com/${ghHandle}`, contact.github, sideText, 17)], spacing: { after: 25 } }));
          }
        }
        if (contact.portfolio) {
          paras.push(new Paragraph({ children: [makeLinkRun(contact.portfolio.replace(/^https?:\/\//i, ''), contact.portfolio, sideText, 17)], spacing: { after: 35 } }));
        }
      }

      if (skills.length > 0) {
        paras.push(makeSectionTitle('Core Competencies', sideHeading, sideHeading));
        skills.forEach(s => {
          paras.push(
            new Paragraph({
              children: [
                new TextRun({ text: '• ', bold: true, size: 17, color: sideHeading, font: fontName }),
                new TextRun({ text: s, size: 17, color: sideText, font: fontName })
              ],
              spacing: { before: 15, after: 15 }
            })
          );
        });
      }

      if (education.length > 0) {
        paras.push(makeSectionTitle('Education', sideHeading, sideHeading));
        education.forEach(edu => {
          paras.push(
            new Paragraph({
              children: [new TextRun({ text: edu.degree || '', bold: true, size: 18, color: sideTitle, font: fontName })],
              spacing: { before: 50, after: 15 }
            })
          );
          if (edu.institution) {
            paras.push(new Paragraph({ children: [new TextRun({ text: edu.institution, size: 17, color: sideSub, font: fontName })], spacing: { after: 10 } }));
          }
          if (edu.year || edu.grade) {
            paras.push(new Paragraph({ children: [new TextRun({ text: [edu.year, edu.grade].filter(Boolean).join(' • '), size: 16, color: sideSub, font: fontName })], spacing: { after: 30 } }));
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
                children: [new TextRun({ text: `• ${txt}`, size: 17, color: sideText, font: fontName })],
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
            children: [new TextRun({ text: languages.map(l => `${l.name}${l.level ? ` (${l.level})` : ''}`).join(' • '), size: 17, color: sideText, font: fontName })],
            spacing: { after: 30 }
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
            borders: noBorders,
            rows: [
              new TableRow({
                children: [
                  new TableCell({
                    width: { size: A4_WIDTH_DXA, type: WidthType.DXA },
                    shading: { type: ShadingType.CLEAR, fill: bannerBg },
                    margins: { top: 260, bottom: 220, left: 360, right: 360 },
                    children: [
                      new Paragraph({
                        children: [new TextRun({ text: (header.name || 'Candidate Name').toUpperCase(), bold: true, size: 36, color: bannerText, font: fontName })],
                        spacing: { after: 30 }
                      }),
                      ...(header.title
                        ? [
                            new Paragraph({
                              children: [new TextRun({ text: header.title, bold: true, size: 21, color: bannerSub, font: fontName })],
                              spacing: { after: 50 }
                            })
                          ]
                        : []),
                      new Paragraph({
                        children: [
                          new TextRun({
                            text: [contact.email, contact.phone, contact.location, contact.linkedin, contact.github]
                              .filter(Boolean)
                              .join('  •  '),
                            size: 16,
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
        margins: { top: 300, bottom: 300, left: 260, right: 240 },
        children: buildSidebarParagraphs(!(isBannerTop || isHeaderSpan))
      });

      const mainCell = new TableCell({
        width: { size: MAIN_COL_DXA, type: WidthType.DXA },
        shading: { type: ShadingType.CLEAR, fill: mainBgHex },
        margins: { top: 300, bottom: 300, left: 320, right: 320 },
        children: buildMainElements(!(isBannerTop || isHeaderSpan), MAIN_COL_DXA - 640)
      });

      docChildren.push(
        new Table({
          width: { size: A4_WIDTH_DXA, type: WidthType.DXA },
          columnWidths: isRightSidebar ? [MAIN_COL_DXA, SIDE_COL_DXA] : [SIDE_COL_DXA, MAIN_COL_DXA],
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
              margin: { top: 0, bottom: 0, left: 0, right: 0 }
            }
          },
          children: docChildren
        }
      ];
    } else {
      const SINGLE_CONTENT_DXA = A4_WIDTH_DXA - 1440; // 0.5in left/right margins
      const isCentered = layout === 'centered-formal' || tplConfig.headerStyle === 'centered-formal' || isFresherGrid;
      const align = isCentered ? AlignmentType.CENTER : AlignmentType.LEFT;

      const singleChildren = [];

      if (isBentoTech) {
        singleChildren.push(
          new Table({
            width: { size: SINGLE_CONTENT_DXA, type: WidthType.DXA },
            columnWidths: [Math.floor(SINGLE_CONTENT_DXA * 0.65), Math.floor(SINGLE_CONTENT_DXA * 0.35)],
            borders: noBorders,
            rows: [
              new TableRow({
                children: [
                  new TableCell({
                    width: { size: Math.floor(SINGLE_CONTENT_DXA * 0.65), type: WidthType.DXA },
                    shading: { type: ShadingType.CLEAR, fill: cardBgHex },
                    borders: cardBorders,
                    margins: { top: 140, bottom: 140, left: 180, right: 180 },
                    children: [
                      new Paragraph({ children: [new TextRun({ text: header.name || 'Candidate Name', bold: true, size: 32, color: nameHex, font: fontName })], spacing: { after: 30 } }),
                      ...(header.title ? [new Paragraph({ children: [new TextRun({ text: header.title, bold: true, size: 19, color: accentHex, font: fontName })] })] : [])
                    ]
                  }),
                  new TableCell({
                    width: { size: Math.floor(SINGLE_CONTENT_DXA * 0.35), type: WidthType.DXA },
                    borders: cardBorders,
                    margins: { top: 140, bottom: 140, left: 160, right: 160 },
                    children: [
                      ...(contact.email ? [new Paragraph({ children: [makeLinkRun(contact.email, `mailto:${contact.email}`, bodyHex, 16)] })] : []),
                      ...(contact.phone ? [new Paragraph({ children: [new TextRun({ text: contact.phone, size: 16, color: bodyHex, font: fontName })] })] : []),
                      ...(contact.github ? [new Paragraph({ children: [makeLinkRun('GitHub ↗', contact.github, accentHex, 16)] })] : []),
                      ...(contact.linkedin ? [new Paragraph({ children: [makeLinkRun('LinkedIn ↗', contact.linkedin, accentHex, 16)] })] : [])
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
            children: [new TextRun({ text: (header.name || 'Candidate Name').toUpperCase(), bold: true, size: 36, color: nameHex, font: fontName })],
            spacing: { after: 30 }
          }),
          ...(header.title
            ? [
                new Paragraph({
                  alignment: align,
                  children: [new TextRun({ text: header.title, bold: true, size: 21, color: accentHex, font: fontName })],
                  spacing: { after: 50 }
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
                size: 17,
                color: '475569',
                font: fontName
              })
            ],
            spacing: { after: 120 }
          })
        );
      }

      singleChildren.push(
        ...buildMainElements(false, SINGLE_CONTENT_DXA),
        ...(skills.length > 0
          ? [
              makeSectionTitle('Core Skills & Expertise', accentHex, accentHex),
              new Paragraph({
                children: [new TextRun({ text: skills.join('  •  '), size: 18, color: bodyHex, font: fontName })],
                spacing: { after: 100 }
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
                      new TextRun({ text: [edu.degree, edu.institution].filter(Boolean).join(' — '), bold: true, size: 18, color: headingHex, font: fontName }),
                      ...(edu.grade ? [new TextRun({ text: ` (${edu.grade})`, size: 17, color: '64748B', font: fontName })] : []),
                      ...(edu.year ? [new TextRun({ text: '\t', font: fontName }), new TextRun({ text: edu.year, size: 17, color: '64748B', font: fontName })] : [])
                    ],
                    spacing: { before: 35, after: 35 }
                  })
              )
            ]
          : []),
        ...(certifications.length > 0
          ? [
              makeSectionTitle('Certifications', accentHex, accentHex),
              new Paragraph({
                children: [new TextRun({ text: certifications.map(c => (typeof c === 'string' ? c : c.name || '')).filter(Boolean).join('  •  '), size: 17, color: bodyHex, font: fontName })],
                spacing: { after: 70 }
              })
            ]
          : [])
      );

      sections = [
        {
          properties: {
            page: {
              size: { width: A4_WIDTH_DXA, height: A4_HEIGHT_DXA },
              margin: { top: 680, bottom: 680, left: 720, right: 720 }
            }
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

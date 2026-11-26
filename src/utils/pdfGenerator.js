import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import api from '@/utils/api';
import hospitalSealUrl from '@/assets/hospital-seal.png';
import dejavuRegularUrl from 'dejavu-fonts-ttf/ttf/DejaVuSans.ttf?url';
import dejavuBoldUrl from 'dejavu-fonts-ttf/ttf/DejaVuSans-Bold.ttf?url';
import dejavuObliqueUrl from 'dejavu-fonts-ttf/ttf/DejaVuSans-Oblique.ttf?url';

let cachedAssetsPromise = null;

function arrayBufferToBase64(buffer) {
  const bytes = new Uint8Array(buffer);
  const chunkSize = 0x8000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

async function fetchAsBase64(url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to load PDF asset: ${url}`);
  }
  const buffer = await response.arrayBuffer();
  return arrayBufferToBase64(buffer);
}

export async function loadPdfAssets() {
  if (!cachedAssetsPromise) {
    cachedAssetsPromise = Promise.all([
      fetchAsBase64(dejavuRegularUrl),
      fetchAsBase64(dejavuBoldUrl),
      fetchAsBase64(dejavuObliqueUrl),
      fetchAsBase64(hospitalSealUrl).catch(() => null)
    ]).then(([regular, bold, oblique, sealBase64]) => ({
      fonts: { regular, bold, oblique },
      sealDataUrl: sealBase64 ? `data:image/png;base64,${sealBase64}` : null
    })).catch((err) => {
      cachedAssetsPromise = null;
      throw err;
    });
  }
  return cachedAssetsPromise;
}

/**
 * Formats a local date string as YYYY-MM-DD without timezone drift.
 */
export function getLocalIsoDate(date = new Date()) {
  const d = date instanceof Date ? date : new Date(date);
  if (isNaN(d.getTime())) {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  }
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/**
 * Sanitizes and constructs a consistent hospital PDF filename:
 * MOPH-Manticao_[DocumentType]_[YYYY-MM-DD].pdf
 */
export function buildPdfFilename(documentTypeSlug, periodOrDate = null) {
  const safeDoc = String(documentTypeSlug || 'Document')
    .trim()
    .replace(/[^A-Za-z0-9-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '') || 'Document';

  const safePeriod = periodOrDate
    ? String(periodOrDate)
        .trim()
        .replace(/[^A-Za-z0-9_-]+/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '')
    : getLocalIsoDate();

  return `MOPH-Manticao_${safeDoc}_${safePeriod || getLocalIsoDate()}.pdf`;
}

/**
 * Independently verifies Sanctum authentication and role authorization on the Laravel backend
 * before generating any hospital PDF document.
 */
export async function authorizePdfExport(documentType) {
  const response = await api.post('/reports/authorize-export', {
    document_type: documentType
  });
  if (!response?.data?.authorized) {
    throw new Error('Unauthorized to export this document.');
  }
  return response.data;
}

/**
 * Creates a configured A4 jsPDF instance with embedded Unicode DejaVuSans font
 * (full Philippine Peso ₱ glyph support & selectable/searchable vector text).
 */
export async function createHospitalPdf({ orientation = 'portrait', format = 'a4' } = {}) {
  const assets = await loadPdfAssets();
  const doc = new jsPDF({
    orientation,
    unit: 'mm',
    format,
    compress: true
  });

  doc.addFileToVFS('DejaVuSans.ttf', assets.fonts.regular);
  doc.addFont('DejaVuSans.ttf', 'DejaVuSans', 'normal');

  doc.addFileToVFS('DejaVuSans-Bold.ttf', assets.fonts.bold);
  doc.addFont('DejaVuSans-Bold.ttf', 'DejaVuSans', 'bold');

  doc.addFileToVFS('DejaVuSans-Oblique.ttf', assets.fonts.oblique);
  doc.addFont('DejaVuSans-Oblique.ttf', 'DejaVuSans', 'italic');

  doc.setFont('DejaVuSans', 'normal');

  return { doc, sealDataUrl: assets.sealDataUrl };
}

export function formatPeso(amount) {
  const num = Number(amount || 0);
  return `₱${num.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function formatNumber(amount) {
  const num = Number(amount || 0);
  return num.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

/**
 * Draws the official MOPH-Manticao letterhead with optional Hospital Seal PNG.
 * Returns the next Y coordinate below the header rule.
 */
export function drawLetterhead(doc, sealDataUrl, {
  line1 = 'Republic of the Philippines',
  line2 = 'PROVINCE OF MISAMIS ORIENTAL',
  line3 = 'MISAMIS ORIENTAL PROVINCIAL HOSPITAL – MANTICAO',
  line4 = 'Manticao, Misamis Oriental',
  line5 = '',
  accentColor = [6, 95, 70], // #065f46
  subAccentColor = [0, 166, 126], // #00a67e
  marginX = 13,
  startY = 12
} = {}) {
  const pageWidth = doc.internal.pageSize.getWidth();
  const centerX = pageWidth / 2;

  if (sealDataUrl) {
    try {
      doc.addImage(sealDataUrl, 'PNG', marginX, startY, 18, 18);
    } catch (e) {
      console.warn('Could not embed hospital seal in PDF:', e);
    }
  }

  let y = startY + 3.2;
  doc.setFont('DejaVuSans', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(51, 65, 85);
  doc.text(line1, centerX, y, { align: 'center' });

  y += 3.8;
  doc.setFont('DejaVuSans', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(51, 65, 85);
  doc.text(line2, centerX, y, { align: 'center' });

  y += 4.6;
  doc.setFont('DejaVuSans', 'bold');
  doc.setFontSize(11.5);
  doc.setTextColor(...accentColor);
  doc.text(line3, centerX, y, { align: 'center' });

  y += 3.8;
  doc.setFont('DejaVuSans', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(71, 85, 105);
  doc.text(line4, centerX, y, { align: 'center' });

  if (line5) {
    y += 3.8;
    doc.setFont('DejaVuSans', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(...subAccentColor);
    doc.text(line5.toUpperCase(), centerX, y, { align: 'center' });
  }

  const ruleY = Math.max(startY + 20, y + 3);
  doc.setFillColor(...accentColor);
  doc.rect(marginX, ruleY, pageWidth - marginX * 2, 1.1, 'F');
  doc.setFillColor(203, 213, 225);
  doc.rect(marginX, ruleY + 1.6, pageWidth - marginX * 2, 0.35, 'F');

  return ruleY + 6;
}

/**
 * Draws a centered official document title and optional subtitle.
 */
export function drawDocumentTitle(doc, title, subtitle = '', y, { uppercase = true } = {}) {
  const centerX = doc.internal.pageSize.getWidth() / 2;
  doc.setFont('DejaVuSans', 'bold');
  doc.setFontSize(12.5);
  doc.setTextColor(15, 23, 42);
  doc.text(uppercase ? title.toUpperCase() : title, centerX, y, { align: 'center' });

  let nextY = y + 4.5;
  if (subtitle) {
    doc.setFont('DejaVuSans', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(71, 85, 105);
    doc.text(subtitle, centerX, nextY, { align: 'center' });
    nextY += 5;
  } else {
    nextY += 1.5;
  }
  return nextY;
}

/**
 * Draws a 2-pair (4-column) metadata table matching the official MOPH print header.
 */
export function drawMetaGrid(doc, rows, startY, marginX = 13) {
  autoTable(doc, {
    startY,
    margin: { left: marginX, right: marginX },
    theme: 'grid',
    body: rows,
    styles: {
      font: 'DejaVuSans',
      fontSize: 7.8,
      cellPadding: { top: 2.2, right: 3, bottom: 2.2, left: 3 },
      lineColor: [203, 213, 225],
      lineWidth: 0.25,
      textColor: [15, 23, 42],
      overflow: 'linebreak'
    },
    columnStyles: {
      0: { fillColor: [241, 245, 249], fontStyle: 'bold', textColor: [71, 85, 105], cellWidth: '17%' },
      1: { fontStyle: 'bold', cellWidth: '33%' },
      2: { fillColor: [241, 245, 249], fontStyle: 'bold', textColor: [71, 85, 105], cellWidth: '17%' },
      3: { fontStyle: 'bold', cellWidth: '33%' }
    }
  });
  return (doc.lastAutoTable?.finalY || startY) + 5;
}

/**
 * Ensures enough vertical space remains on the current page before drawing a block;
 * adds a new page if needed.
 */
export function ensurePageSpace(doc, currentY, neededHeight, topMargin = 14, bottomMargin = 18) {
  const pageHeight = doc.internal.pageSize.getHeight();
  if (currentY + neededHeight > pageHeight - bottomMargin) {
    doc.addPage();
    return topMargin;
  }
  return currentY;
}

/**
 * Draws a numbered section heading bar with optional right-aligned hint.
 */
export function drawSectionHeader(doc, numeral, title, hint = '', startY, {
  marginX = 13,
  accentColor = [6, 95, 70]
} = {}) {
  const y = ensurePageSpace(doc, startY, 16);
  const pageWidth = doc.internal.pageSize.getWidth();
  const rightX = pageWidth - marginX;

  let textStartX = marginX;
  if (numeral) {
    doc.setFillColor(...accentColor);
    doc.roundedRect(marginX, y - 3.8, 7, 5, 1, 1, 'F');
    doc.setFont('DejaVuSans', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(255, 255, 255);
    doc.text(String(numeral), marginX + 3.5, y - 0.4, { align: 'center' });
    textStartX = marginX + 9.2;
  }

  doc.setFont('DejaVuSans', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(...accentColor);
  doc.text(title.toUpperCase(), textStartX, y - 0.2);

  if (hint) {
    doc.setFont('DejaVuSans', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(100, 116, 139);
    doc.text(hint, rightX, y - 0.2, { align: 'right' });
  }

  doc.setDrawColor(...accentColor);
  doc.setLineWidth(0.5);
  doc.line(marginX, y + 2, rightX, y + 2);

  return y + 5.5;
}

/**
 * Draws a responsive horizontal row of KPI summary cards.
 */
export function drawKpiRow(doc, cards, startY, { marginX = 13, gap = 3, cardHeight = 19 } = {}) {
  const y = ensurePageSpace(doc, startY, cardHeight + 4);
  const pageWidth = doc.internal.pageSize.getWidth();
  const usableWidth = pageWidth - marginX * 2;
  const cardWidth = (usableWidth - gap * (cards.length - 1)) / cards.length;

  cards.forEach((card, idx) => {
    const x = marginX + idx * (cardWidth + gap);
    const accent = card.accent || [0, 166, 126];
    const valueColor = card.valueColor || accent;

    // Card background & border
    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(203, 213, 225);
    doc.setLineWidth(0.25);
    doc.roundedRect(x, y, cardWidth, cardHeight, 1.8, 1.8, 'FD');

    // Top accent stripe
    doc.setFillColor(...accent);
    doc.rect(x + 0.3, y + 0.2, cardWidth - 0.6, 1.4, 'F');

    // Label
    doc.setFont('DejaVuSans', 'bold');
    doc.setFontSize(6.8);
    doc.setTextColor(71, 85, 105);
    doc.text(String(card.label || '').toUpperCase(), x + 3, y + 5.2, { maxWidth: cardWidth - 6 });

    // Value
    doc.setFont('DejaVuSans', 'bold');
    doc.setFontSize(card.valueSize || 13.5);
    doc.setTextColor(...valueColor);
    doc.text(String(card.value ?? ''), x + 3, y + 11.8, { maxWidth: cardWidth - 6 });

    // Description
    if (card.desc) {
      doc.setFont('DejaVuSans', 'normal');
      doc.setFontSize(6.6);
      doc.setTextColor(100, 116, 139);
      doc.text(String(card.desc), x + 3, y + 16.5, { maxWidth: cardWidth - 6 });
    }
  });

  return y + cardHeight + 5;
}

/**
 * Draws a standardized hospital data table with repeating headers across pages.
 */
export function drawDataTable(doc, {
  head,
  body,
  foot,
  startY,
  marginX = 13,
  headColor = [6, 95, 70],
  columnStyles = {},
  fontSize = 7.8,
  didParseCell
}) {
  autoTable(doc, {
    startY,
    margin: { left: marginX, right: marginX, top: 14, bottom: 18 },
    head,
    body,
    foot,
    showHead: 'everyPage',
    showFoot: 'lastPage',
    rowPageBreak: 'avoid',
    theme: 'grid',
    styles: {
      font: 'DejaVuSans',
      fontSize,
      cellPadding: { top: 2.2, right: 2.5, bottom: 2.2, left: 2.5 },
      lineColor: [226, 232, 240],
      lineWidth: 0.22,
      textColor: [30, 41, 59],
      overflow: 'linebreak',
      valign: 'top'
    },
    headStyles: {
      fillColor: headColor,
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: Math.max(6.8, fontSize - 0.5),
      lineColor: headColor
    },
    footStyles: {
      fillColor: [236, 253, 245],
      textColor: [6, 95, 70],
      fontStyle: 'bold',
      lineColor: [6, 95, 70]
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252]
    },
    columnStyles,
    didParseCell
  });
  return (doc.lastAutoTable?.finalY || startY) + 5;
}

/**
 * Draws an official certification paragraph and 2- or 3-column signature block.
 */
export function drawSignatureBlock(doc, {
  certificationText = '',
  signatories = [],
  startY,
  marginX = 13,
  endNote = ''
}) {
  const needed = (certificationText ? 16 : 0) + 28 + (endNote ? 10 : 0);
  let y = ensurePageSpace(doc, startY, needed);
  const pageWidth = doc.internal.pageSize.getWidth();
  const usableWidth = pageWidth - marginX * 2;

  if (certificationText) {
    doc.setFont('DejaVuSans', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(51, 65, 85);
    const wrapped = doc.splitTextToSize(certificationText, usableWidth);
    doc.text(wrapped, marginX, y);
    y += wrapped.length * 3.8 + 6;
  }

  if (signatories.length > 0) {
    const colGap = 14;
    const colWidth = (usableWidth - colGap * (signatories.length - 1)) / signatories.length;

    signatories.forEach((sig, idx) => {
      const x = marginX + idx * (colWidth + colGap);
      const center = x + colWidth / 2;

      doc.setFont('DejaVuSans', 'normal');
      doc.setFontSize(7.8);
      doc.setTextColor(71, 85, 105);
      doc.text(sig.caption || '', x, y);

      const lineY = y + 12;
      doc.setDrawColor(15, 23, 42);
      doc.setLineWidth(0.35);
      doc.line(x, lineY, x + colWidth, lineY);

      doc.setFont('DejaVuSans', 'bold');
      doc.setFontSize(8.2);
      doc.setTextColor(15, 23, 42);
      doc.text(String(sig.name || '').toUpperCase(), center, lineY + 4, { align: 'center', maxWidth: colWidth });

      if (sig.role) {
        doc.setFont('DejaVuSans', 'normal');
        doc.setFontSize(7.2);
        doc.setTextColor(71, 85, 105);
        doc.text(sig.role, center, lineY + 7.8, { align: 'center', maxWidth: colWidth });
      }
    });

    y += 24;
  }

  if (endNote) {
    doc.setDrawColor(203, 213, 225);
    doc.setLineWidth(0.25);
    doc.line(marginX, y, pageWidth - marginX, y);
    doc.setFont('DejaVuSans', 'normal');
    doc.setFontSize(7.2);
    doc.setTextColor(148, 163, 184);
    doc.text(endNote, pageWidth / 2, y + 4.2, { align: 'center' });
    y += 6;
  }

  return y;
}

/**
 * Draws a shaded callout / notice banner.
 */
export function drawCalloutBox(doc, title, text, startY, {
  marginX = 13,
  bgColor = [255, 251, 235],
  borderColor = [253, 230, 138],
  accentColor = [217, 119, 6],
  textColor = [146, 64, 14]
} = {}) {
  const pageWidth = doc.internal.pageSize.getWidth();
  const usableWidth = pageWidth - marginX * 2;
  const fullText = title ? `${title}: ${text}` : text;

  doc.setFont('DejaVuSans', 'normal');
  doc.setFontSize(7.8);
  const lines = doc.splitTextToSize(fullText, usableWidth - 8);
  const boxHeight = Math.max(10, lines.length * 3.8 + 6);

  const y = ensurePageSpace(doc, startY, boxHeight + 4);
  doc.setFillColor(...bgColor);
  doc.setDrawColor(...borderColor);
  doc.setLineWidth(0.3);
  doc.roundedRect(marginX, y, usableWidth, boxHeight, 1.5, 1.5, 'FD');
  doc.setFillColor(...accentColor);
  doc.rect(marginX, y, 1.5, boxHeight, 'F');

  doc.setTextColor(...textColor);
  doc.text(lines, marginX + 4.5, y + 4.8);

  return y + boxHeight + 4;
}

/**
 * Stamps consistent running footers and "Page X of Y" page numbers across every page,
 * then initiates a standard browser PDF file download without opening the print dialog.
 */
export function finalizeAndDownloadPdf(doc, {
  filename,
  footerLeft = 'Misamis Oriental Provincial Hospital – Manticao',
  marginX = 13
}) {
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i += 1) {
    doc.setPage(i);
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const footerY = pageHeight - 8;

    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.2);
    doc.line(marginX, footerY - 3.5, pageWidth - marginX, footerY - 3.5);

    doc.setFont('DejaVuSans', 'normal');
    doc.setFontSize(7.2);
    doc.setTextColor(100, 116, 139);
    doc.text(footerLeft, marginX, footerY);
    doc.text(`Page ${i} of ${totalPages}`, pageWidth - marginX, footerY, { align: 'right' });
  }

  const pdfBlob = doc.output('blob');
  const blobUrl = URL.createObjectURL(pdfBlob);
  const link = document.createElement('a');
  link.href = blobUrl;
  link.download = filename;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  // Release object URL after browser initiates download
  setTimeout(() => {
    URL.revokeObjectURL(blobUrl);
  }, 4000);

  return { filename, totalPages };
}

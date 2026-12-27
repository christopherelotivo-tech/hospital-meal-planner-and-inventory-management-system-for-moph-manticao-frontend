import autoTable from 'jspdf-autotable';
import {
  authorizePdfExport,
  buildPdfFilename,
  createHospitalPdf,
  drawLetterhead,
  drawDocumentTitle,
  drawMetaGrid,
  drawSectionHeader,
  drawKpiRow,
  drawDataTable,
  drawSignatureBlock,
  drawCalloutBox,
  ensurePageSpace,
  finalizeAndDownloadPdf,
  formatPeso,
  formatNumber,
  getLocalIsoDate
} from '@/utils/pdfGenerator';

// ---------------------------------------------------------------------------
// 1. Admissions Admin — Hospital Activity & Census Report
// ---------------------------------------------------------------------------
export async function exportHospitalReportPdf({
  referenceNo,
  generatedDate,
  generatedTime,
  preparedBy,
  todayDateStr,
  active,
  discharged,
  total,
  otherStatus,
  withPrescription,
  prescriptionRate,
  withMealToday,
  mealRate,
  withoutPrescription,
  noRxRate,
  staffRows,
  staffTotal,
  logs
}) {
  await authorizePdfExport('hospital-report');

  const { doc, sealDataUrl } = await createHospitalPdf({ orientation: 'portrait' });
  let y = drawLetterhead(doc, sealDataUrl, {
    line5: 'Admissions & Records Section'
  });

  y = drawDocumentTitle(
    doc,
    'Hospital Activity and Census Report',
    'Patient Census, Dietary Compliance, Staff Accounts, and Activity Log Summary',
    y
  );

  y = drawMetaGrid(doc, [
    ['REFERENCE NO.', referenceNo, 'DATE GENERATED', generatedDate],
    ['PREPARED BY', preparedBy, 'TIME GENERATED', generatedTime],
    ['OFFICE', 'Admissions & Records Section', 'DATA COVERAGE', `All records as of ${generatedDate}`]
  ], y);

  // Section I: Patient Census Summary
  y = drawSectionHeader(doc, 'I', 'Patient Census Summary', 'Registered patient records', y);
  y = drawKpiRow(doc, [
    { label: 'Active / Admitted', value: active, desc: 'Patients currently admitted', accent: [0, 166, 126], valueColor: [6, 95, 70] },
    { label: 'Discharged', value: discharged, desc: 'Patients discharged to date', accent: [100, 116, 139], valueColor: [51, 65, 85] },
    { label: 'Total Records', value: total, desc: otherStatus > 0 ? `All registered (incl. ${otherStatus} pending/other)` : 'All registered patient records', accent: [59, 130, 246], valueColor: [29, 78, 216] }
  ], y);

  // Section II: Dietary Compliance
  y = drawSectionHeader(doc, 'II', 'Dietary Compliance', `Based on ${active} active patient${active === 1 ? '' : 's'}`, y);
  y = drawDataTable(doc, {
    startY: y,
    head: [['Indicator', 'Description', 'Patients', 'Rate']],
    body: [
      ['With Active Prescription', 'Doctor diet order on record', String(withPrescription), `${prescriptionRate}%`],
      ['With Meal Assignment Today', `Meal plan assigned for ${todayDateStr}`, String(withMealToday), `${mealRate}%`],
      ['No Prescription Yet', 'Awaiting doctor diet order', String(withoutPrescription), `${noRxRate}%`]
    ],
    columnStyles: {
      0: { fontStyle: 'bold', cellWidth: 52 },
      2: { halign: 'center', fontStyle: 'bold', cellWidth: 22 },
      3: { halign: 'center', fontStyle: 'bold', cellWidth: 22 }
    }
  });

  // Section III: Staff Accounts
  y = drawSectionHeader(doc, 'III', 'Staff Accounts', 'Registered system users by role', y);
  y = drawDataTable(doc, {
    startY: y,
    head: [['Role', 'Accounts', 'Share']],
    body: staffRows.map((r) => [
      r.name,
      String(r.count),
      `${staffTotal === 0 ? 0 : Math.round((r.count / staffTotal) * 100)}%`
    ]),
    foot: [['Total Staff', String(staffTotal), '100%']],
    columnStyles: {
      1: { halign: 'center', fontStyle: 'bold', cellWidth: 32 },
      2: { halign: 'center', cellWidth: 32 }
    }
  });

  // Section IV: Complete Activity Log (all entries, auto-paginated with repeating headers)
  y = drawSectionHeader(doc, 'IV', 'Activity Log', `${logs.length} recorded entr${logs.length === 1 ? 'y' : 'ies'} • newest first`, y);
  const logBody = logs.length === 0
    ? [['—', '—', 'No activity has been recorded yet.', '—', '—']]
    : logs.map((log, idx) => [
        String(idx + 1),
        log.formattedDateTime || '—',
        log.name || '—',
        log.humanType || 'Activity',
        log.details || '—'
      ]);

  y = drawDataTable(doc, {
    startY: y,
    fontSize: 7.4,
    head: [['No.', 'Date & Time', 'Patient / Staff', 'Activity Type', 'Details']],
    body: logBody,
    columnStyles: {
      0: { halign: 'center', cellWidth: 11 },
      1: { cellWidth: 29 },
      2: { fontStyle: 'bold', cellWidth: 34 },
      3: { cellWidth: 28 },
      4: { cellWidth: 'auto' }
    }
  });

  drawSignatureBlock(doc, {
    startY: y + 2,
    certificationText: 'I hereby certify that the information contained in this report was generated from the Hospital Meal Planner and Inventory Management System records of Misamis Oriental Provincial Hospital – Manticao and is true and correct as of the date and time indicated above.',
    signatories: [
      { caption: 'Prepared by:', name: preparedBy, role: 'Admissions Admin' },
      { caption: 'Noted by:', name: 'Chief of Hospital / MO IV', role: 'Misamis Oriental Provincial Hospital – Manticao' }
    ],
    endNote: `*** End of Report *** • System-generated document • ${referenceNo}`
  });

  const filename = buildPdfFilename('Hospital-Report', getLocalIsoDate());
  return finalizeAndDownloadPdf(doc, {
    filename,
    footerLeft: `MOPH–Manticao • Hospital Activity and Census Report • ${referenceNo}`
  });
}

// ---------------------------------------------------------------------------
// 2. Admissions Admin — User Account & Reset Password Credentials Slip
// ---------------------------------------------------------------------------
export async function exportUserCredentialsPdf({
  mode = 'create', // 'create' | 'reset'
  name,
  role,
  department,
  email,
  username,
  password,
  issuedBy
}) {
  const isReset = mode === 'reset';
  await authorizePdfExport(isReset ? 'password-reset-credentials' : 'user-credentials');

  const { doc, sealDataUrl } = await createHospitalPdf({ orientation: 'portrait' });
  let y = drawLetterhead(doc, sealDataUrl, {
    line5: 'User Account Management • Confidential Credentials Slip'
  });

  const title = isReset ? 'Temporary Password Reset Slip' : 'User Account Credentials Slip';
  const subtitle = isReset
    ? 'Issued for immediate account sign-in and mandatory password update'
    : 'Issued upon new hospital staff account creation';
  y = drawDocumentTitle(doc, title, subtitle, y);

  const now = new Date();
  const issuedDate = now.toLocaleDateString('en-PH', { year: 'numeric', month: 'long', day: 'numeric' });
  const issuedTime = now.toLocaleTimeString('en-PH', { hour: '2-digit', minute: '2-digit' });

  y = drawMetaGrid(doc, [
    ['DATE ISSUED', issuedDate, 'TIME ISSUED', issuedTime],
    ['ISSUED BY', issuedBy || 'Admissions Admin', 'CLASSIFICATION', 'CONFIDENTIAL']
  ], y);

  y = drawSectionHeader(doc, 'I', 'Staff Account Information', 'Official login credentials', y);
  y = drawDataTable(doc, {
    startY: y,
    fontSize: 9,
    head: [['Account Field', 'Assigned Details']],
    body: [
      ['Full Name', name || 'Not provided'],
      ['Assigned Role', role || 'Not provided'],
      ['Department', department || 'Not Assigned'],
      ['Email Address', email || 'Not provided'],
      ['Username', username || email || 'Not provided'],
      ['Temporary Password', password || '—']
    ],
    columnStyles: {
      0: { fontStyle: 'bold', fillColor: [241, 245, 249], cellWidth: 55, textColor: [71, 85, 105] },
      1: { fontStyle: 'bold', textColor: [15, 23, 42] }
    },
    didParseCell(data) {
      if (data.section === 'body' && data.row.index === 5 && data.column.index === 1) {
        data.cell.styles.fillColor = [236, 253, 245];
        data.cell.styles.textColor = [6, 95, 70];
        data.cell.styles.fontSize = 11;
      }
    }
  });

  const noticeTitle = isReset ? 'Password Reset Notice' : 'First-Time Login Notice';
  const noticeBody = isReset
    ? 'On your next login, you will be prompted to set a private password and then sign in again using your new password. Keep these credentials secure and do not share them with anyone.'
    : 'Upon signing in for the first time, you will be prompted to change this temporary password and then log in again using your new private password. Keep these credentials secure and do not share them with anyone.';

  drawCalloutBox(doc, noticeTitle, noticeBody, y + 2, {
    bgColor: [240, 253, 250],
    borderColor: [153, 246, 228],
    accentColor: [0, 166, 126],
    textColor: [15, 118, 110]
  });

  // Never include passwords or sensitive info in filename
  const filename = buildPdfFilename(
    isReset ? 'Password-Reset-Credentials' : 'User-Credentials',
    getLocalIsoDate()
  );
  return finalizeAndDownloadPdf(doc, {
    filename,
    footerLeft: `MOPH–Manticao • ${title} • Confidential`
  });
}

// Shared clean black-and-white official hospital header for Dietary Reports (V2 Simple Format)
function drawSimpleHospitalReportHeader(doc, sealDataUrl, { agencyLine, reportTitle, monthLabel }) {
  const pageW = doc.internal.pageSize.getWidth();
  const margin = 16;

  if (sealDataUrl) {
    doc.addImage(sealDataUrl, 'PNG', margin, 12, 20, 20);
  }

  const cx = pageW / 2;
  doc.setTextColor(0, 0, 0);
  doc.setFont('DejaVuSans', 'normal');
  doc.setFontSize(8.2);
  doc.text('Republic of the Philippines', cx, 15.5, { align: 'center' });

  doc.setFont('DejaVuSans', 'bold');
  doc.setFontSize(8.6);
  doc.text(agencyLine, cx, 19.5, { align: 'center' });

  doc.setFontSize(10.5);
  doc.text('MISAMIS ORIENTAL PROVINCIAL HOSPITAL – MANTICAO', cx, 24, { align: 'center' });

  doc.setFont('DejaVuSans', 'normal');
  doc.setFontSize(8);
  doc.text('Manticao, Misamis Oriental • Dietary Department', cx, 28, { align: 'center' });

  doc.setDrawColor(0, 0, 0);
  doc.setLineWidth(0.6);
  doc.line(margin, 34, pageW - margin, 34);

  doc.setFont('DejaVuSans', 'bold');
  doc.setFontSize(11.5);
  doc.text(reportTitle, cx, 42, { align: 'center' });

  doc.setFont('DejaVuSans', 'normal');
  doc.setFontSize(8.8);
  doc.text(`For the Month of ${monthLabel}`, cx, 47, { align: 'center' });

  return 53;
}

// ---------------------------------------------------------------------------
// 3. Dietitian — Monthly Food Expense Report (Provincial Capitol)
// ---------------------------------------------------------------------------
export async function exportProvincialReportPdf({
  reportPeriod,
  currentMonth,
  printedDate,
  totalExpenditure,
  categories,
  itemizedRows = [],
  logs = [],
  budgetSummary = {},
  preparedBy
}) {
  await authorizePdfExport('provincial-capitol-report');

  const { doc, sealDataUrl } = await createHospitalPdf({ orientation: 'portrait' });
  const pageW = doc.internal.pageSize.getWidth();
  const margin = 16;
  const contentW = pageW - margin * 2;

  const dailyCap = Number(budgetSummary.dailyBudgetLimit ?? 150);
  const patientDays = Number(budgetSummary.patientDays ?? 0);
  const allocatedBudget = Number(budgetSummary.allocatedBudget ?? 0);
  const totalSpent = Number(budgetSummary.totalSpent ?? totalExpenditure ?? 0);
  const remainingBudget = Number(budgetSummary.remainingBudget ?? (allocatedBudget - totalSpent));
  const datePrintedLabel = printedDate || new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  const dietitianName = preparedBy || 'Hospital Dietitian';

  let y = drawSimpleHospitalReportHeader(doc, sealDataUrl, {
    agencyLine: 'PROVINCE OF MISAMIS ORIENTAL',
    reportTitle: 'MONTHLY FOOD EXPENSE REPORT',
    monthLabel: currentMonth
  });

  // Info Bar
  autoTable(doc, {
    startY: y,
    margin: { left: margin, right: margin },
    theme: 'grid',
    styles: { font: 'DejaVuSans', fontSize: 8, cellPadding: 2, textColor: [0, 0, 0], lineColor: [0, 0, 0], lineWidth: 0.2 },
    body: [
      [
        { content: 'Month:', styles: { fillColor: [243, 243, 243], fontStyle: 'bold', cellWidth: 28 } },
        { content: currentMonth, styles: { cellWidth: 61 } },
        { content: 'Daily Meal Budget:', styles: { fillColor: [243, 243, 243], fontStyle: 'bold', cellWidth: 34 } },
        { content: `${formatPeso(dailyCap)} / patient`, styles: { cellWidth: 55 } }
      ],
      [
        { content: 'Prepared by:', styles: { fillColor: [243, 243, 243], fontStyle: 'bold' } },
        { content: dietitianName },
        { content: 'Date Printed:', styles: { fillColor: [243, 243, 243], fontStyle: 'bold' } },
        { content: datePrintedLabel }
      ]
    ]
  });
  y = doc.lastAutoTable.finalY + 6;

  // 1. Expenses by Category
  doc.setFont('DejaVuSans', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(0, 0, 0);
  doc.text('1. Expenses by Category', margin, y);
  y += 2.5;

  const catBody = categories.length === 0
    ? [[{ content: `No purchase records found for ${currentMonth}.`, colSpan: 4, styles: { halign: 'center' } }]]
    : [
        ...categories.map((cat) => [
          cat.name || 'Other',
          String(cat.volumeLabel || cat.volume || 0),
          formatNumber(cat.spent),
          `${totalSpent > 0 ? ((Number(cat.spent || 0) / totalSpent) * 100).toFixed(1) : '0.0'}%`
        ]),
        [
          { content: 'TOTAL', styles: { fontStyle: 'bold', fillColor: [240, 240, 240] } },
          { content: '—', styles: { halign: 'center', fontStyle: 'bold', fillColor: [240, 240, 240] } },
          { content: formatPeso(totalSpent), styles: { halign: 'right', fontStyle: 'bold', fillColor: [240, 240, 240] } },
          { content: '100.0%', styles: { halign: 'right', fontStyle: 'bold', fillColor: [240, 240, 240] } }
        ]
      ];

  autoTable(doc, {
    startY: y,
    margin: { left: margin, right: margin },
    theme: 'grid',
    styles: { font: 'DejaVuSans', fontSize: 8, cellPadding: 2, textColor: [0, 0, 0], lineColor: [0, 0, 0], lineWidth: 0.2 },
    headStyles: { fillColor: [236, 236, 236], textColor: [0, 0, 0], fontStyle: 'bold', halign: 'center' },
    head: [['Category', 'Total Quantity', 'Total Amount (₱)', '% of Total']],
    body: catBody,
    columnStyles: {
      0: { cellWidth: 68 },
      1: { halign: 'right', cellWidth: 42 },
      2: { halign: 'right', cellWidth: 40 },
      3: { halign: 'right', cellWidth: 28 }
    }
  });
  y = doc.lastAutoTable.finalY + 6;

  // 2. List of Purchases
  y = ensurePageSpace(doc, y, 24);
  doc.setFont('DejaVuSans', 'bold');
  doc.setFontSize(9);
  doc.text('2. List of Purchases', margin, y);
  y += 2.5;

  const rowsSource = itemizedRows.length > 0
    ? itemizedRows
    : logs.map((l) => ({
        formattedDate: l.formattedDate || l.date || '-',
        item: l.items || 'Purchase',
        qtyLabel: '-',
        unitPrice: l.amount || 0,
        total: l.amount || 0,
        officer: l.officer || 'N/A'
      }));

  const purchaseBody = rowsSource.length === 0
    ? [[{ content: `No purchase transactions found for ${currentMonth}.`, colSpan: 6, styles: { halign: 'center' } }]]
    : [
        ...rowsSource.map((r) => [
          r.formattedDate || r.date || '-',
          r.item || '—',
          r.qtyLabel || '-',
          formatNumber(r.unitPrice),
          formatNumber(r.total),
          r.officer || 'N/A'
        ]),
        [
          { content: 'TOTAL PURCHASES', colSpan: 4, styles: { halign: 'right', fontStyle: 'bold', fillColor: [240, 240, 240] } },
          { content: formatPeso(totalSpent), styles: { halign: 'right', fontStyle: 'bold', fillColor: [240, 240, 240] } },
          { content: '—', styles: { halign: 'center', fontStyle: 'bold', fillColor: [240, 240, 240] } }
        ]
      ];

  autoTable(doc, {
    startY: y,
    margin: { left: margin, right: margin },
    theme: 'grid',
    styles: { font: 'DejaVuSans', fontSize: 7.5, cellPadding: 1.8, textColor: [0, 0, 0], lineColor: [0, 0, 0], lineWidth: 0.2 },
    headStyles: { fillColor: [236, 236, 236], textColor: [0, 0, 0], fontStyle: 'bold', halign: 'center' },
    head: [['Date', 'Item', 'Qty', 'Unit Price (₱)', 'Total (₱)', 'Bought By']],
    body: purchaseBody,
    columnStyles: {
      0: { halign: 'center', cellWidth: 24 },
      1: { cellWidth: 54 },
      2: { halign: 'right', cellWidth: 23 },
      3: { halign: 'right', cellWidth: 24 },
      4: { halign: 'right', cellWidth: 27 },
      5: { cellWidth: 26 }
    }
  });
  y = doc.lastAutoTable.finalY + 6;

  // 3. Budget Summary
  y = ensurePageSpace(doc, y, 48);
  doc.setFont('DejaVuSans', 'bold');
  doc.setFontSize(9);
  doc.text('3. Budget Summary', margin, y);
  y += 2.5;

  autoTable(doc, {
    startY: y,
    margin: { left: margin, right: margin },
    theme: 'grid',
    styles: { font: 'DejaVuSans', fontSize: 8.2, cellPadding: 2.1, textColor: [0, 0, 0], lineColor: [0, 0, 0], lineWidth: 0.2 },
    body: [
      [
        { content: `Total Meal Budget (${patientDays} patient-days × ${formatPeso(dailyCap)})`, styles: { fontStyle: 'bold', cellWidth: 125 } },
        { content: formatPeso(allocatedBudget), styles: { halign: 'right', cellWidth: 53 } }
      ],
      [
        { content: 'Total Spent', styles: { fontStyle: 'bold' } },
        { content: formatPeso(totalSpent), styles: { halign: 'right' } }
      ],
      [
        { content: remainingBudget >= 0 ? 'Remaining Budget / Savings' : 'Budget Excess (Over Budget)', styles: { fontStyle: 'bold', fillColor: [240, 240, 240] } },
        { content: formatPeso(Math.abs(remainingBudget)), styles: { halign: 'right', fontStyle: 'bold', fillColor: [240, 240, 240] } }
      ]
    ]
  });
  y = ensurePageSpace(doc, doc.lastAutoTable.finalY + 12, 26);

  // 3-Column Signatories
  const sigW = (contentW - 18) / 3;
  const sigs = [
    { cap: 'Prepared by:', name: dietitianName.toUpperCase(), role: 'Hospital Dietitian' },
    { cap: 'Checked by:', name: 'SUPERVISING ADMIN OFFICER', role: 'Administrative Office' },
    { cap: 'Approved by:', name: 'CHIEF OF HOSPITAL / MO IV', role: 'MOPH – Manticao' }
  ];
  sigs.forEach((s, idx) => {
    const sx = margin + idx * (sigW + 9);
    doc.setFont('DejaVuSans', 'normal');
    doc.setFontSize(7.8);
    doc.setTextColor(0, 0, 0);
    doc.text(s.cap, sx, y);
    doc.setDrawColor(0, 0, 0);
    doc.setLineWidth(0.25);
    doc.line(sx, y + 12, sx + sigW, y + 12);
    doc.setFont('DejaVuSans', 'bold');
    doc.setFontSize(7.8);
    doc.text(s.name, sx + sigW / 2, y + 15.8, { align: 'center' });
    doc.setFont('DejaVuSans', 'normal');
    doc.setFontSize(7);
    doc.text(s.role, sx + sigW / 2, y + 19.2, { align: 'center' });
  });

  const filename = buildPdfFilename('Monthly-Food-Expense-Report', reportPeriod || getLocalIsoDate().slice(0, 7));
  return finalizeAndDownloadPdf(doc, {
    filename,
    marginX: margin,
    footerLeft: `MOPH–Manticao • Monthly Food Expense Report • ${currentMonth}`
  });
}

// ---------------------------------------------------------------------------
// 4. Dietitian — Monthly Meal Census Report (DOH)
// ---------------------------------------------------------------------------
export async function exportDohCensusReportPdf({
  reportPeriod,
  currentMonth,
  printedDate,
  dohData,
  preparedBy
}) {
  await authorizePdfExport('doh-census-report');

  const { doc, sealDataUrl } = await createHospitalPdf({ orientation: 'portrait' });
  const pageW = doc.internal.pageSize.getWidth();
  const margin = 16;

  const dailyCap = Number(dohData.dailyBudgetLimit ?? 150);
  const admissions = Number(dohData.admissions ?? 0);
  const mealsServed = Number(dohData.mealsServed ?? 0);
  const patientDays = Number(dohData.patientDays ?? 0);
  const datePrintedLabel = printedDate || new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  const dietitianName = preparedBy || 'Hospital Dietitian';

  let y = drawSimpleHospitalReportHeader(doc, sealDataUrl, {
    agencyLine: 'DEPARTMENT OF HEALTH – CHD NORTHERN MINDANAO',
    reportTitle: 'MONTHLY MEAL CENSUS REPORT',
    monthLabel: currentMonth
  });

  // Info Bar
  autoTable(doc, {
    startY: y,
    margin: { left: margin, right: margin },
    theme: 'grid',
    styles: { font: 'DejaVuSans', fontSize: 8, cellPadding: 2, textColor: [0, 0, 0], lineColor: [0, 0, 0], lineWidth: 0.2 },
    body: [
      [
        { content: 'Month:', styles: { fillColor: [243, 243, 243], fontStyle: 'bold', cellWidth: 28 } },
        { content: currentMonth, styles: { cellWidth: 61 } },
        { content: 'Date Printed:', styles: { fillColor: [243, 243, 243], fontStyle: 'bold', cellWidth: 34 } },
        { content: datePrintedLabel, styles: { cellWidth: 55 } }
      ],
      [
        { content: 'Prepared by:', styles: { fillColor: [243, 243, 243], fontStyle: 'bold' } },
        { content: dietitianName },
        { content: 'Daily Meal Budget:', styles: { fillColor: [243, 243, 243], fontStyle: 'bold' } },
        { content: `${formatPeso(dailyCap)} / patient` }
      ]
    ]
  });
  y = doc.lastAutoTable.finalY + 6;

  // 1. Monthly Summary
  doc.setFont('DejaVuSans', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(0, 0, 0);
  doc.text('1. Monthly Summary', margin, y);
  y += 2.5;

  autoTable(doc, {
    startY: y,
    margin: { left: margin, right: margin },
    theme: 'grid',
    styles: { font: 'DejaVuSans', fontSize: 8, cellPadding: 2.2, textColor: [0, 0, 0], lineColor: [0, 0, 0], lineWidth: 0.2 },
    body: [
      [
        { content: 'Total Patients', styles: { fillColor: [243, 243, 243], fontStyle: 'bold', cellWidth: 42 } },
        { content: `${admissions} (Reg: ${dohData.regularCount || 0} | Ther: ${dohData.therapeuticCount || 0})`, styles: { cellWidth: 47 } },
        { content: 'Total Meal Cost', styles: { fillColor: [243, 243, 243], fontStyle: 'bold', cellWidth: 44 } },
        { content: formatPeso(dohData.totalMealCost || 0), styles: { halign: 'right', fontStyle: 'bold', cellWidth: 45 } }
      ],
      [
        { content: 'Total Meals Served', styles: { fillColor: [243, 243, 243], fontStyle: 'bold' } },
        { content: `${mealsServed} meals`, styles: { fontStyle: 'bold' } },
        { content: 'Average Cost per Meal', styles: { fillColor: [243, 243, 243], fontStyle: 'bold' } },
        { content: formatPeso(dohData.avgCostPerMeal || 0), styles: { halign: 'right' } }
      ],
      [
        { content: 'Total Patient-Days', styles: { fillColor: [243, 243, 243], fontStyle: 'bold' } },
        { content: `${patientDays} (Avg: ${dohData.avgDailyCensus || 0}/day)` },
        { content: 'Average Daily Cost', styles: { fillColor: [243, 243, 243], fontStyle: 'bold' } },
        { content: `${formatPeso(dohData.avgDailyCost || 0)} / patient`, styles: { halign: 'right' } }
      ]
    ]
  });
  y = doc.lastAutoTable.finalY + 7;

  // 2. Meals Served by Diet Type
  doc.setFont('DejaVuSans', 'bold');
  doc.setFontSize(9);
  doc.text('2. Meals Served by Diet Type', margin, y);
  y += 2.5;

  const diets = Array.isArray(dohData.diets) ? dohData.diets : [];
  const dietBody = diets.length === 0
    ? [[{ content: `No inpatient census records found for ${currentMonth}.`, colSpan: 7, styles: { halign: 'center' } }]]
    : [
        ...diets.map((d) => {
          const share = mealsServed > 0
            ? (((d.totalMeals ?? 0) / mealsServed) * 100).toFixed(1)
            : (admissions > 0 ? (((d.count ?? 0) / admissions) * 100).toFixed(1) : '0.0');
          return [
            d.type || 'Regular Diet',
            String(d.count ?? 0),
            String(d.breakfast ?? 0),
            String(d.lunch ?? 0),
            String(d.dinner ?? 0),
            String(d.totalMeals ?? 0),
            `${share}%`
          ];
        }),
        [
          { content: 'TOTAL', styles: { fontStyle: 'bold', fillColor: [240, 240, 240] } },
          { content: String(admissions), styles: { halign: 'center', fontStyle: 'bold', fillColor: [240, 240, 240] } },
          { content: String(dohData.meals?.breakfast || 0), styles: { halign: 'right', fontStyle: 'bold', fillColor: [240, 240, 240] } },
          { content: String(dohData.meals?.lunch || 0), styles: { halign: 'right', fontStyle: 'bold', fillColor: [240, 240, 240] } },
          { content: String(dohData.meals?.dinner || 0), styles: { halign: 'right', fontStyle: 'bold', fillColor: [240, 240, 240] } },
          { content: String(mealsServed), styles: { halign: 'right', fontStyle: 'bold', fillColor: [240, 240, 240] } },
          { content: '100.0%', styles: { halign: 'right', fontStyle: 'bold', fillColor: [240, 240, 240] } }
        ]
      ];

  autoTable(doc, {
    startY: y,
    margin: { left: margin, right: margin },
    theme: 'grid',
    styles: { font: 'DejaVuSans', fontSize: 8, cellPadding: 2.1, textColor: [0, 0, 0], lineColor: [0, 0, 0], lineWidth: 0.2 },
    headStyles: { fillColor: [236, 236, 236], textColor: [0, 0, 0], fontStyle: 'bold', halign: 'center' },
    head: [['Diet Type', 'Patients', 'Breakfast', 'Lunch', 'Dinner', 'Total Meals', '%']],
    body: dietBody,
    columnStyles: {
      0: { cellWidth: 56 },
      1: { halign: 'center', cellWidth: 20 },
      2: { halign: 'right', cellWidth: 22 },
      3: { halign: 'right', cellWidth: 20 },
      4: { halign: 'right', cellWidth: 20 },
      5: { halign: 'right', fontStyle: 'bold', cellWidth: 24 },
      6: { halign: 'right', cellWidth: 16 }
    }
  });
  y = ensurePageSpace(doc, doc.lastAutoTable.finalY + 14, 26);

  // 2-Column Signatories
  const sigW2 = 68;
  const sigs2 = [
    { x: margin + 10, cap: 'Prepared by:', name: dietitianName.toUpperCase(), role: 'Hospital Dietitian' },
    { x: pageW - margin - sigW2 - 10, cap: 'Noted by:', name: 'CHIEF OF HOSPITAL / MO IV', role: 'Misamis Oriental Provincial Hospital – Manticao' }
  ];
  sigs2.forEach((s) => {
    doc.setFont('DejaVuSans', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(0, 0, 0);
    doc.text(s.cap, s.x, y);
    doc.setDrawColor(0, 0, 0);
    doc.setLineWidth(0.25);
    doc.line(s.x, y + 13, s.x + sigW2, y + 13);
    doc.setFont('DejaVuSans', 'bold');
    doc.setFontSize(8);
    doc.text(s.name, s.x + sigW2 / 2, y + 16.8, { align: 'center' });
    doc.setFont('DejaVuSans', 'normal');
    doc.setFontSize(7.2);
    doc.text(s.role, s.x + sigW2 / 2, y + 20.2, { align: 'center' });
  });

  const filename = buildPdfFilename('Monthly-Meal-Census-Report', reportPeriod || getLocalIsoDate().slice(0, 7));
  return finalizeAndDownloadPdf(doc, {
    filename,
    marginX: margin,
    footerLeft: `MOPH–Manticao • Monthly Meal Census Report • ${currentMonth}`
  });
}

// ---------------------------------------------------------------------------
// 5. Dietitian — Meal Service History & Delivery Audit Report (A4 Landscape)
// ---------------------------------------------------------------------------
export async function exportMealServiceHistoryPdf({
  referenceNo,
  generatedDate,
  generatedTime,
  preparedBy,
  filterSummary,
  dateSlug,
  totalRecs,
  allTotal,
  servedFull,
  inProg,
  pend,
  totalShiftsServed,
  totalPossibleShifts,
  costTotal,
  avgCost,
  budgetCap,
  records
}) {
  await authorizePdfExport('meal-service-history');

  const { doc, sealDataUrl } = await createHospitalPdf({ orientation: 'landscape' });
  let y = drawLetterhead(doc, sealDataUrl, {
    line5: 'Nutrition & Dietetics Section',
    marginX: 11,
    startY: 10
  });

  y = drawDocumentTitle(
    doc,
    'Meal Service History & Delivery Audit Report',
    'Complete Inpatient Meal Assignment, Serving Verification, and Daily Cost Summary',
    y
  );

  y = drawMetaGrid(doc, [
    ['REFERENCE NO.', referenceNo, 'DATE & TIME', `${generatedDate} • ${generatedTime}`],
    ['PREPARED BY', preparedBy, 'ACTIVE FILTERS', filterSummary],
    ['RECORDS INCLUDED', `${totalRecs} matching record${totalRecs === 1 ? '' : 's'} (out of ${allTotal} total)`, 'DAILY BUDGET CAP', `${formatPeso(budgetCap)} / patient / day`]
  ], y, 11);

  y = drawSectionHeader(doc, 'I', 'Delivery & Cost Overview', 'Calculated from all matching records', y, { marginX: 11 });
  y = drawKpiRow(doc, [
    { label: 'Matching Records', value: totalRecs, desc: 'Assigned patient days', accent: [59, 130, 246], valueColor: [29, 78, 216], valueSize: 12.5 },
    { label: 'Fully Served (3/3)', value: servedFull, desc: `${totalRecs > 0 ? Math.round((servedFull / totalRecs) * 100) : 0}% of matching`, accent: [0, 166, 126], valueColor: [6, 95, 70], valueSize: 12.5 },
    { label: 'In Progress (1–2/3)', value: inProg, desc: 'Partial shifts delivered', accent: [245, 158, 11], valueColor: [180, 83, 9], valueSize: 12.5 },
    { label: 'Pending (0/3)', value: pend, desc: `${totalShiftsServed} / ${totalPossibleShifts} total shifts served`, accent: [100, 116, 139], valueColor: [51, 65, 85], valueSize: 12.5 },
    { label: 'Total Meal Cost', value: formatPeso(costTotal), desc: `Avg ${formatPeso(avgCost)} / patient day`, accent: [124, 58, 237], valueColor: [109, 40, 217], valueSize: 11 }
  ], y, { marginX: 11, cardHeight: 19 });

  y = drawSectionHeader(doc, 'II', 'Meal Service Delivery Records', `${totalRecs} complete record${totalRecs === 1 ? '' : 's'} • newest first`, y, { marginX: 11 });

  const tableBody = records.length === 0
    ? [['—', '—', 'No meal service records match the selected filters.', '—', '—', '—', '—', '—']]
    : records.map((rec, idx) => [
        String(idx + 1),
        rec.formattedDate,
        `${rec.patientName}\n${rec.ward} • ${rec.dietType}`,
        rec.breakfastText,
        rec.lunchText,
        rec.dinnerText,
        `${rec.progress}/3\n(${Math.round((rec.progress / 3) * 100)}%)`,
        `${formatPeso(rec.totalCost)}${rec.totalCost > budgetCap ? '\n(Over cap)' : ''}`
      ]);

  const tableFoot = records.length > 0
    ? [[
        '',
        '',
        `TOTAL (${totalRecs} record${totalRecs === 1 ? '' : 's'})`,
        '',
        '',
        'Shifts Served:',
        `${totalShiftsServed}/${totalPossibleShifts}`,
        formatPeso(costTotal)
      ]]
    : undefined;

  y = drawDataTable(doc, {
    startY: y,
    marginX: 11,
    fontSize: 7,
    head: [['#', 'Date', 'Patient / Ward / Diet', 'Breakfast', 'Lunch', 'Dinner', 'Progress', 'Daily Cost']],
    body: tableBody,
    foot: tableFoot,
    columnStyles: {
      0: { halign: 'center', cellWidth: 9 },
      1: { cellWidth: 22 },
      2: { cellWidth: 44 },
      3: { cellWidth: 53 },
      4: { cellWidth: 53 },
      5: { cellWidth: 53 },
      6: { halign: 'center', fontStyle: 'bold', cellWidth: 18 },
      7: { halign: 'right', fontStyle: 'bold', cellWidth: 23 }
    }
  });

  drawSignatureBlock(doc, {
    startY: y + 2,
    marginX: 11,
    certificationText: 'I hereby certify that this Meal Service History & Delivery Audit Report was generated from the Hospital Meal Planner and Inventory Management System of Misamis Oriental Provincial Hospital – Manticao and accurately reflects the recorded inpatient meal assignments and delivery statuses as of the date and time indicated above.',
    signatories: [
      { caption: 'Prepared by:', name: preparedBy, role: 'Nutritionist-Dietitian II' },
      { caption: 'Noted by:', name: 'Chief of Hospital / MO IV', role: 'Misamis Oriental Provincial Hospital – Manticao' }
    ],
    endNote: `*** End of Report *** • System-generated document • ${referenceNo}`
  });

  const filename = buildPdfFilename('Meal-Service-History', dateSlug || getLocalIsoDate());
  return finalizeAndDownloadPdf(doc, {
    filename,
    marginX: 11,
    footerLeft: `MOPH–Manticao • Meal Service History Report • ${referenceNo}`
  });
}

// ---------------------------------------------------------------------------
// 6. Dietitian — Daily Production Kitchen Prep Sheet (Pull List)
// ---------------------------------------------------------------------------
export async function exportDietitianPrepSheetPdf({
  selectedDate,
  totalPatients,
  ingredients,
  hasLowStock,
  preparedBy,
  dispatchStatus = 'Draft Preview — Not Yet Dispatched',
  checklistProgress = null
}) {
  await authorizePdfExport('production-sheet');

  const { doc, sealDataUrl } = await createHospitalPdf({ orientation: 'portrait' });
  let y = drawLetterhead(doc, sealDataUrl, {
    line5: 'Nutrition & Dietetics Section • Production Pull List'
  });

  y = drawDocumentTitle(
    doc,
    'Kitchen Prep Sheet (Pull List)',
    `Production Date: ${selectedDate}`,
    y
  );

  const metaRows = [
    ['PRODUCTION DATE', selectedDate, 'TOTAL PATIENTS', `${totalPatients} inpatient${totalPatients === 1 ? '' : 's'}`],
    ['PREPARED BY', preparedBy || 'Dietitian', 'INGREDIENTS NEEDED', `${ingredients.length} item${ingredients.length === 1 ? '' : 's'}`],
    ['DISPATCH STATUS', dispatchStatus, 'CHECKLIST REVIEW', checklistProgress || 'For Pre-Dispatch Review']
  ];

  y = drawMetaGrid(doc, metaRows, y);

  y = drawSectionHeader(doc, 'I', 'Aggregated Ingredient Requirements', `${ingredients.length} item${ingredients.length === 1 ? '' : 's'}`, y);

  const body = ingredients.length === 0
    ? [['—', 'No ingredients mapped for the selected dishes.', '—']]
    : ingredients.map((ing, idx) => [
        String(idx + 1),
        ing.name,
        `${Number(ing.totalQty || 0).toFixed(2)} ${ing.unit || ''}`.trim()
      ]);

  y = drawDataTable(doc, {
    startY: y,
    head: [['#', 'Ingredient Name', 'Total Quantity Required']],
    body,
    columnStyles: {
      0: { halign: 'center', cellWidth: 14 },
      2: { halign: 'right', fontStyle: 'bold', cellWidth: 50 }
    }
  });

  if (hasLowStock) {
    drawCalloutBox(
      doc,
      'LOW STOCK WARNING',
      'Inventory for some required ingredients is currently low. Please coordinate with the Purchasing Officer.',
      y,
      {
        bgColor: [254, 242, 242],
        borderColor: [254, 202, 202],
        accentColor: [220, 38, 38],
        textColor: [153, 27, 27]
      }
    );
  }

  const filename = buildPdfFilename('Production-Sheet', selectedDate || getLocalIsoDate());
  return finalizeAndDownloadPdf(doc, {
    filename,
    footerLeft: `MOPH–Manticao • Kitchen Prep Sheet (Pull List) • ${selectedDate}`
  });
}

// ---------------------------------------------------------------------------
// 7. Dietitian — Philippine Food Exchange List
// ---------------------------------------------------------------------------
export async function exportFoodExchangeListPdf({ exchangeList, preparedBy }) {
  await authorizePdfExport('food-exchange-list');

  const { doc, sealDataUrl } = await createHospitalPdf({ orientation: 'portrait' });
  let y = drawLetterhead(doc, sealDataUrl, {
    line5: 'Nutrition & Dietetics Section • Clinical Reference'
  });

  y = drawDocumentTitle(
    doc,
    'Philippine Food Exchange List',
    'Standard macronutrients per 1 exchange based on FNRI guidelines',
    y
  );

  y = drawMetaGrid(doc, [
    ['REFERENCE STANDARD', 'FNRI Food Exchange List', 'DATE GENERATED', new Date().toLocaleDateString('en-PH', { year: 'numeric', month: 'long', day: 'numeric' })],
    ['GENERATED BY', preparedBy || 'Dietitian', 'FOOD GROUPS', `${exchangeList.length} categories`]
  ], y);

  drawDataTable(doc, {
    startY: y,
    fontSize: 8.5,
    head: [['Food Group', 'CHO (g)', 'PRO (g)', 'FAT (g)', 'Energy (kcal)']],
    body: exchangeList.map((item) => [
      item.group,
      String(item.cho ?? ''),
      String(item.pro ?? ''),
      String(item.fat ?? ''),
      String(item.energy ?? '')
    ]),
    columnStyles: {
      1: { halign: 'center', cellWidth: 26 },
      2: { halign: 'center', cellWidth: 26 },
      3: { halign: 'center', cellWidth: 26 },
      4: { halign: 'center', fontStyle: 'bold', cellWidth: 32 }
    },
    didParseCell(data) {
      if (data.section === 'body' && exchangeList[data.row.index]?.isBold) {
        data.cell.styles.fontStyle = 'bold';
        data.cell.styles.fillColor = [236, 253, 245];
      }
    }
  });

  const filename = buildPdfFilename('Food-Exchange-List', getLocalIsoDate());
  return finalizeAndDownloadPdf(doc, {
    filename,
    footerLeft: 'MOPH–Manticao • Philippine Food Exchange List (FNRI)'
  });
}

// ---------------------------------------------------------------------------
// 8. Dietitian — AI Dietary Plan (Clean Vector Markdown Rendering)
// ---------------------------------------------------------------------------
export async function exportAiDietaryPlanPdf({ markdownContent, preparedBy }) {
  await authorizePdfExport('dietary-plan');

  const { doc, sealDataUrl } = await createHospitalPdf({ orientation: 'portrait' });
  const marginX = 14;
  const pageWidth = doc.internal.pageSize.getWidth();
  const usableWidth = pageWidth - marginX * 2;

  let y = drawLetterhead(doc, sealDataUrl, {
    line5: 'Nutrition & Dietetics Section • Dietary Plan Reference',
    marginX
  });

  const dateLabel = new Date().toLocaleDateString('en-PH', { year: 'numeric', month: 'long', day: 'numeric' });
  y = drawDocumentTitle(doc, 'MOPH – Manticao Dietary Plan', `Generated by Dietitian AI Assistant • ${dateLabel}`, y);

  y = drawMetaGrid(doc, [
    ['PREPARED / REVIEWED BY', preparedBy || 'Dietitian', 'DATE GENERATED', dateLabel]
  ], y, marginX);

  // Render clean vector paragraphs, headings, and bullet lists from Markdown
  const cleanLines = String(markdownContent || '').replace(/\r\n/g, '\n').split('\n');
  const stripInlineMd = (s) =>
    s
      .replace(/\*\*(.+?)\*\*/g, '$1')
      .replace(/__(.+?)__/g, '$1')
      .replace(/\*(.+?)\*/g, '$1')
      .replace(/`([^`]+)`/g, '$1')
      .trim();

  for (const rawLine of cleanLines) {
    const trimmed = rawLine.trim();
    if (!trimmed) {
      y += 2.2;
      continue;
    }

    if (/^#{1,3}\s+/.test(trimmed)) {
      const headingText = stripInlineMd(trimmed.replace(/^#{1,3}\s+/, ''));
      y = ensurePageSpace(doc, y, 10);
      y += 2;
      doc.setFont('DejaVuSans', 'bold');
      doc.setFontSize(10.5);
      doc.setTextColor(76, 29, 149);
      const wrapped = doc.splitTextToSize(headingText, usableWidth);
      doc.text(wrapped, marginX, y);
      y += wrapped.length * 4.6;
      doc.setDrawColor(229, 231, 235);
      doc.setLineWidth(0.25);
      doc.line(marginX, y - 1, pageWidth - marginX, y - 1);
      y += 2.5;
    } else if (/^[-*•]\s+/.test(trimmed)) {
      const bulletText = stripInlineMd(trimmed.replace(/^[-*•]\s+/, ''));
      doc.setFont('DejaVuSans', 'normal');
      doc.setFontSize(8.8);
      doc.setTextColor(31, 41, 55);
      const wrapped = doc.splitTextToSize(`•  ${bulletText}`, usableWidth - 4);
      y = ensurePageSpace(doc, y, wrapped.length * 4.2 + 2);
      doc.text(wrapped, marginX + 3, y);
      y += wrapped.length * 4.2 + 1;
    } else if (/^>\s*/.test(trimmed)) {
      const quoteText = stripInlineMd(trimmed.replace(/^>\s*/, ''));
      y = drawCalloutBox(doc, '', quoteText, y, { marginX });
    } else {
      const paraText = stripInlineMd(trimmed);
      doc.setFont('DejaVuSans', 'normal');
      doc.setFontSize(8.8);
      doc.setTextColor(31, 41, 55);
      const wrapped = doc.splitTextToSize(paraText, usableWidth);
      y = ensurePageSpace(doc, y, wrapped.length * 4.2 + 2);
      doc.text(wrapped, marginX, y);
      y += wrapped.length * 4.2 + 1.5;
    }
  }

  drawCalloutBox(
    doc,
    'Disclaimer',
    'AI suggestions are for reference only and may occasionally make mistakes. All AI-generated meal plans must be reviewed and approved by a licensed Dietitian.',
    y + 3,
    { marginX }
  );

  const filename = buildPdfFilename('Dietary-Plan', getLocalIsoDate());
  return finalizeAndDownloadPdf(doc, {
    filename,
    marginX,
    footerLeft: `MOPH–Manticao • Dietary Plan Reference • ${dateLabel}`
  });
}

// ---------------------------------------------------------------------------
// 9. Purchasing Officer — Daily Market List (Smart Shopping Checklist)
// ---------------------------------------------------------------------------
export async function exportMarketListPdf({
  slipNo,
  dateLabel,
  timeLabel,
  buyerName,
  pendingCount,
  boughtCount,
  totalCount,
  loggedTotal,
  searchFilter,
  items
}) {
  await authorizePdfExport('market-list');

  const { doc, sealDataUrl } = await createHospitalPdf({ orientation: 'portrait' });
  let y = drawLetterhead(doc, sealDataUrl, {
    line5: 'Procurement & Purchasing • To-Buy Shopping Checklist',
    accentColor: [30, 41, 59],
    subAccentColor: [71, 85, 105]
  });

  y = drawDocumentTitle(doc, 'Daily Market List', `Slip Reference: ${slipNo}`, y);

  y = drawMetaGrid(doc, [
    ['DATE', dateLabel, 'GENERATED', timeLabel],
    ['BUYER', buyerName, 'TO BUY', `${pendingCount} pending (${totalCount} total on list)`],
    ['MARKET', 'Manticao Public Market', 'FILTER', searchFilter ? `"${searchFilter}"` : 'All needed items']
  ], y);

  y = drawSectionHeader(doc, 'I', 'Items to Buy', 'Check [X] as bought & write actual price', y, {
    accentColor: [30, 41, 59]
  });

  const itemBody = items.length === 0
    ? [['', '', 'All market list items are already purchased.', '', '', '']]
    : items.map((item, idx) => [
        item.bought ? '[X]' : '[ ]',
        String(idx + 1),
        `${item.name}${item.category ? `\n${item.category.toUpperCase()}` : ''}${item.isCritical ? ' • URGENT' : ''}`,
        item.qtyDisplay,
        item.bought && item.cost > 0 ? formatPeso(item.cost) : '₱ ____________',
        item.notesDisplay || '—'
      ]);

  y = drawDataTable(doc, {
    startY: y,
    headColor: [30, 41, 59],
    fontSize: 8,
    head: [['[ ]', '#', 'Ingredient / Item', 'Qty', 'Price (₱)', 'Notes']],
    body: itemBody,
    columnStyles: {
      0: { halign: 'center', fontStyle: 'bold', cellWidth: 12 },
      1: { halign: 'center', cellWidth: 10 },
      2: { fontStyle: 'bold', cellWidth: 64 },
      3: { halign: 'center', fontStyle: 'bold', cellWidth: 26 },
      4: { halign: 'right', cellWidth: 34 },
      5: { cellWidth: 38 }
    }
  });

  // Extra / Substitute Write-In Section
  y = drawSectionHeader(doc, 'II', 'Extra / Substitute Items (Write-In)', 'For urgent or substitute market buys', y, {
    accentColor: [30, 41, 59]
  });

  y = drawDataTable(doc, {
    startY: y,
    headColor: [71, 85, 105],
    fontSize: 8,
    head: [['[ ]', 'Item Name', 'Qty', 'Price (₱)', 'Notes']],
    body: [1, 2, 3].map(() => ['[ ]', '', '', '₱', '']),
    columnStyles: {
      0: { halign: 'center', cellWidth: 12 },
      1: { cellWidth: 74 },
      2: { cellWidth: 26 },
      3: { halign: 'left', cellWidth: 34 },
      4: { cellWidth: 38 }
    }
  });

  // Tally Summary
  y = ensurePageSpace(doc, y, 36);
  y = drawMetaGrid(doc, [
    ['ITEMS BOUGHT', `${boughtCount > 0 ? boughtCount : '____'} / ${totalCount} (+ ____ extra)`, 'TOTAL CASH SPENT', loggedTotal > 0 && pendingCount === 0 ? formatPeso(loggedTotal) : '₱ ____________________']
  ], y);

  drawSignatureBlock(doc, {
    startY: y + 2,
    signatories: [
      { caption: 'Buyer:', name: buyerName, role: 'Purchasing Officer' },
      { caption: 'Verified / Returned Time:', name: '_______________________', role: 'Time Returned & Received By' }
    ],
    endNote: `Clip to market board • Log actual receipts in system upon return • ${slipNo}`
  });

  const filename = buildPdfFilename('Market-List', getLocalIsoDate());
  return finalizeAndDownloadPdf(doc, {
    filename,
    footerLeft: `MOPH–Manticao • Daily Market List • ${slipNo}`
  });
}

// ---------------------------------------------------------------------------
// 10. Kitchen Staff — Daily Kitchen Prep Sheet
// ---------------------------------------------------------------------------
export async function exportKitchenPrepSheetPdf({
  refNo,
  currentDate,
  printedTime,
  staffName,
  totalPatients,
  shiftStatuses,
  dishes,
  ingredients,
  hasLowStock
}) {
  await authorizePdfExport('kitchen-prep-sheet');

  const { doc, sealDataUrl } = await createHospitalPdf({ orientation: 'portrait' });
  let y = drawLetterhead(doc, sealDataUrl, {
    line5: 'Dietary Kitchen Operations • Daily Prep Sheet',
    accentColor: [194, 65, 12],
    subAccentColor: [234, 88, 12]
  });

  y = drawDocumentTitle(doc, 'Daily Kitchen Prep Sheet', `Reference: ${refNo} • ${currentDate}`, y);

  const shiftSummary = shiftStatuses.map((s) => `${s.label}: ${s.done ? 'Completed' : 'Pending'}`).join('  |  ');
  y = drawMetaGrid(doc, [
    ['DATE & TIME', `${currentDate} • ${printedTime}`, 'PREPARED BY', staffName],
    ['DISPATCHED PATIENTS', `${totalPatients} active inpatient${totalPatients === 1 ? '' : 's'}`, 'SHIFT STATUS', shiftSummary]
  ], y);

  // Section I: Menu Cooking Checklist
  y = drawSectionHeader(doc, 'I', 'Menu Cooking Checklist', `${dishes.length} dish${dishes.length === 1 ? '' : 'es'} for remaining shifts`, y, {
    accentColor: [194, 65, 12]
  });

  const dishBody = dishes.length === 0
    ? [['—', '—', '—', 'All shifts completed or no meals dispatched yet.', '—']]
    : dishes.map((d, idx) => [
        '[ ]',
        String(idx + 1),
        String(d.shift || '').toUpperCase(),
        d.name,
        `${d.servings} serving${d.servings === 1 ? '' : 's'}`
      ]);

  y = drawDataTable(doc, {
    startY: y,
    headColor: [30, 41, 59],
    head: [['[ ]', '#', 'Shift', 'Dish Name', 'Total Servings']],
    body: dishBody,
    columnStyles: {
      0: { halign: 'center', cellWidth: 12 },
      1: { halign: 'center', cellWidth: 11 },
      2: { fontStyle: 'bold', cellWidth: 28 },
      3: { fontStyle: 'bold' },
      4: { halign: 'right', fontStyle: 'bold', cellWidth: 34 }
    }
  });

  // Section II: Ingredient Pull Checklist (Pantry)
  y = drawSectionHeader(doc, 'II', 'Ingredient Pull Checklist (Pantry)', `${ingredients.length} raw ingredient${ingredients.length === 1 ? '' : 's'} needed`, y, {
    accentColor: [194, 65, 12]
  });

  const ingBody = ingredients.length === 0
    ? [['—', '—', 'No ingredients required for remaining shifts.', '—', '—', '—']]
    : ingredients.map((ing, idx) => [
        '[ ]',
        String(idx + 1),
        ing.name,
        `${Number(ing.totalQty || 0).toFixed(2)} ${ing.unit || ''}`.trim(),
        ing.currentStock !== null && ing.currentStock !== undefined
          ? `${Number(ing.currentStock).toFixed(2)} ${ing.unit || ''}`.trim()
          : 'Unlisted',
        ing.isLow ? 'LOW STOCK' : 'In Stock'
      ]);

  y = drawDataTable(doc, {
    startY: y,
    headColor: [30, 41, 59],
    head: [['[ ]', '#', 'Ingredient', 'Quantity Needed', 'Current Stock', 'Stock Status']],
    body: ingBody,
    columnStyles: {
      0: { halign: 'center', cellWidth: 12 },
      1: { halign: 'center', cellWidth: 10 },
      2: { fontStyle: 'bold' },
      3: { halign: 'right', fontStyle: 'bold', cellWidth: 32 },
      4: { halign: 'right', cellWidth: 30 },
      5: { halign: 'center', fontStyle: 'bold', cellWidth: 26 }
    },
    didParseCell(data) {
      if (data.section === 'body' && ingredients[data.row.index]?.isLow) {
        data.cell.styles.fillColor = [254, 242, 242];
        data.cell.styles.textColor = [153, 27, 27];
      }
    }
  });

  if (hasLowStock) {
    drawCalloutBox(
      doc,
      'LOW STOCK NOTICE',
      'Highlighted pantry items will fall at or below their reorder level (or are missing from inventory). Coordinate with the Purchasing Officer for restocking.',
      y,
      {
        bgColor: [254, 242, 242],
        borderColor: [254, 202, 202],
        accentColor: [220, 38, 38],
        textColor: [153, 27, 27]
      }
    );
  }

  const filename = buildPdfFilename('Kitchen-Prep-Sheet', getLocalIsoDate());
  return finalizeAndDownloadPdf(doc, {
    filename,
    footerLeft: `MOPH–Manticao • Daily Kitchen Prep Sheet • ${refNo}`
  });
}

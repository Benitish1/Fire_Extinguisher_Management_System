'use strict';

const PDFDocument = require('pdfkit');

/**
 * Convert an array of plain objects to a CSV string.
 */
function toCsv(rows, columns) {
  if (!rows.length) return (columns || []).join(',') + '\n';
  const cols = columns || Object.keys(rows[0]);
  const escape = (val) => {
    if (val === null || val === undefined) return '';
    const s = String(val).replace(/"/g, '""');
    return /[",\n]/.test(s) ? `"${s}"` : s;
  };
  const header = cols.join(',');
  const lines = rows.map((r) => cols.map((c) => escape(r[c])).join(','));
  return [header, ...lines].join('\n') + '\n';
}

/**
 * Render a dashboard analytics summary to a PDF buffer.
 * @param {object} data - dashboard() output
 * @param {Date} now
 * @returns {Promise<Buffer>}
 */
function dashboardPdf(data, now = new Date()) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 48, size: 'A4' });
    const chunks = [];
    doc.on('data', (c) => chunks.push(c));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    // Header
    doc.fillColor('#e11d48').fontSize(22).text('FEMS', { continued: true });
    doc.fillColor('#111827').fontSize(14).text('  Fire Extinguisher Management — Analytics Report');
    doc.moveDown(0.3);
    doc.fillColor('#6b7280').fontSize(10).text(`Generated: ${now.toISOString().slice(0, 19).replace('T', ' ')}`);
    doc.moveDown(1);

    // Summary cards
    doc.fillColor('#111827').fontSize(13).text('Summary', { underline: true });
    doc.moveDown(0.5);
    doc.fontSize(11).fillColor('#374151');
    const cards = data.cards || {};
    const labelMap = {
      totalCustomers: 'Total Customers',
      activeExtinguishers: 'Active Extinguishers',
      expiringSoon: 'Expiring Soon',
      expiredExtinguishers: 'Expired Extinguishers',
      renewedExtinguishers: 'Renewed Extinguishers',
      replacedExtinguishers: 'Replaced Extinguishers',
      totalExtinguishers: 'Total Extinguishers',
      escalatedCustomers: 'Escalated Cases',
      nonCompliantCustomers: 'Non-compliant Customers',
      totalNotifications: 'Total Notifications',
    };
    Object.entries(labelMap).forEach(([key, label]) => {
      doc.text(`${label}: `, { continued: true }).fillColor('#111827').text(String(cards[key] ?? 0)).fillColor('#374151');
    });

    // Extinguisher status breakdown
    doc.moveDown(1);
    doc.fillColor('#111827').fontSize(13).text('Extinguisher Status Breakdown', { underline: true });
    doc.moveDown(0.5).fontSize(11).fillColor('#374151');
    (data.charts?.extinguisherStatus || []).forEach((row) => {
      doc.text(`${row.name}: ${row.value}`);
    });

    // Inspections
    doc.moveDown(1);
    doc.fillColor('#111827').fontSize(13).text('Inspections & Maintenance', { underline: true });
    doc.moveDown(0.5).fontSize(11).fillColor('#374151');
    doc.text(`Completed: ${data.inspections?.completed ?? 0}`);
    doc.text(`Scheduled: ${data.inspections?.scheduled ?? 0}`);
    doc.text(`Total records: ${data.inspections?.total ?? 0}`);

    doc.moveDown(2);
    doc.fillColor('#9ca3af').fontSize(9).text('This report was generated automatically by the FEMS reporting service.', {
      align: 'center',
    });

    doc.end();
  });
}

module.exports = { toCsv, dashboardPdf };

'use strict';

const { asyncHandler, response } = require('@fems/shared');
const reportService = require('../services/report.service');
const exporters = require('../services/exporters');
const agg = require('../services/aggregator');
const { GeneratedReport } = require('../models');

async function logReport(kind, format, req) {
  try {
    await GeneratedReport.create({
      kind,
      format,
      generatedByUserId: req.user?.id || null,
      generatedByEmail: req.user?.email || null,
    });
  } catch {
    /* non-fatal */
  }
}

const dashboard = asyncHandler(async (req, res) => {
  const data = await reportService.dashboard(req);
  return response.ok(res, { message: 'Dashboard analytics', data });
});

const dashboardPdf = asyncHandler(async (req, res) => {
  const data = await reportService.dashboard(req);
  const buffer = await exporters.dashboardPdf(data, new Date());
  await logReport('DASHBOARD_PDF', 'pdf', req);
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', 'attachment; filename="fems-analytics-report.pdf"');
  return res.send(buffer);
});

const customersCsv = asyncHandler(async (req, res) => {
  const customers = await agg.getCustomers(req);
  const csv = exporters.toCsv(
    customers.map((c) => ({
      id: c.id,
      fullName: c.fullName,
      email: c.email,
      phone: c.phone,
      nationalId: c.nationalId,
      companyName: c.companyName,
      registrationDate: c.registrationDate,
      isCompliant: c.isCompliant,
    })),
    ['id', 'fullName', 'email', 'phone', 'nationalId', 'companyName', 'registrationDate', 'isCompliant']
  );
  await logReport('CUSTOMERS_CSV', 'csv', req);
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="customers.csv"');
  return res.send(csv);
});

const extinguishersCsv = asyncHandler(async (req, res) => {
  const items = await agg.getExtinguishers(req);
  const csv = exporters.toCsv(
    items.map((e) => ({
      id: e.id,
      serialNumber: e.serialNumber,
      type: e.type,
      capacity: e.capacity,
      manufacturer: e.manufacturer,
      customerName: e.customerName,
      purchaseDate: e.purchaseDate,
      expiryDate: e.expiryDate,
      status: e.status,
    })),
    ['id', 'serialNumber', 'type', 'capacity', 'manufacturer', 'customerName', 'purchaseDate', 'expiryDate', 'status']
  );
  await logReport('EXTINGUISHERS_CSV', 'csv', req);
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="extinguishers.csv"');
  return res.send(csv);
});

module.exports = { dashboard, dashboardPdf, customersCsv, extinguishersCsv };

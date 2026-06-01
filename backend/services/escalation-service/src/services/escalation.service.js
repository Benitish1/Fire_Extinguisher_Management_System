'use strict';

const { Op } = require('sequelize');
const { ApiError, pagination, constants } = require('@fems/shared');
const { EscalationCase, EscalationActivity, sequelize } = require('../models');
const { buildPoliceReport } = require('../utils/policeReport');
const clients = require('./clients');
const env = require('../config/env');

const ST = constants.ESCALATION_STATUS;

async function logActivity(caseId, action, actor, note) {
  try {
    await EscalationActivity.create({
      caseId,
      action,
      actorId: actor?.id || null,
      actorEmail: actor?.email || null,
      note: note || null,
    });
  } catch {
    /* non-fatal */
  }
}

function makeCaseNumber(seq) {
  const year = new Date().getFullYear();
  return `ESC-${year}-${String(seq).padStart(5, '0')}`;
}

/**
 * Scan ignored reminders and create/refresh escalation cases for customers
 * over the threshold. Returns a summary.
 */
async function runScan(actor) {
  const ignored = await clients.fetchIgnoredNotifications();

  // Group ignored reminders by customer (meta.customerId), tracking the worst extinguisher.
  const byCustomer = new Map();
  for (const n of ignored) {
    const customerId = n.meta?.customerId || n.recipientId;
    if (!customerId) continue;
    const entry = byCustomer.get(customerId) || { count: 0, extinguisherId: null, serials: new Set() };
    entry.count += 1;
    if (n.relatedType === 'extinguisher' && n.relatedId) {
      entry.extinguisherId = n.relatedId;
      if (n.meta?.serialNumber) entry.serials.add(n.meta.serialNumber);
    }
    byCustomer.set(customerId, entry);
  }

  let created = 0;
  let updated = 0;

  for (const [customerId, info] of byCustomer.entries()) {
    if (info.count < env.ESCALATION_THRESHOLD) continue;

    let kase = await EscalationCase.findOne({
      where: { customerId, status: { [Op.ne]: ST.RESOLVED } },
    });

    const customer = await clients.getCustomer(customerId);

    if (!kase) {
      const count = await EscalationCase.count();
      kase = await EscalationCase.create({
        caseNumber: makeCaseNumber(count + 1),
        customerId,
        customerName: customer?.fullName || customer?.companyName || null,
        customerEmail: customer?.email || null,
        extinguisherId: info.extinguisherId,
        extinguisherSerial: [...info.serials][0] || null,
        ignoredCount: info.count,
        reason: `Customer ignored ${info.count} expiry reminder(s) without renewing or scheduling maintenance.`,
        status: ST.OPEN,
      });
      created += 1;
      await logActivity(kase.id, 'CREATED', actor, 'Auto-created by escalation scan');
      await clients.setCustomerCompliance(customerId, false);
      await clients.notifyAdmins({
        subject: `New escalation: ${kase.caseNumber}`,
        body: `Customer ${kase.customerName || customerId} has ignored ${info.count} reminder(s) and is now non-compliant.`,
        relatedId: kase.id,
      });
    } else {
      kase.ignoredCount = info.count;
      await kase.save();
      updated += 1;
    }
  }

  return { ignoredFound: ignored.length, customers: byCustomer.size, created, updated };
}

async function list(query) {
  const { limit, offset, order, page } = pagination.getPagination(query);
  const where = {};
  if (query.status) where.status = query.status;
  if (query.customerId) where.customerId = query.customerId;
  if (query.search) {
    where[Op.or] = [
      { caseNumber: { [Op.iLike]: `%${query.search}%` } },
      { customerName: { [Op.iLike]: `%${query.search}%` } },
      { extinguisherSerial: { [Op.iLike]: `%${query.search}%` } },
    ];
  }
  const { rows, count } = await EscalationCase.findAndCountAll({ where, limit, offset, order });
  return { items: rows, meta: pagination.buildMeta({ count, page, limit }) };
}

async function getById(id) {
  const kase = await EscalationCase.findByPk(id, {
    include: [{ model: EscalationActivity, as: 'activities', separate: true, order: [['created_at', 'DESC']] }],
  });
  if (!kase) throw ApiError.notFound('Escalation case not found');
  return kase;
}

/** Manually create an escalation case (employee "Escalate ignored cases"). */
async function createManual(payload, actor) {
  const count = await EscalationCase.count();
  const kase = await EscalationCase.create({
    caseNumber: makeCaseNumber(count + 1),
    customerId: payload.customerId,
    customerName: payload.customerName || null,
    customerEmail: payload.customerEmail || null,
    extinguisherId: payload.extinguisherId || null,
    extinguisherSerial: payload.extinguisherSerial || null,
    ignoredCount: payload.ignoredCount || 0,
    reason: payload.reason,
    status: ST.OPEN,
  });
  await logActivity(kase.id, 'CREATED', actor, 'Manually escalated');
  await clients.setCustomerCompliance(payload.customerId, false);
  await clients.notifyAdmins({
    subject: `New escalation: ${kase.caseNumber}`,
    body: `Manual escalation raised for ${kase.customerName || kase.customerId}.`,
    relatedId: kase.id,
  });
  return kase;
}

/** Generate (or regenerate) the police report for a case. */
async function generatePoliceReport(id, actor) {
  const kase = await EscalationCase.findByPk(id);
  if (!kase) throw ApiError.notFound('Escalation case not found');
  kase.policeReportRef = kase.policeReportRef || `FEMS-PR-${kase.caseNumber}`;
  kase.policeReportBody = buildPoliceReport(kase);
  kase.reportDate = new Date();
  kase.reportStatus = 'FILED';
  kase.status = ST.REPORTED;
  await kase.save();
  await logActivity(kase.id, 'POLICE_REPORT', actor, `Police report ${kase.policeReportRef} filed`);
  await clients.notifyAdmins({
    subject: `Police report filed: ${kase.caseNumber}`,
    body: `A non-compliance police report (${kase.policeReportRef}) was filed for ${kase.customerName || kase.customerId}.`,
    relatedId: kase.id,
  });
  return kase;
}

async function updateStatus(id, status, note, actor) {
  const kase = await EscalationCase.findByPk(id);
  if (!kase) throw ApiError.notFound('Escalation case not found');
  kase.status = status;
  if (status === ST.RESOLVED) {
    kase.resolvedAt = new Date();
    await clients.setCustomerCompliance(kase.customerId, true);
  }
  await kase.save();
  await logActivity(kase.id, `STATUS_${status}`, actor, note);
  return kase;
}

async function addNote(id, note, actor) {
  const kase = await EscalationCase.findByPk(id);
  if (!kase) throw ApiError.notFound('Escalation case not found');
  await logActivity(kase.id, 'NOTE', actor, note);
  return { id, note };
}

async function stats() {
  const byStatus = await EscalationCase.findAll({
    attributes: ['status', [sequelize.fn('COUNT', sequelize.col('id')), 'count']],
    group: ['status'],
    raw: true,
  });
  const total = await EscalationCase.count();
  return {
    total,
    byStatus: byStatus.reduce((a, r) => ({ ...a, [r.status]: Number(r.count) }), {}),
  };
}

module.exports = {
  runScan,
  list,
  getById,
  createManual,
  generatePoliceReport,
  updateStatus,
  addNote,
  stats,
};

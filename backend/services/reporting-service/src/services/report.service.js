'use strict';

const { constants } = require('@fems/shared');
const agg = require('./aggregator');

const S = constants.EXTINGUISHER_STATUS;

function monthKey(dateStr) {
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return null;
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

/** Last `n` month keys (oldest → newest), based on a provided reference date. */
function lastMonths(n, refDate) {
  const keys = [];
  const d = new Date(refDate);
  d.setDate(1);
  for (let i = n - 1; i >= 0; i -= 1) {
    const m = new Date(d.getFullYear(), d.getMonth() - i, 1);
    keys.push(`${m.getFullYear()}-${String(m.getMonth() + 1).padStart(2, '0')}`);
  }
  return keys;
}

function bucketByMonth(items, dateField, months) {
  const counts = Object.fromEntries(months.map((m) => [m, 0]));
  for (const it of items) {
    const key = monthKey(it[dateField]);
    if (key && key in counts) counts[key] += 1;
  }
  return months.map((m) => ({ month: m, count: counts[m] }));
}

/**
 * Build the full analytics dashboard payload.
 * @param {import('express').Request} req - forwarded for downstream auth
 * @param {Date} now - reference "today" (passed in; scripts can't call Date.now in workflows, but services can)
 */
async function dashboard(req, now = new Date()) {
  const [summary, customers, extinguishers, notifStats, escStats, maintenance] = await Promise.all([
    agg.getExtinguisherSummary(req),
    agg.getCustomers(req),
    agg.getExtinguishers(req),
    agg.getNotificationStats(req),
    agg.getEscalationStats(req),
    agg.getMaintenanceRecords(req),
  ]);

  const months = lastMonths(6, now);

  const statusCounts = {
    [S.ACTIVE]: summary[S.ACTIVE] || 0,
    [S.EXPIRING_SOON]: summary[S.EXPIRING_SOON] || 0,
    [S.EXPIRED]: summary[S.EXPIRED] || 0,
    [S.RENEWED]: summary[S.RENEWED] || 0,
    [S.REPLACED]: summary[S.REPLACED] || 0,
    [S.REPORTED]: summary[S.REPORTED] || 0,
  };
  const totalExtinguishers = Object.values(statusCounts).reduce((a, b) => a + b, 0);

  const inspectionsCompleted = maintenance.filter((m) => m.status === 'COMPLETED').length;
  const inspectionsScheduled = maintenance.filter((m) => m.status === 'SCHEDULED').length;

  return {
    cards: {
      totalCustomers: customers.length,
      activeExtinguishers: statusCounts[S.ACTIVE],
      expiringSoon: statusCounts[S.EXPIRING_SOON],
      expiredExtinguishers: statusCounts[S.EXPIRED],
      renewedExtinguishers: statusCounts[S.RENEWED],
      replacedExtinguishers: statusCounts[S.REPLACED],
      totalExtinguishers,
      escalatedCustomers: escStats.total || 0,
      nonCompliantCustomers: customers.filter((c) => c.isCompliant === false).length,
      totalNotifications: notifStats.total || 0,
    },
    charts: {
      extinguisherStatus: Object.entries(statusCounts).map(([name, value]) => ({ name, value })),
      customerGrowth: bucketByMonth(customers, 'registrationDate', months),
      monthlyRegistrations: bucketByMonth(customers, 'createdAt', months),
      expiryTrend: bucketByMonth(
        extinguishers.filter((e) => e.expiryDate),
        'expiryDate',
        months
      ),
      renewalTrend: bucketByMonth(
        extinguishers.filter((e) => e.status === S.RENEWED),
        'updatedAt',
        months
      ),
      notificationsByStatus: Object.entries(notifStats.byStatus || {}).map(([name, value]) => ({ name, value })),
      escalationsByStatus: Object.entries(escStats.byStatus || {}).map(([name, value]) => ({ name, value })),
    },
    inspections: {
      completed: inspectionsCompleted,
      scheduled: inspectionsScheduled,
      total: maintenance.length,
    },
    notifications: notifStats,
    escalations: escStats,
  };
}

module.exports = { dashboard, lastMonths };

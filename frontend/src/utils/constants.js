export const ROLES = { ADMIN: 'ADMIN', EMPLOYEE: 'EMPLOYEE', CUSTOMER: 'CUSTOMER' };

export const EXT_STATUS = {
  ACTIVE: 'Active',
  EXPIRING_SOON: 'Expiring Soon',
  EXPIRED: 'Expired',
  RENEWED: 'Renewed',
  REPLACED: 'Replaced',
  REPORTED: 'Reported',
};

// Tailwind classes per extinguisher status badge.
export const STATUS_STYLES = {
  Active: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300',
  'Expiring Soon': 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300',
  Expired: 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300',
  Renewed: 'bg-sky-100 text-sky-700 dark:bg-sky-900/40 dark:text-sky-300',
  Replaced: 'bg-violet-100 text-violet-700 dark:bg-violet-900/40 dark:text-violet-300',
  Reported: 'bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300',
};

export const CHART_COLORS = ['#e11d48', '#f59e0b', '#10b981', '#0ea5e9', '#8b5cf6', '#64748b'];

// Chart segment color per extinguisher status — green = healthy, red = expired.
export const EXT_STATUS_COLORS = {
  Active: '#10b981', // emerald — healthy
  'Expiring Soon': '#f59e0b', // amber — warning
  Expired: '#ef4444', // red — critical
  Renewed: '#0ea5e9', // sky
  Replaced: '#8b5cf6', // violet
  Reported: '#64748b', // slate
};

export const ROLE_HOME = {
  ADMIN: '/admin',
  EMPLOYEE: '/employee',
  CUSTOMER: '/customer',
};

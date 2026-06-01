export function formatDate(value) {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}

export function formatDateTime(value) {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function daysUntil(value) {
  if (!value) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(value);
  target.setHours(0, 0, 0, 0);
  return Math.round((target - today) / (1000 * 60 * 60 * 24));
}

/**
 * Pull a human-friendly message out of an axios error. When the API returns
 * field-level validation details (e.g. password rules), surface the first one
 * so the user sees *why* it failed instead of a vague "Validation failed".
 */
export function errorMessage(err, fallback = 'Something went wrong') {
  const data = err?.response?.data;
  const details = data?.errors;
  if (Array.isArray(details) && details.length) {
    const first = details[0];
    const detail = typeof first === 'string' ? first : first?.message;
    if (detail) return data.message ? `${data.message}: ${detail}` : detail;
  }
  return data?.message || err?.message || fallback;
}

export function initials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');
}

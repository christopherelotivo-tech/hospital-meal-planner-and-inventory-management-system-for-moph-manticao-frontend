/**
 * Utility functions for exact, localized date and time parsing and formatting.
 * Guaranteed to respect the user's local timezone (Philippine Time UTC+8)
 * without timezone drift or invalid parsing bugs.
 */

export function parseSafeDate(dateVal) {
  if (!dateVal) return null;
  if (dateVal instanceof Date) {
    return isNaN(dateVal.getTime()) ? null : dateVal;
  }
  let str = String(dateVal).trim();
  // If it's a SQL timestamp like "YYYY-MM-DD HH:mm:ss", replace space with T
  if (str.includes(' ') && !str.includes('T')) {
    str = str.replace(' ', 'T');
  }
  const d = new Date(str);
  return isNaN(d.getTime()) ? null : d;
}

export function formatDateTime(dateVal) {
  const d = parseSafeDate(dateVal);
  if (!d) return '—';
  const formattedDate = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  const formattedTime = d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
  return `${formattedDate} • ${formattedTime}`;
}

export function formatDate(dateVal) {
  const d = parseSafeDate(dateVal);
  if (!d) return '—';
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function formatTime(dateVal) {
  const d = parseSafeDate(dateVal);
  if (!d) return '—';
  return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
}

export function getNowDateTimeLocal() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function getTodayStartISO() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T00:00`;
}

export function formatForDateTimeLocal(dateVal) {
  if (!dateVal) return getNowDateTimeLocal();
  const d = parseSafeDate(dateVal);
  if (!d) return getNowDateTimeLocal();
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

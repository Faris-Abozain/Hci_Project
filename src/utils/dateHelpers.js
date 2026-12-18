// ---------------------------------------------------------------------------
// Date helpers – every due date is stored as a plain "YYYY-MM-DD" string so
// that it never shifts because of time zones. These helpers always work with
// local calendar days.
// ---------------------------------------------------------------------------

const DAY_MS = 24 * 60 * 60 * 1000;
const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** Returns a new Date set to local midnight of the given date. */
export function startOfDay(value = new Date()) {
  const date = new Date(value);
  date.setHours(0, 0, 0, 0);
  return date;
}

/**
 * Parses "YYYY-MM-DD" (or any date/ISO string) into a local-midnight Date.
 * Returns null for empty or invalid input.
 */
export function parseDateOnly(value) {
  if (value === null || value === undefined || value === '') return null;
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : startOfDay(value);
  }
  const text = String(value).trim();
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(text);
  if (match) {
    const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
    return Number.isNaN(date.getTime()) ? null : date;
  }
  const parsed = new Date(text);
  return Number.isNaN(parsed.getTime()) ? null : startOfDay(parsed);
}

/** Formats a Date (or parseable value) as "YYYY-MM-DD" in local time. */
export function toDateInputValue(value = new Date()) {
  const date = parseDateOnly(value) ?? startOfDay(new Date());
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function addDays(value, amount) {
  const base = parseDateOnly(value) ?? startOfDay(new Date());
  const next = new Date(base);
  next.setDate(next.getDate() + amount);
  return next;
}

/** Whole calendar days from today until `value` (negative = overdue). */
export function daysUntil(value, from = new Date()) {
  const target = parseDateOnly(value);
  if (!target) return null;
  return Math.round((target.getTime() - startOfDay(from).getTime()) / DAY_MS);
}

/** "Dec 22" – adds the year only when it differs from the current year. */
export function formatDate(value, { year = false, weekday = false } = {}) {
  const date = parseDateOnly(value);
  if (!date) return 'No date';
  const showYear = year || date.getFullYear() !== new Date().getFullYear();
  const options = { month: 'short', day: 'numeric' };
  if (showYear) options.year = 'numeric';
  if (weekday) options.weekday = 'short';
  return new Intl.DateTimeFormat('en-US', options).format(date);
}

export function formatLongDate(value) {
  const date = parseDateOnly(value);
  if (!date) return 'No date';
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(date);
}

/** "Dec 18, 2026, 2:20 PM" from an ISO timestamp. */
export function formatDateTime(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
}

/** "just now", "5 min ago", "3 hours ago", "yesterday", "4 days ago", "Dec 2". */
export function formatRelativeTime(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  const diff = Date.now() - date.getTime();
  const minute = 60 * 1000;
  const hour = 60 * minute;
  const day = 24 * hour;
  if (diff < minute) return 'just now';
  if (diff < hour) return `${Math.floor(diff / minute)} min ago`;
  if (diff < day) {
    const hours = Math.floor(diff / hour);
    return `${hours} hour${hours === 1 ? '' : 's'} ago`;
  }
  if (diff < 2 * day) return 'yesterday';
  if (diff < 7 * day) return `${Math.floor(diff / day)} days ago`;
  return formatDate(date);
}

export function formatMonthShort(date) {
  return MONTHS_SHORT[date.getMonth()];
}

/** "Friday, December 18, 2026" for the dashboard hero. */
export function getTodayLabel(date = new Date()) {
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

/**
 * Human friendly deadline description used by badges/chips all over the app.
 * tone: 'danger' | 'warning' | 'neutral' | 'muted'
 */
export function getDueMeta(dueDate, status = 'todo') {
  const days = daysUntil(dueDate);
  if (days === null) {
    return { label: 'No due date', tone: 'muted', days: null, longLabel: 'No due date' };
  }
  const longDate = formatDate(dueDate, { year: true });
  if (status === 'completed') {
    return { label: formatDate(dueDate), tone: 'muted', days, longLabel: `Due ${longDate}` };
  }
  if (days < 0) {
    const overdue = Math.abs(days);
    return {
      label: `${overdue} day${overdue === 1 ? '' : 's'} overdue`,
      tone: 'danger',
      days,
      longLabel: `Overdue by ${overdue} day${overdue === 1 ? '' : 's'} · ${longDate}`,
    };
  }
  if (days === 0) {
    return { label: 'Due today', tone: 'danger', days, longLabel: `Due today · ${longDate}` };
  }
  if (days === 1) {
    return { label: 'Due tomorrow', tone: 'warning', days, longLabel: `Due tomorrow · ${longDate}` };
  }
  if (days <= 3) {
    return { label: `Due in ${days} days`, tone: 'warning', days, longLabel: `Due in ${days} days · ${longDate}` };
  }
  return { label: formatDate(dueDate), tone: 'neutral', days, longLabel: `Due ${longDate}` };
}

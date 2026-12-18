// ---------------------------------------------------------------------------
// Small presentation formatters
// ---------------------------------------------------------------------------

import { COURSE_COLORS } from './constants';

/** "Omar Khaled" -> "OK", "Omar" -> "OM", "" -> "?" */
export function getInitials(name = '', max = 2) {
  const words = String(name).trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return '?';
  if (words.length === 1) return words[0].slice(0, max).toUpperCase();
  return words
    .slice(0, max)
    .map((word) => word[0])
    .join('')
    .toUpperCase();
}

/** pluralize(1, 'task') -> "1 task"; pluralize(3, 'task') -> "3 tasks" */
export function pluralize(count, singular, plural) {
  const word = Math.abs(count) === 1 ? singular : plural ?? `${singular}s`;
  return `${count} ${word}`;
}

/** Deterministic colour pair for a course, derived from its id. */
export function getCourseColor(id) {
  const numeric = Number(id);
  let index;
  if (Number.isFinite(numeric)) {
    index = Math.abs(Math.trunc(numeric) - 1);
  } else {
    index = String(id ?? '')
      .split('')
      .reduce((total, char) => total + char.charCodeAt(0), 0);
  }
  return COURSE_COLORS[index % COURSE_COLORS.length];
}

/** 2–3 letter monogram for a course tile, e.g. "CS201" -> "CS". */
export function getMonogram(course = {}) {
  const letters = String(course.code ?? '')
    .replace(/[^A-Za-z]/g, '')
    .toUpperCase();
  if (letters) return letters.slice(0, 3);
  return getInitials(course.name ?? '', 2);
}

/** Shortens long text for compact previews. */
export function clampText(text = '', max = 120) {
  const value = String(text).trim();
  if (value.length <= max) return value;
  return `${value.slice(0, Math.max(0, max - 1)).trimEnd()}…`;
}

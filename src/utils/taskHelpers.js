// ---------------------------------------------------------------------------
// Task & course selectors – pure functions so they are easy to reuse and test.
// Every dashboard statistic, filter and sort is derived through these helpers.
// ---------------------------------------------------------------------------

import { PRIORITY_META, STATUS_META } from './constants';
import { daysUntil, parseDateOnly } from './dateHelpers';

export function normalizeText(value) {
  return String(value ?? '').trim().toLowerCase();
}

function statusOf(task) {
  return STATUS_META[task?.status] ? task.status : 'todo';
}

function priorityWeight(task) {
  return PRIORITY_META[task?.priority]?.weight ?? 0;
}

function dueTime(task) {
  const date = parseDateOnly(task?.dueDate);
  return date ? date.getTime() : Number.POSITIVE_INFINITY;
}

function timeOf(value) {
  if (!value) return 0;
  const time = new Date(value).getTime();
  return Number.isNaN(time) ? 0 : time;
}

function titleCompare(a, b) {
  return String(a?.title ?? '').localeCompare(String(b?.title ?? ''), 'en', { sensitivity: 'base' });
}

function tieBreak(a, b) {
  return priorityWeight(b) - priorityWeight(a) || titleCompare(a, b);
}

const comparators = {
  'dueDate-asc': (a, b) => {
    const ta = dueTime(a);
    const tb = dueTime(b);
    if (ta === tb) return tieBreak(a, b);
    return ta < tb ? -1 : 1;
  },
  'dueDate-desc': (a, b) => {
    const ta = dueTime(a);
    const tb = dueTime(b);
    if (ta === tb) return tieBreak(a, b);
    return ta > tb ? -1 : 1;
  },
  'priority-desc': (a, b) => priorityWeight(b) - priorityWeight(a) || comparators['dueDate-asc'](a, b),
  'priority-asc': (a, b) => priorityWeight(a) - priorityWeight(b) || comparators['dueDate-asc'](a, b),
  'updated-desc': (a, b) => timeOf(b.updatedAt) - timeOf(a.updatedAt) || titleCompare(a, b),
  'title-asc': (a, b) => titleCompare(a, b) || comparators['dueDate-asc'](a, b),
};

/**
 * Aggregated numbers for the dashboard.
 * `pending` = To Do + In Progress, `dueThisWeek` = incomplete tasks due today…+7 days.
 */
export function computeStats(courses = [], tasks = []) {
  const counts = { todo: 0, in_progress: 0, completed: 0 };
  let overdue = 0;
  let dueToday = 0;
  let dueThisWeek = 0;

  for (const task of tasks) {
    const status = statusOf(task);
    counts[status] += 1;
    if (status === 'completed') continue;
    const days = daysUntil(task.dueDate);
    if (days === null) continue;
    if (days < 0) overdue += 1;
    if (days === 0) dueToday += 1;
    if (days >= 0 && days <= 7) dueThisWeek += 1;
  }

  const totalTasks = tasks.length;
  const pending = counts.todo + counts.in_progress;

  return {
    totalCourses: courses.length,
    totalTasks,
    todo: counts.todo,
    inProgress: counts.in_progress,
    completed: counts.completed,
    pending,
    overdue,
    dueToday,
    dueThisWeek,
    completionRate: totalTasks ? Math.round((counts.completed / totalTasks) * 100) : 0,
  };
}

/** Statistics for a single course (tasks are matched by courseId). */
export function getCourseStats(courseId, tasks = []) {
  const related = tasks.filter((task) => String(task.courseId) === String(courseId));
  const stats = computeStats([], related);
  return {
    total: related.length,
    todo: stats.todo,
    inProgress: stats.inProgress,
    completed: stats.completed,
    pending: stats.pending,
    overdue: stats.overdue,
    completionRate: stats.completionRate,
  };
}

export function getTasksByCourse(tasks = [], courseId) {
  return tasks.filter((task) => String(task.courseId) === String(courseId));
}

/**
 * Applies the search + status + priority + course filters together.
 * `q` matches the task title (case-insensitive).
 */
export function filterTasks(tasks = [], filters = {}) {
  const query = normalizeText(filters.q);
  const status = filters.status ?? 'all';
  const priority = filters.priority ?? 'all';
  const courseId = filters.courseId ?? 'all';

  return tasks.filter((task) => {
    if (query && !normalizeText(task.title).includes(query)) return false;
    if (status !== 'all' && task.status !== status) return false;
    if (priority !== 'all' && task.priority !== priority) return false;
    if (courseId !== 'all' && String(task.courseId) !== String(courseId)) return false;
    return true;
  });
}

/** Returns a new, stably sorted array (original array is never mutated). */
export function sortTasks(tasks = [], sortKey = 'dueDate-asc') {
  const comparator = comparators[sortKey] ?? comparators['dueDate-asc'];
  return [...tasks].sort(comparator);
}

/** Incomplete tasks with a due date, soonest first (used by "Upcoming deadlines"). */
export function getUpcomingTasks(tasks = [], limit = 5) {
  return tasks
    .filter((task) => task.status !== 'completed' && parseDateOnly(task.dueDate))
    .sort((a, b) => {
      const ta = dueTime(a);
      const tb = dueTime(b);
      return ta - tb || priorityWeight(b) - priorityWeight(a) || titleCompare(a, b);
    })
    .slice(0, limit);
}

/** Most recently updated tasks first (used by "Recently updated"). */
export function getRecentlyUpdatedTasks(tasks = [], limit = 5) {
  return sortTasks(tasks, 'updated-desc').slice(0, limit);
}

export function sortCoursesByName(courses = []) {
  return [...courses].sort((a, b) =>
    String(a?.name ?? '').localeCompare(String(b?.name ?? ''), 'en', { sensitivity: 'base' }),
  );
}

/** How many filters (search, status, priority, course) differ from their defaults. */
export function countActiveFilters(filters = {}) {
  let count = 0;
  if (normalizeText(filters.q)) count += 1;
  if (filters.status && filters.status !== 'all') count += 1;
  if (filters.priority && filters.priority !== 'all') count += 1;
  if (filters.courseId && filters.courseId !== 'all') count += 1;
  return count;
}

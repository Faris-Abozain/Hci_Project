// ---------------------------------------------------------------------------
// Campus Flow – shared constants and metadata maps
// ---------------------------------------------------------------------------

export const THEME_STORAGE_KEY = 'campusflow:theme';
export const SIDEBAR_STORAGE_KEY = 'campusflow:sidebar-collapsed';
export const READ_NOTIFICATIONS_KEY = 'campusflow:read-notifications';

/** Task statuses. Keys are the values stored by the API (db.json). */
export const STATUS_META = {
  todo: { value: 'todo', label: 'To Do', tone: 'slate', hint: 'Not started yet' },
  in_progress: { value: 'in_progress', label: 'In Progress', tone: 'blue', hint: 'Currently working on it' },
  completed: { value: 'completed', label: 'Completed', tone: 'green', hint: 'Finished' },
};
export const STATUS_VALUES = ['todo', 'in_progress', 'completed'];

/** Task priorities. `weight` is used for sorting (high first). */
export const PRIORITY_META = {
  high: { value: 'high', label: 'High', tone: 'red', weight: 3 },
  medium: { value: 'medium', label: 'Medium', tone: 'amber', weight: 2 },
  low: { value: 'low', label: 'Low', tone: 'sky', weight: 1 },
};
export const PRIORITY_VALUES = ['high', 'medium', 'low'];

export function getStatusMeta(status) {
  return STATUS_META[status] ?? STATUS_META.todo;
}

export function getPriorityMeta(priority) {
  return PRIORITY_META[priority] ?? PRIORITY_META.medium;
}

/** Options offered by the "Sort by" control on the Tasks page. */
export const SORT_OPTIONS = [
  { value: 'dueDate-asc', label: 'Due date · soonest first', shortLabel: 'Due date ↑' },
  { value: 'dueDate-desc', label: 'Due date · latest first', shortLabel: 'Due date ↓' },
  { value: 'priority-desc', label: 'Priority · high to low', shortLabel: 'Priority ↓' },
  { value: 'priority-asc', label: 'Priority · low to high', shortLabel: 'Priority ↑' },
  { value: 'updated-desc', label: 'Recently updated', shortLabel: 'Updated' },
  { value: 'title-asc', label: 'Title · A to Z', shortLabel: 'Title A–Z' },
];
export const DEFAULT_SORT = 'dueDate-asc';
export const SORT_VALUES = SORT_OPTIONS.map((option) => option.value);

/** Neutral values for every task filter (used by "Clear filters"). */
export const FILTER_DEFAULTS = {
  q: '',
  status: 'all',
  priority: 'all',
  courseId: 'all',
  sort: DEFAULT_SORT,
};

/** URL query parameter used for each filter key. */
export const FILTER_PARAMS = {
  q: 'q',
  status: 'status',
  priority: 'priority',
  courseId: 'course',
  sort: 'sort',
};

/** Gradient swatches a student can pick for their profile avatar. */
export const AVATAR_COLORS = [
  { id: 'indigo', label: 'Indigo', gradient: 'linear-gradient(135deg, #5b5bd6, #8b5cf6)' },
  { id: 'violet', label: 'Violet', gradient: 'linear-gradient(135deg, #7c3aed, #c026d3)' },
  { id: 'rose', label: 'Rose', gradient: 'linear-gradient(135deg, #e11d48, #fb7185)' },
  { id: 'amber', label: 'Amber', gradient: 'linear-gradient(135deg, #d97706, #f59e0b)' },
  { id: 'emerald', label: 'Emerald', gradient: 'linear-gradient(135deg, #059669, #10b981)' },
  { id: 'sky', label: 'Sky', gradient: 'linear-gradient(135deg, #0284c7, #0ea5e9)' },
];

/** Colour pairs used for course monograms. Indexed by course id. */
export const COURSE_COLORS = [
  { name: 'indigo', from: '#5b5bd6', to: '#8b5cf6' },
  { name: 'sky', from: '#0284c7', to: '#6366f1' },
  { name: 'emerald', from: '#059669', to: '#14b8a6' },
  { name: 'amber', from: '#d97706', to: '#f97316' },
  { name: 'rose', from: '#e11d48', to: '#ec4899' },
  { name: 'violet', from: '#7c3aed', to: '#d946ef' },
  { name: 'teal', from: '#0d9488', to: '#0ea5e9' },
  { name: 'blue', from: '#2563eb', to: '#6366f1' },
];

export const STUDY_YEARS = ['1st Year', '2nd Year', '3rd Year', '4th Year', '5th Year', 'Postgraduate'];

/** Fallback profile written to the API if the `profile` resource is empty. */
export const DEFAULT_PROFILE = {
  name: 'New Student',
  email: 'student@campusflow.app',
  university: '',
  major: 'Undeclared',
  year: '1st Year',
  bio: '',
  avatarColor: 'indigo',
  theme: 'light',
  joinedAt: new Date().toISOString(),
};

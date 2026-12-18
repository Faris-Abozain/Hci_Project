// ---------------------------------------------------------------------------
// Deadline notifications for the topbar bell. They are derived from real task
// data (overdue / due today / due within 3 days), so they always stay in sync.
// ---------------------------------------------------------------------------

import { getPriorityMeta } from './constants';
import { daysUntil } from './dateHelpers';

/**
 * Each item: { key, type: 'overdue'|'today'|'soon', tone, title, message, to, days }
 * `key` changes when the due date changes, so a rescheduled task notifies again.
 */
export function buildNotifications(tasks = []) {
  const items = [];

  for (const task of tasks) {
    if (task.status === 'completed') continue;
    const days = daysUntil(task.dueDate);
    if (days === null) continue;
    const priority = getPriorityMeta(task.priority).label.toLowerCase();
    const to = `/tasks/${task.id}`;

    if (days < 0) {
      const overdue = Math.abs(days);
      items.push({
        key: `overdue:${task.id}:${task.dueDate}`,
        type: 'overdue',
        tone: 'red',
        title: task.title,
        message: `${overdue} day${overdue === 1 ? '' : 's'} overdue · ${priority} priority`,
        to,
        days,
      });
    } else if (days === 0) {
      items.push({
        key: `today:${task.id}:${task.dueDate}`,
        type: 'today',
        tone: 'amber',
        title: task.title,
        message: `Due today · ${priority} priority`,
        to,
        days,
      });
    } else if (days <= 3) {
      items.push({
        key: `soon:${task.id}:${task.dueDate}`,
        type: 'soon',
        tone: 'blue',
        title: task.title,
        message: `${days === 1 ? 'Due tomorrow' : `Due in ${days} days`} · ${priority} priority`,
        to,
        days,
      });
    }
  }

  return items.sort((a, b) => a.days - b.days || a.title.localeCompare(b.title));
}

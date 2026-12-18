import { Link } from 'react-router-dom';
import { CalendarDays, Pencil, Trash2 } from 'lucide-react';
import IconButton from '../common/IconButton';
import PriorityBadge from '../common/PriorityBadge';
import StatusSelect from './StatusSelect';
import { getPriorityMeta } from '../../utils/constants';
import { getDueMeta } from '../../utils/dateHelpers';
import { getCourseColor } from '../../utils/format';

/**
 * Task row used on the Tasks page and on the Course details page.
 *  - colour stripe + badge communicate priority
 *  - StatusSelect updates the status without leaving the list
 */
export default function TaskItem({ task, course, onEdit, onDelete, onStatusChange, busy = false }) {
  const due = getDueMeta(task.dueDate, task.status);
  const priority = getPriorityMeta(task.priority);
  const completed = task.status === 'completed';

  return (
    <li
      className={`task-item ${completed ? 'is-completed' : ''}`.trim()}
      data-priority={priority.value}
    >
      <span
        className={`task-item__stripe task-item__stripe--${priority.value}`}
        title={`${priority.label} priority`}
        aria-hidden="true"
      />

      <div className="task-item__main">
        <div className="task-item__title-row">
          <Link to={`/tasks/${task.id}`} className="task-item__title">
            {task.title}
          </Link>
        </div>

        {task.description && <p className="task-item__desc">{task.description}</p>}

        <div className="task-item__meta">
          {course ? (
            <Link to={`/courses/${course.id}`} className="chip chip--course">
              <span
                className="chip__dot"
                style={{ background: getCourseColor(course.id).from }}
                aria-hidden="true"
              />
              {course.code}
            </Link>
          ) : (
            <span className="chip chip--muted">No course</span>
          )}

          <span className={`due due--${due.tone}`} title={due.longLabel}>
            <CalendarDays size={13} aria-hidden="true" />
            {due.label}
          </span>
        </div>
      </div>

      <div className="task-item__side">
        <PriorityBadge priority={task.priority} size="sm" />
        <StatusSelect
          value={task.status}
          onChange={(status) => onStatusChange(task, status)}
          disabled={busy}
          size="sm"
          label={`Status for ${task.title}`}
        />
        <div className="task-item__actions">
          <IconButton icon={Pencil} label={`Edit ${task.title}`} size="sm" onClick={() => onEdit(task)} />
          <IconButton
            icon={Trash2}
            label={`Delete ${task.title}`}
            size="sm"
            variant="danger"
            onClick={() => onDelete(task)}
          />
        </div>
      </div>
    </li>
  );
}

import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Circle, CircleDot, History } from 'lucide-react';
import EmptyState from '../common/EmptyState';
import StatusBadge from '../common/StatusBadge';
import { formatRelativeTime } from '../../utils/dateHelpers';
import { getRecentlyUpdatedTasks } from '../../utils/taskHelpers';

const STATUS_ICONS = { todo: Circle, in_progress: CircleDot, completed: CheckCircle2 };

/** The five most recently updated tasks, newest first. */
export default function RecentTasks({ tasks, courseById, limit = 5 }) {
  const items = useMemo(() => getRecentlyUpdatedTasks(tasks, limit), [tasks, limit]);

  return (
    <section className="card recent-card" aria-labelledby="recent-title">
      <header className="card__header">
        <div>
          <h2 className="card__title" id="recent-title">
            Recently updated
          </h2>
          <p className="card__subtitle">The tasks you touched last</p>
        </div>
        <Link to="/tasks" className="link-btn">
          All tasks
          <ArrowRight size={14} aria-hidden="true" />
        </Link>
      </header>

      {items.length === 0 ? (
        <EmptyState
          compact
          icon={History}
          title="No activity yet"
          description="Tasks you create or update will show up here."
        />
      ) : (
        <ul className="recent-list">
          {items.map((task) => {
            const Icon = STATUS_ICONS[task.status] ?? Circle;
            const course = courseById.get(String(task.courseId));
            return (
              <li key={task.id} className="recent-item">
                <span className={`recent-item__icon recent-item__icon--${task.status}`} aria-hidden="true">
                  <Icon size={16} strokeWidth={2.2} />
                </span>
                <div className="recent-item__main">
                  <Link to={`/tasks/${task.id}`} className="recent-item__title">
                    {task.title}
                  </Link>
                  <span className="recent-item__meta">
                    {course ? course.code : 'No course'} · Updated {formatRelativeTime(task.updatedAt)}
                  </span>
                </div>
                <StatusBadge status={task.status} size="sm" />
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

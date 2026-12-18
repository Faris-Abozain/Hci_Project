import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, PartyPopper, Plus } from 'lucide-react';
import Button from '../common/Button';
import EmptyState from '../common/EmptyState';
import PriorityBadge from '../common/PriorityBadge';
import StatusBadge from '../common/StatusBadge';
import { formatMonthShort, getDueMeta, parseDateOnly } from '../../utils/dateHelpers';
import { getCourseColor } from '../../utils/format';
import { getUpcomingTasks } from '../../utils/taskHelpers';

/** Next incomplete tasks ordered by due date, with overdue / due-soon cues. */
export default function UpcomingDeadlines({ tasks, courseById, onAddTask, limit = 5 }) {
  const items = useMemo(() => getUpcomingTasks(tasks, limit), [tasks, limit]);

  return (
    <section className="card deadlines-card" aria-labelledby="upcoming-title">
      <header className="card__header">
        <div>
          <h2 className="card__title" id="upcoming-title">
            Upcoming deadlines
          </h2>
          <p className="card__subtitle">Your next tasks that still need attention</p>
        </div>
        <Link to="/tasks" className="link-btn">
          View all
          <ArrowRight size={14} aria-hidden="true" />
        </Link>
      </header>

      {items.length === 0 ? (
        <EmptyState
          compact
          icon={PartyPopper}
          title="Nothing due soon"
          description="You have no pending tasks with a due date. Add one to keep the momentum going."
          action={
            <Button size="sm" variant="secondary" leftIcon={Plus} onClick={onAddTask}>
              Add task
            </Button>
          }
        />
      ) : (
        <ul className="deadline-list">
          {items.map((task) => {
            const due = getDueMeta(task.dueDate, task.status);
            const date = parseDateOnly(task.dueDate);
            const course = courseById.get(String(task.courseId));
            return (
              <li
                key={task.id}
                className={`deadline-item ${due.tone === 'danger' ? 'deadline-item--overdue' : ''}`.trim()}
              >
                <div className="deadline-item__date" aria-hidden="true">
                  <span className="deadline-item__month">{formatMonthShort(date)}</span>
                  <span className="deadline-item__day">{date.getDate()}</span>
                </div>

                <div className="deadline-item__main">
                  <Link to={`/tasks/${task.id}`} className="deadline-item__title">
                    {task.title}
                  </Link>
                  <div className="deadline-item__meta">
                    {course ? (
                      <span className="chip chip--course">
                        <span
                          className="chip__dot"
                          style={{ background: getCourseColor(course.id).from }}
                          aria-hidden="true"
                        />
                        {course.code}
                      </span>
                    ) : (
                      <span className="chip chip--muted">No course</span>
                    )}
                    <PriorityBadge priority={task.priority} size="sm" />
                  </div>
                </div>

                <div className="deadline-item__side">
                  <span className={`due due--${due.tone}`}>{due.label}</span>
                  <StatusBadge status={task.status} size="sm" />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

import { Link } from 'react-router-dom';
import { ArrowUpRight, ListChecks, Pencil, Trash2, UserRound } from 'lucide-react';
import IconButton from '../common/IconButton';
import ProgressBar from '../common/ProgressBar';
import { getCourseColor, getMonogram } from '../../utils/format';

/**
 * Course card used on the Courses page. The whole card is clickable through a
 * stretched link on the title; edit / delete buttons sit above it (z-index).
 */
export default function CourseCard({ course, stats, onEdit, onDelete }) {
  const color = getCourseColor(course.id);
  const total = stats?.total ?? 0;
  const completed = stats?.completed ?? 0;
  const percent = stats?.completionRate ?? 0;
  const description = String(course.description ?? '').trim();

  return (
    <article
      className="course-card"
      style={{ '--course-from': color.from, '--course-to': color.to }}
    >
      <div className="course-card__top">
        <span className="course-card__mark" aria-hidden="true">
          {getMonogram(course)}
        </span>
        <span className="course-card__code">{course.code}</span>
        <div className="course-card__actions">
          <IconButton icon={Pencil} label={`Edit ${course.code}`} size="sm" onClick={() => onEdit(course)} />
          <IconButton
            icon={Trash2}
            label={`Delete ${course.code}`}
            size="sm"
            variant="danger"
            onClick={() => onDelete(course)}
          />
        </div>
      </div>

      <h3 className="course-card__title">
        <Link to={`/courses/${course.id}`} className="course-card__link">
          {course.name}
        </Link>
      </h3>

      <p className="course-card__instructor">
        <UserRound size={14} aria-hidden="true" />
        <span>{course.instructor}</span>
      </p>

      <p className={`course-card__desc ${description ? '' : 'is-empty'}`.trim()}>
        {description || 'No description provided yet.'}
      </p>

      <div className="course-card__stats">
        <div className="course-card__stats-row">
          <span className="course-card__count">
            <ListChecks size={14} aria-hidden="true" />
            {total} {total === 1 ? 'task' : 'tasks'}
          </span>
          <strong>
            {completed}/{total} completed
          </strong>
        </div>
        <ProgressBar value={percent} label={`${course.code} completion`} />
      </div>

      <div className="course-card__footer">
        <span className="course-card__percent">{percent}% complete</span>
        <span className="course-card__open" aria-hidden="true">
          Open course
          <ArrowUpRight size={15} />
        </span>
      </div>
    </article>
  );
}

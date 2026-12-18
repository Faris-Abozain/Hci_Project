import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BookX,
  CalendarDays,
  CalendarPlus,
  Clock,
  ClipboardX,
  Hash,
  History,
  Pencil,
  Trash2,
} from 'lucide-react';
import Breadcrumbs from '../components/common/Breadcrumbs';
import Button from '../components/common/Button';
import ConfirmDialog from '../components/common/ConfirmDialog';
import EmptyState from '../components/common/EmptyState';
import ErrorState from '../components/common/ErrorState';
import PriorityBadge from '../components/common/PriorityBadge';
import ProgressBar from '../components/common/ProgressBar';
import Skeleton from '../components/common/Skeleton';
import StatusBadge from '../components/common/StatusBadge';
import TaskFormModal from '../components/tasks/TaskFormModal';
import { useAppData } from '../hooks/useAppData';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useTaskStatusUpdate } from '../hooks/useTaskStatusUpdate';
import { useToast } from '../hooks/useToast';
import { STATUS_META, STATUS_VALUES, getStatusMeta } from '../utils/constants';
import { formatDateTime, formatLongDate, formatRelativeTime, getDueMeta } from '../utils/dateHelpers';
import { getCourseColor, getMonogram } from '../utils/format';
import { getCourseStats } from '../utils/taskHelpers';

function TaskDetailsSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading task">
      <Skeleton width={260} height={16} style={{ marginBottom: 16 }} />
      <div className="detail-grid">
        <div className="card card--skeleton" aria-hidden="true">
          <Skeleton width={140} height={24} radius={999} />
          <Skeleton width="75%" height={30} radius={10} />
          <Skeleton width="100%" height={14} />
          <Skeleton width="92%" height={14} />
          <Skeleton width="100%" height={44} radius={12} />
        </div>
        <div className="card card--skeleton" aria-hidden="true">
          <Skeleton width="50%" height={18} />
          <Skeleton width="100%" height={56} radius={12} />
          <Skeleton width="100%" height={36} radius={10} />
        </div>
      </div>
    </div>
  );
}

export default function TaskDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { tasks, loading, error, refresh, getTaskById, getCourseById, deleteTask } = useAppData();
  const { busyId, changeStatus } = useTaskStatusUpdate();

  const task = getTaskById(id);
  const course = task ? getCourseById(task.courseId) : null;
  useDocumentTitle(task ? task.title : 'Task not found');

  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const courseStats = useMemo(
    () => (course ? getCourseStats(course.id, tasks) : null),
    [course, tasks],
  );

  const handleDelete = async () => {
    if (!task) return;
    setDeleting(true);
    try {
      await deleteTask(task.id);
      toast.success(`“${task.title}” was deleted.`);
      setDeleteOpen(false);
      navigate('/tasks', { replace: true });
    } catch (err) {
      toast.error(err?.message || 'Could not delete the task. Please try again.');
      setDeleting(false);
    }
  };

  if (loading) return <TaskDetailsSkeleton />;

  if (error) {
    return (
      <ErrorState
        title="We couldn’t load this task"
        message={error}
        onRetry={refresh}
        retrying={loading}
      />
    );
  }

  if (!task) {
    return (
      <div className="card">
        <EmptyState
          icon={ClipboardX}
          title="Task not found"
          description={`We couldn’t find a task with id “${id}”. It may have been deleted, or the link is incorrect.`}
          action={
            <Button leftIcon={ArrowLeft} to="/tasks">
              Back to my tasks
            </Button>
          }
        />
      </div>
    );
  }

  const due = getDueMeta(task.dueDate, task.status);
  const description = String(task.description ?? '').trim();
  const isBusy = busyId === task.id;
  const courseColor = course ? getCourseColor(course.id) : null;

  return (
    <>
      <Breadcrumbs items={[{ label: 'My Tasks', to: '/tasks' }, { label: task.title }]} />

      <div className="detail-grid">
        <div className="detail-main">
          <article className="card task-detail">
            <header className="task-detail__header">
              <div className="task-detail__badges">
                <StatusBadge status={task.status} />
                <PriorityBadge priority={task.priority} />
              </div>
              <h1 className="task-detail__title">{task.title}</h1>
            </header>

            <section className="task-detail__section" aria-labelledby="task-description-title">
              <h2 className="task-detail__label" id="task-description-title">
                Description
              </h2>
              <p className={`task-detail__desc ${description ? '' : 'is-empty'}`.trim()}>
                {description || 'No description was added for this task. Use “Edit task” to add details.'}
              </p>
            </section>

            <section className="task-detail__section" aria-labelledby="task-status-title">
              <h2 className="task-detail__label" id="task-status-title">
                Update status
              </h2>
              <div className="status-switch" role="group" aria-label="Update task status">
                {STATUS_VALUES.map((status) => {
                  const meta = getStatusMeta(status);
                  const active = task.status === status;
                  return (
                    <button
                      key={status}
                      type="button"
                      className={`status-switch__btn status-switch__btn--${meta.tone} ${active ? 'is-active' : ''}`.trim()}
                      aria-pressed={active}
                      disabled={isBusy}
                      onClick={() => changeStatus(task, status)}
                    >
                      <span className="status-switch__dot" aria-hidden="true" />
                      {meta.label}
                    </button>
                  );
                })}
              </div>
              <p className="task-detail__hint">
                Status changes are saved immediately through <code>PATCH /tasks/{task.id}</code>.
              </p>
            </section>

            <dl className="task-meta">
              <div className="task-meta__item">
                <dt>
                  <CalendarDays size={15} aria-hidden="true" />
                  Due date
                </dt>
                <dd>
                  <span className="task-meta__value">{formatLongDate(task.dueDate)}</span>
                  <span className={`due due--${due.tone}`}>{due.longLabel}</span>
                </dd>
              </div>
              <div className="task-meta__item">
                <dt>
                  <CalendarPlus size={15} aria-hidden="true" />
                  Created
                </dt>
                <dd>
                  <span className="task-meta__value">{formatDateTime(task.createdAt)}</span>
                  <span className="task-meta__sub">{formatRelativeTime(task.createdAt)}</span>
                </dd>
              </div>
              <div className="task-meta__item">
                <dt>
                  <History size={15} aria-hidden="true" />
                  Last updated
                </dt>
                <dd>
                  <span className="task-meta__value">{formatDateTime(task.updatedAt)}</span>
                  <span className="task-meta__sub">{formatRelativeTime(task.updatedAt)}</span>
                </dd>
              </div>
              <div className="task-meta__item">
                <dt>
                  <Hash size={15} aria-hidden="true" />
                  Task ID
                </dt>
                <dd>
                  <span className="task-meta__value">#{task.id}</span>
                  <span className="task-meta__sub">Stored in the mock API</span>
                </dd>
              </div>
            </dl>

            <div className="task-detail__actions">
              <Button variant="secondary" leftIcon={Pencil} onClick={() => setEditOpen(true)}>
                Edit task
              </Button>
              <Button variant="soft-danger" leftIcon={Trash2} onClick={() => setDeleteOpen(true)}>
                Delete task
              </Button>
              <Link to="/tasks" className="link-btn task-detail__back">
                <ArrowLeft size={14} aria-hidden="true" />
                Back to tasks
              </Link>
            </div>
          </article>
        </div>

        <aside className="detail-side">
          <section className="card course-mini" aria-labelledby="task-course-title">
            <h2 className="card__title" id="task-course-title">
              Course
            </h2>

            {course ? (
              <>
                <Link
                  to={`/courses/${course.id}`}
                  className="course-mini__head"
                  style={{ '--course-from': courseColor.from, '--course-to': courseColor.to }}
                >
                  <span className="course-mini__mark" aria-hidden="true">
                    {getMonogram(course)}
                  </span>
                  <span className="course-mini__text">
                    <strong>{course.name}</strong>
                    <small>
                      {course.code} · {course.instructor}
                    </small>
                  </span>
                </Link>

                <div className="course-mini__stats">
                  <div className="course-mini__stats-head">
                    <span>
                      {courseStats.completed} of {courseStats.total} tasks completed
                    </span>
                    <strong>{courseStats.completionRate}%</strong>
                  </div>
                  <ProgressBar
                    value={courseStats.completionRate}
                    tone="green"
                    size="sm"
                    label={`${course.code} progress`}
                  />
                </div>

                <Button
                  variant="secondary"
                  size="sm"
                  block
                  rightIcon={ArrowRight}
                  to={`/courses/${course.id}`}
                >
                  Open course
                </Button>
              </>
            ) : (
              <EmptyState
                compact
                icon={BookX}
                title="No course linked"
                description="This task isn’t linked to a course that still exists."
              />
            )}
          </section>

          <section className="card task-side-note" aria-labelledby="status-note-title">
            <h2 className="card__title" id="status-note-title">
              Status guide
            </h2>
            <ul className="status-guide">
              {STATUS_VALUES.map((status) => {
                const meta = STATUS_META[status];
                return (
                  <li key={status}>
                    <span className={`status-guide__dot status-guide__dot--${meta.tone}`} aria-hidden="true" />
                    <span>
                      <strong>{meta.label}</strong>
                      <small>{meta.hint}</small>
                    </span>
                  </li>
                );
              })}
            </ul>
            <p className="task-side-note__foot">
              <Clock size={14} aria-hidden="true" />
              Keep statuses fresh — the dashboard updates instantly.
            </p>
          </section>
        </aside>
      </div>

      <TaskFormModal open={editOpen} task={task} onClose={() => setEditOpen(false)} />

      <ConfirmDialog
        open={deleteOpen}
        title="Delete this task?"
        message={`“${task.title}” will be permanently deleted and removed from its course. This action cannot be undone.`}
        confirmLabel="Delete task"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => {
          if (!deleting) setDeleteOpen(false);
        }}
      />
    </>
  );
}

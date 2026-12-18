import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  BookX,
  ClipboardList,
  Pencil,
  Plus,
  Trash2,
  UserRound,
} from 'lucide-react';
import Breadcrumbs from '../components/common/Breadcrumbs';
import Button from '../components/common/Button';
import ConfirmDialog from '../components/common/ConfirmDialog';
import EmptyState from '../components/common/EmptyState';
import ErrorState from '../components/common/ErrorState';
import ProgressBar from '../components/common/ProgressBar';
import Skeleton from '../components/common/Skeleton';
import CourseFormModal from '../components/courses/CourseFormModal';
import TaskFormModal from '../components/tasks/TaskFormModal';
import TaskItem from '../components/tasks/TaskItem';
import TaskListSkeleton from '../components/tasks/TaskListSkeleton';
import { useAppData } from '../hooks/useAppData';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useTaskStatusUpdate } from '../hooks/useTaskStatusUpdate';
import { useToast } from '../hooks/useToast';
import { getCourseColor, getMonogram, pluralize } from '../utils/format';
import { getCourseStats, getTasksByCourse, sortTasks } from '../utils/taskHelpers';

function CourseDetailsSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading course">
      <Skeleton width={220} height={16} style={{ marginBottom: 16 }} />
      <div className="card card--skeleton" aria-hidden="true">
        <div className="course-hero__top">
          <Skeleton width={64} height={64} radius={16} />
          <div className="course-hero__title-wrap">
            <Skeleton width={80} height={22} radius={999} />
            <Skeleton width="55%" height={28} radius={10} />
            <Skeleton width="35%" height={14} />
          </div>
        </div>
        <Skeleton width="95%" height={14} />
        <Skeleton width="80%" height={14} />
        <Skeleton width="100%" height={14} style={{ marginTop: 12 }} />
      </div>
      <div className="card" style={{ marginTop: 20 }}>
        <TaskListSkeleton rows={3} />
      </div>
    </div>
  );
}

export default function CourseDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { tasks, loading, error, refresh, deleteCourse, deleteTask, getCourseById } = useAppData();
  const { busyId, changeStatus } = useTaskStatusUpdate();

  const course = getCourseById(id);
  useDocumentTitle(course ? course.name : 'Course not found');

  const [editOpen, setEditOpen] = useState(false);
  const [taskModal, setTaskModal] = useState({ open: false, task: null });
  const [courseDeleteOpen, setCourseDeleteOpen] = useState(false);
  const [deletingCourse, setDeletingCourse] = useState(false);
  const [pendingTaskDelete, setPendingTaskDelete] = useState(null);
  const [deletingTask, setDeletingTask] = useState(false);

  const courseTasks = useMemo(
    () => sortTasks(getTasksByCourse(tasks, id), 'dueDate-asc'),
    [tasks, id],
  );
  const stats = useMemo(() => getCourseStats(id, tasks), [id, tasks]);

  const handleDeleteCourse = async () => {
    if (!course) return;
    setDeletingCourse(true);
    try {
      const { deletedTasks } = await deleteCourse(course.id);
      toast.success(
        deletedTasks > 0
          ? `“${course.code}” and ${pluralize(deletedTasks, 'task')} were deleted.`
          : `“${course.code}” was deleted.`,
      );
      navigate('/courses', { replace: true });
    } catch (err) {
      toast.error(err?.message || 'Could not delete the course. Please try again.');
      setDeletingCourse(false);
    }
  };

  const handleDeleteTask = async () => {
    if (!pendingTaskDelete) return;
    setDeletingTask(true);
    try {
      await deleteTask(pendingTaskDelete.id);
      toast.success(`“${pendingTaskDelete.title}” was deleted.`);
      setPendingTaskDelete(null);
    } catch (err) {
      toast.error(err?.message || 'Could not delete the task. Please try again.');
    } finally {
      setDeletingTask(false);
    }
  };

  if (loading) return <CourseDetailsSkeleton />;

  if (error) {
    return (
      <ErrorState
        title="We couldn’t load this course"
        message={error}
        onRetry={refresh}
        retrying={loading}
      />
    );
  }

  if (!course) {
    return (
      <div className="card">
        <EmptyState
          icon={BookX}
          title="Course not found"
          description={`We couldn’t find a course with id “${id}”. It may have been deleted, or the link is incorrect.`}
          action={
            <Button leftIcon={ArrowLeft} to="/courses">
              Back to my courses
            </Button>
          }
        />
      </div>
    );
  }

  const color = getCourseColor(course.id);
  const description = String(course.description ?? '').trim();

  return (
    <>
      <Breadcrumbs items={[{ label: 'My Courses', to: '/courses' }, { label: course.code }]} />

      <article
        className="course-hero card"
        style={{ '--course-from': color.from, '--course-to': color.to }}
      >
        <div className="course-hero__top">
          <span className="course-hero__mark" aria-hidden="true">
            {getMonogram(course)}
          </span>
          <div className="course-hero__title-wrap">
            <span className="chip chip--solid">{course.code}</span>
            <h1 className="course-hero__title">{course.name}</h1>
            <p className="course-hero__instructor">
              <UserRound size={15} aria-hidden="true" />
              {course.instructor}
            </p>
          </div>
          <div className="course-hero__actions">
            <Button leftIcon={Plus} onClick={() => setTaskModal({ open: true, task: null })}>
              Add task
            </Button>
            <Button variant="secondary" leftIcon={Pencil} onClick={() => setEditOpen(true)}>
              Edit
            </Button>
            <Button variant="soft-danger" leftIcon={Trash2} onClick={() => setCourseDeleteOpen(true)}>
              Delete
            </Button>
          </div>
        </div>

        <p className={`course-hero__desc ${description ? '' : 'is-empty'}`.trim()}>
          {description || 'No description has been added for this course yet. Use “Edit” to add one.'}
        </p>

        <div className="course-hero__stats">
          <div className="course-hero__stat">
            <span>Total tasks</span>
            <strong>{stats.total}</strong>
          </div>
          <div className="course-hero__stat">
            <span>To Do</span>
            <strong>{stats.todo}</strong>
          </div>
          <div className="course-hero__stat">
            <span>In Progress</span>
            <strong>{stats.inProgress}</strong>
          </div>
          <div className="course-hero__stat">
            <span>Completed</span>
            <strong>{stats.completed}</strong>
          </div>
          <div className="course-hero__progress">
            <div className="course-hero__progress-head">
              <span>Course progress</span>
              <strong>{stats.completionRate}%</strong>
            </div>
            <ProgressBar value={stats.completionRate} tone="green" label={`${course.code} progress`} />
          </div>
        </div>
      </article>

      <section className="card task-list course-tasks" aria-labelledby="course-tasks-title">
        <header className="card__header">
          <div>
            <h2 className="card__title" id="course-tasks-title">
              Course tasks
            </h2>
            <p className="card__subtitle">
              {stats.total > 0
                ? `${stats.completed} of ${stats.total} completed · sorted by due date`
                : 'Assignments, labs and exams linked to this course'}
            </p>
          </div>
          <Button
            variant="secondary"
            size="sm"
            leftIcon={Plus}
            onClick={() => setTaskModal({ open: true, task: null })}
          >
            Add task
          </Button>
        </header>

        {courseTasks.length === 0 ? (
          <EmptyState
            compact
            icon={ClipboardList}
            title="No tasks in this course yet"
            description="Add the first assignment, lab or exam for this course. It will be linked to the course automatically."
            action={
              <Button size="sm" leftIcon={Plus} onClick={() => setTaskModal({ open: true, task: null })}>
                Add task
              </Button>
            }
          />
        ) : (
          <ul className="task-list__items">
            {courseTasks.map((task) => (
              <TaskItem
                key={task.id}
                task={task}
                course={course}
                onEdit={(target) => setTaskModal({ open: true, task: target })}
                onDelete={setPendingTaskDelete}
                onStatusChange={changeStatus}
                busy={busyId === task.id}
              />
            ))}
          </ul>
        )}
      </section>

      <p className="detail-back">
        <Link to="/courses" className="link-btn">
          <ArrowLeft size={14} aria-hidden="true" />
          Back to all courses
        </Link>
      </p>

      <CourseFormModal open={editOpen} onClose={() => setEditOpen(false)} course={course} />

      <TaskFormModal
        open={taskModal.open}
        task={taskModal.task}
        defaultCourseId={taskModal.task ? null : course.id}
        onClose={() => setTaskModal((previous) => ({ ...previous, open: false }))}
      />

      <ConfirmDialog
        open={courseDeleteOpen}
        title="Delete this course?"
        message={
          stats.total > 0
            ? `“${course.code} · ${course.name}” will be permanently deleted together with its ${pluralize(stats.total, 'task')}. This action cannot be undone.`
            : `“${course.code} · ${course.name}” will be permanently deleted. This action cannot be undone.`
        }
        confirmLabel="Delete course"
        loading={deletingCourse}
        onConfirm={handleDeleteCourse}
        onCancel={() => {
          if (!deletingCourse) setCourseDeleteOpen(false);
        }}
      />

      <ConfirmDialog
        open={Boolean(pendingTaskDelete)}
        title="Delete this task?"
        message={
          pendingTaskDelete
            ? `“${pendingTaskDelete.title}” will be permanently removed. This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete task"
        loading={deletingTask}
        onConfirm={handleDeleteTask}
        onCancel={() => {
          if (!deletingTask) setPendingTaskDelete(null);
        }}
      />
    </>
  );
}

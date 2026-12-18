import { useCallback, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Plus, RotateCcw, SearchX } from 'lucide-react';
import Button from '../components/common/Button';
import ConfirmDialog from '../components/common/ConfirmDialog';
import EmptyState from '../components/common/EmptyState';
import ErrorState from '../components/common/ErrorState';
import PageHeader from '../components/common/PageHeader';
import Skeleton from '../components/common/Skeleton';
import TaskFilters from '../components/tasks/TaskFilters';
import TaskFormModal from '../components/tasks/TaskFormModal';
import TaskItem from '../components/tasks/TaskItem';
import TaskListSkeleton from '../components/tasks/TaskListSkeleton';
import { useAppData } from '../hooks/useAppData';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useTaskStatusUpdate } from '../hooks/useTaskStatusUpdate';
import { useToast } from '../hooks/useToast';
import {
  DEFAULT_SORT,
  FILTER_PARAMS,
  PRIORITY_META,
  SORT_OPTIONS,
  SORT_VALUES,
  STATUS_META,
} from '../utils/constants';
import { countActiveFilters, filterTasks, sortTasks } from '../utils/taskHelpers';

function TasksSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading tasks">
      <div className="card card--skeleton" aria-hidden="true">
        <Skeleton width="100%" height={44} radius={12} />
        <div className="filters__controls">
          {[0, 1, 2, 3].map((index) => (
            <Skeleton key={index} width="100%" height={40} radius={10} />
          ))}
        </div>
      </div>
      <div className="card task-list" style={{ marginTop: 20 }}>
        <TaskListSkeleton rows={5} />
      </div>
    </div>
  );
}

export default function TasksPage() {
  useDocumentTitle('My Tasks');
  const { tasks, courses, stats, loading, error, refresh, deleteTask } = useAppData();
  const toast = useToast();
  const { busyId, changeStatus } = useTaskStatusUpdate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [taskModal, setTaskModal] = useState({ open: false, task: null });
  const [pendingDelete, setPendingDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const courseById = useMemo(
    () => new Map(courses.map((course) => [String(course.id), course])),
    [courses],
  );

  /**
   * The URL query string is the single source of truth for search, filters and
   * sorting, so the view survives reloads, works with the back button and can
   * be shared. Unknown values fall back to their defaults.
   */
  const filters = useMemo(() => {
    const status = searchParams.get('status');
    const priority = searchParams.get('priority');
    const sort = searchParams.get('sort');
    const courseParam = searchParams.get('course');
    return {
      q: searchParams.get('q') ?? '',
      status: STATUS_META[status] ? status : 'all',
      priority: PRIORITY_META[priority] ? priority : 'all',
      courseId:
        courseParam && courses.some((course) => String(course.id) === courseParam)
          ? courseParam
          : 'all',
      sort: SORT_VALUES.includes(sort) ? sort : DEFAULT_SORT,
    };
  }, [searchParams, courses]);

  const updateFilters = useCallback(
    (patch) => {
      setSearchParams(
        (previous) => {
          const next = new URLSearchParams(previous);
          Object.entries(patch).forEach(([key, value]) => {
            const param = FILTER_PARAMS[key];
            if (!param) return;
            const isDefault =
              value === '' || value === 'all' || (key === 'sort' && value === DEFAULT_SORT);
            if (isDefault) next.delete(param);
            else next.set(param, value);
          });
          return next;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );

  const clearFilters = useCallback(() => {
    setSearchParams(
      (previous) => {
        const next = new URLSearchParams(previous);
        Object.values(FILTER_PARAMS).forEach((param) => next.delete(param));
        return next;
      },
      { replace: true },
    );
  }, [setSearchParams]);

  const filteredTasks = useMemo(
    () => sortTasks(filterTasks(tasks, filters), filters.sort),
    [tasks, filters],
  );

  const activeCount = countActiveFilters(filters);
  const isDirty = activeCount > 0 || filters.sort !== DEFAULT_SORT;
  const sortLabel = SORT_OPTIONS.find((option) => option.value === filters.sort)?.label ?? '';

  const handleConfirmDelete = async () => {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      await deleteTask(pendingDelete.id);
      toast.success(`“${pendingDelete.title}” was deleted.`);
      setPendingDelete(null);
    } catch (err) {
      toast.error(err?.message || 'Could not delete the task. Please try again.');
    } finally {
      setDeleting(false);
    }
  };

  const openCreateTask = () => setTaskModal({ open: true, task: null });

  return (
    <>
      <PageHeader
        title="My Tasks"
        subtitle={
          loading
            ? 'Loading your tasks…'
            : stats.totalTasks > 0
              ? `${stats.todo} to do · ${stats.inProgress} in progress · ${stats.completed} completed${stats.overdue > 0 ? ` · ${stats.overdue} overdue` : ''}`
              : 'Track assignments, labs, quizzes and exams in one place.'
        }
        actions={
          <Button leftIcon={Plus} onClick={openCreateTask}>
            Add task
          </Button>
        }
      />

      {loading ? (
        <TasksSkeleton />
      ) : error ? (
        <ErrorState
          title="We couldn’t load your tasks"
          message={error}
          onRetry={refresh}
          retrying={loading}
        />
      ) : (
        <>
          <TaskFilters
            filters={filters}
            onChange={updateFilters}
            onClear={clearFilters}
            courses={courses}
            resultCount={filteredTasks.length}
            totalCount={tasks.length}
            activeCount={activeCount}
            isDirty={isDirty}
          />

          <section className="card task-list" aria-labelledby="task-list-title">
            <header className="task-list__header">
              <div className="task-list__heading">
                <h2 className="card__title" id="task-list-title">
                  {isDirty ? 'Matching tasks' : 'All tasks'}
                </h2>
                <span className="count-pill">{filteredTasks.length}</span>
              </div>
              <span className="task-list__sort">Sorted by: {sortLabel}</span>
            </header>

            {tasks.length === 0 ? (
              <EmptyState
                icon={SearchX}
                title="No tasks yet"
                description="Create your first task to start tracking assignments, labs and exams. You can link every task to one of your courses."
                action={
                  courses.length > 0 ? (
                    <Button leftIcon={Plus} onClick={openCreateTask}>
                      Add your first task
                    </Button>
                  ) : (
                    <Button leftIcon={Plus} to="/courses">
                      Add a course first
                    </Button>
                  )
                }
              />
            ) : filteredTasks.length === 0 ? (
              <EmptyState
                icon={SearchX}
                title="No tasks match your filters"
                description="Try a different search term, or clear the filters to see all of your tasks again."
                action={
                  <Button variant="secondary" leftIcon={RotateCcw} onClick={clearFilters}>
                    Clear filters
                  </Button>
                }
              />
            ) : (
              <ul className="task-list__items">
                {filteredTasks.map((task) => (
                  <TaskItem
                    key={task.id}
                    task={task}
                    course={courseById.get(String(task.courseId)) ?? null}
                    onEdit={(target) => setTaskModal({ open: true, task: target })}
                    onDelete={setPendingDelete}
                    onStatusChange={changeStatus}
                    busy={busyId === task.id}
                  />
                ))}
              </ul>
            )}
          </section>
        </>
      )}

      <TaskFormModal
        open={taskModal.open}
        task={taskModal.task}
        onClose={() => setTaskModal((previous) => ({ ...previous, open: false }))}
      />

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete this task?"
        message={
          pendingDelete
            ? `“${pendingDelete.title}” will be permanently deleted and removed from its course. This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete task"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => {
          if (!deleting) setPendingDelete(null);
        }}
      />
    </>
  );
}

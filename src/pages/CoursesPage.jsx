import { useMemo, useState } from 'react';
import { BookOpen, Plus, Search, SearchX, X } from 'lucide-react';
import Button from '../components/common/Button';
import ConfirmDialog from '../components/common/ConfirmDialog';
import EmptyState from '../components/common/EmptyState';
import ErrorState from '../components/common/ErrorState';
import PageHeader from '../components/common/PageHeader';
import CourseCard from '../components/courses/CourseCard';
import CourseCardSkeleton from '../components/courses/CourseCardSkeleton';
import CourseFormModal from '../components/courses/CourseFormModal';
import { useAppData } from '../hooks/useAppData';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useToast } from '../hooks/useToast';
import { pluralize } from '../utils/format';
import { getCourseStats, normalizeText, sortCoursesByName } from '../utils/taskHelpers';

export default function CoursesPage() {
  useDocumentTitle('My Courses');
  const { courses, tasks, loading, error, refresh, deleteCourse } = useAppData();
  const toast = useToast();

  const [search, setSearch] = useState('');
  const [modal, setModal] = useState({ open: false, course: null });
  const [pendingDelete, setPendingDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const coursesWithStats = useMemo(
    () =>
      sortCoursesByName(courses).map((course) => ({
        course,
        stats: getCourseStats(course.id, tasks),
      })),
    [courses, tasks],
  );

  const filteredCourses = useMemo(() => {
    const query = normalizeText(search);
    if (!query) return coursesWithStats;
    return coursesWithStats.filter(
      ({ course }) =>
        normalizeText(course.name).includes(query) ||
        normalizeText(course.code).includes(query) ||
        normalizeText(course.instructor).includes(query),
    );
  }, [coursesWithStats, search]);

  const openCreate = () => setModal({ open: true, course: null });
  const openEdit = (course) => setModal({ open: true, course });
  const closeModal = () => setModal((previous) => ({ ...previous, open: false }));

  const handleConfirmDelete = async () => {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      const { deletedTasks } = await deleteCourse(pendingDelete.id);
      toast.success(
        deletedTasks > 0
          ? `“${pendingDelete.code}” and ${pluralize(deletedTasks, 'task')} were deleted.`
          : `“${pendingDelete.code}” was deleted.`,
      );
      setPendingDelete(null);
    } catch (err) {
      toast.error(err?.message || 'Could not delete the course. Please try again.');
    } finally {
      setDeleting(false);
    }
  };

  const deleteTaskCount = pendingDelete
    ? tasks.filter((task) => String(task.courseId) === String(pendingDelete.id)).length
    : 0;

  return (
    <>
      <PageHeader
        title="My Courses"
        subtitle={
          loading
            ? 'Loading your courses…'
            : `${pluralize(courses.length, 'course')} · ${pluralize(tasks.length, 'task')} this semester`
        }
        actions={
          <Button leftIcon={Plus} onClick={openCreate}>
            Add course
          </Button>
        }
      />

      {loading ? (
        <div className="course-grid" aria-busy="true" aria-label="Loading courses">
          {[0, 1, 2, 3, 4, 5].map((index) => (
            <CourseCardSkeleton key={index} />
          ))}
        </div>
      ) : error ? (
        <ErrorState
          title="We couldn’t load your courses"
          message={error}
          onRetry={refresh}
          retrying={loading}
        />
      ) : courses.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={BookOpen}
            title="No courses yet"
            description="Add the courses you’re taking this semester. You’ll then be able to attach tasks, deadlines and progress to each one."
            action={
              <Button leftIcon={Plus} onClick={openCreate}>
                Add your first course
              </Button>
            }
          />
        </div>
      ) : (
        <>
          <div className="toolbar">
            <div className="toolbar__search">
              <Search size={17} className="toolbar__search-icon" aria-hidden="true" />
              <input
                type="search"
                className="toolbar__input"
                placeholder="Search courses by name, code or instructor…"
                aria-label="Search courses"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                autoComplete="off"
              />
              {search && (
                <button
                  type="button"
                  className="toolbar__clear"
                  onClick={() => setSearch('')}
                  aria-label="Clear course search"
                >
                  <X size={14} aria-hidden="true" />
                </button>
              )}
            </div>
            <span className="toolbar__meta">
              {filteredCourses.length} of {courses.length} {courses.length === 1 ? 'course' : 'courses'}
            </span>
          </div>

          {filteredCourses.length === 0 ? (
            <div className="card">
              <EmptyState
                icon={SearchX}
                title={`No courses match “${search.trim()}”`}
                description="Try a different course name, code or instructor."
                action={
                  <Button variant="secondary" onClick={() => setSearch('')}>
                    Clear search
                  </Button>
                }
              />
            </div>
          ) : (
            <div className="course-grid">
              {filteredCourses.map(({ course, stats }) => (
                <CourseCard
                  key={course.id}
                  course={course}
                  stats={stats}
                  onEdit={openEdit}
                  onDelete={setPendingDelete}
                />
              ))}
            </div>
          )}
        </>
      )}

      <CourseFormModal open={modal.open} onClose={closeModal} course={modal.course} />

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete this course?"
        message={
          pendingDelete
            ? deleteTaskCount > 0
              ? `“${pendingDelete.code} · ${pendingDelete.name}” will be permanently deleted together with its ${pluralize(deleteTaskCount, 'task')}. This action cannot be undone.`
              : `“${pendingDelete.code} · ${pendingDelete.name}” will be permanently deleted. This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete course"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => {
          if (!deleting) setPendingDelete(null);
        }}
      />
    </>
  );
}

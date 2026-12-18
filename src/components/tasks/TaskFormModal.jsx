import { useEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle, Check, Plus } from 'lucide-react';
import Button from '../common/Button';
import Field from '../common/Field';
import Modal from '../common/Modal';
import { useAppData } from '../../hooks/useAppData';
import { useToast } from '../../hooks/useToast';
import { PRIORITY_VALUES, STATUS_VALUES, getPriorityMeta, getStatusMeta } from '../../utils/constants';
import { addDays, formatLongDate, getDueMeta, toDateInputValue } from '../../utils/dateHelpers';
import { sortCoursesByName } from '../../utils/taskHelpers';
import { TASK_LIMITS, validateTask } from '../../utils/validation';

const FIELD_ORDER = ['title', 'courseId', 'dueDate', 'priority', 'status', 'description'];

function taskToForm(task) {
  return {
    title: task?.title ?? '',
    description: task?.description ?? '',
    courseId: task?.courseId !== undefined && task?.courseId !== null ? String(task.courseId) : '',
    dueDate: task?.dueDate ?? '',
    priority: task?.priority ?? 'medium',
    status: task?.status ?? 'todo',
  };
}

function blankTask(courseId) {
  return {
    title: '',
    description: '',
    courseId: courseId !== undefined && courseId !== null ? String(courseId) : '',
    dueDate: toDateInputValue(addDays(new Date(), 1)),
    priority: 'medium',
    status: 'todo',
  };
}

/**
 * Add / edit task modal. When opened from a course page, `defaultCourseId`
 * preselects that course. The title input receives focus automatically.
 */
export default function TaskFormModal({ open, onClose, task = null, defaultCourseId = null }) {
  const { courses, createTask, updateTask, getCourseById } = useAppData();
  const toast = useToast();
  const isEdit = Boolean(task);

  const [values, setValues] = useState(() => blankTask(defaultCourseId));
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const titleRef = useRef(null);
  const courseRef = useRef(null);
  const dueDateRef = useRef(null);
  const priorityRef = useRef(null);
  const statusRef = useRef(null);
  const descriptionRef = useRef(null);
  const fieldRefs = {
    title: titleRef,
    courseId: courseRef,
    dueDate: dueDateRef,
    priority: priorityRef,
    status: statusRef,
    description: descriptionRef,
  };

  const sortedCourses = useMemo(() => sortCoursesByName(courses), [courses]);

  // Reset the form every time the modal opens.
  useEffect(() => {
    if (!open) return;
    setValues(isEdit ? taskToForm(task) : blankTask(defaultCourseId));
    setErrors({});
    setFormError('');
    setSubmitting(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, task?.id, defaultCourseId]);

  const selectedCourse = values.courseId ? getCourseById(values.courseId) : null;
  const editingOrphan =
    isEdit && task?.courseId != null && !courses.some((course) => String(course.id) === String(task.courseId));

  const handleChange = (field) => (event) => {
    const { value } = event.target;
    setValues((previous) => ({ ...previous, [field]: value }));
    setErrors((previous) => {
      if (!previous[field]) return previous;
      const next = { ...previous };
      delete next[field];
      return next;
    });
  };

  const handleClose = () => {
    if (submitting) return;
    onClose?.();
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting) return;

    const nextErrors = validateTask(values, { courses });
    setErrors(nextErrors);
    setFormError('');

    const firstInvalid = FIELD_ORDER.find((field) => nextErrors[field]);
    if (firstInvalid) {
      fieldRefs[firstInvalid].current?.focus();
      return;
    }

    const numericCourseId = Number(values.courseId);
    const payload = {
      title: values.title.trim(),
      description: values.description.trim(),
      courseId: Number.isFinite(numericCourseId) ? numericCourseId : values.courseId,
      dueDate: values.dueDate,
      priority: values.priority,
      status: values.status,
    };

    setSubmitting(true);
    try {
      if (isEdit) {
        await updateTask(task.id, payload);
        toast.success(`“${payload.title}” was updated.`);
      } else {
        await createTask(payload);
        toast.success(`“${payload.title}” was added to your tasks.`);
      }
      onClose?.();
    } catch (error) {
      setFormError(error?.message || 'Could not save the task. Please try again.');
      setSubmitting(false);
    }
  };

  const duePreview = values.dueDate ? getDueMeta(values.dueDate, values.status) : null;
  const duePreviewText =
    duePreview && duePreview.days !== null
      ? `${formatLongDate(values.dueDate)}${duePreview.days < 0 ? ' · in the past' : duePreview.days === 0 ? ' · today' : ''}`
      : 'Pick the day this task should be finished.';

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title={isEdit ? 'Edit task' : 'Add a new task'}
      description={
        isEdit
          ? 'Update the task details, due date or status.'
          : 'Capture an assignment, lab, quiz or exam and link it to a course.'
      }
      size="lg"
      initialFocusRef={titleRef}
      closeOnEsc={!submitting}
      closeOnOverlay={!submitting}
      footer={
        <>
          <Button variant="secondary" onClick={handleClose} disabled={submitting}>
            Cancel
          </Button>
          <Button
            type="submit"
            form="task-form"
            loading={submitting}
            leftIcon={isEdit ? Check : Plus}
          >
            {isEdit ? 'Save changes' : 'Add task'}
          </Button>
        </>
      }
    >
      <form id="task-form" className="form" onSubmit={handleSubmit} noValidate>
        {formError && (
          <div className="form__alert" role="alert">
            <AlertCircle size={16} aria-hidden="true" />
            <span>{formError}</span>
          </div>
        )}

        {courses.length === 0 && (
          <div className="form__notice" role="status">
            <div>
              <strong>You need a course first.</strong>
              <p>Every task belongs to a course, so create one before adding tasks.</p>
            </div>
            <Button variant="secondary" size="sm" to="/courses" onClick={onClose}>
              Go to courses
            </Button>
          </div>
        )}

        <Field id="task-title" label="Title" error={errors.title} required>
          <input
            ref={titleRef}
            id="task-title"
            name="title"
            className="input"
            type="text"
            value={values.title}
            onChange={handleChange('title')}
            placeholder="e.g. Lab 7 – Binary Search Trees"
            maxLength={TASK_LIMITS.title}
            autoComplete="off"
            aria-invalid={Boolean(errors.title)}
            aria-describedby={errors.title ? 'task-title-error' : undefined}
          />
        </Field>

        <Field
          id="task-description"
          label="Description"
          error={errors.description}
          hint={`Optional — add details, chapters or submission notes. (${values.description.length}/${TASK_LIMITS.description})`}
        >
          <textarea
            ref={descriptionRef}
            id="task-description"
            name="description"
            className="textarea"
            rows={3}
            value={values.description}
            onChange={handleChange('description')}
            placeholder="What exactly needs to be done?"
            maxLength={TASK_LIMITS.description}
            aria-invalid={Boolean(errors.description)}
            aria-describedby={errors.description ? 'task-description-error' : 'task-description-hint'}
          />
        </Field>

        <div className="form__row">
          <Field id="task-course" label="Course" error={errors.courseId} required>
            <select
              ref={courseRef}
              id="task-course"
              name="courseId"
              className="select"
              value={values.courseId}
              onChange={handleChange('courseId')}
              disabled={courses.length === 0}
              aria-invalid={Boolean(errors.courseId)}
              aria-describedby={errors.courseId ? 'task-course-error' : undefined}
            >
              <option value="" disabled>
                Select a course…
              </option>
              {editingOrphan && (
                <option value={String(task.courseId)}>Deleted course (#{task.courseId})</option>
              )}
              {sortedCourses.map((course) => (
                <option key={course.id} value={String(course.id)}>
                  {course.code} · {course.name}
                </option>
              ))}
            </select>
            {selectedCourse?.instructor && !errors.courseId && (
              <p className="field__hint">Taught by {selectedCourse.instructor}</p>
            )}
          </Field>

          <Field id="task-due-date" label="Due date" error={errors.dueDate} hint={duePreviewText} required>
            <input
              ref={dueDateRef}
              id="task-due-date"
              name="dueDate"
              className="input"
              type="date"
              value={values.dueDate}
              onChange={handleChange('dueDate')}
              aria-invalid={Boolean(errors.dueDate)}
              aria-describedby={errors.dueDate ? 'task-due-date-error' : 'task-due-date-hint'}
            />
          </Field>
        </div>

        <div className="form__row">
          <Field id="task-priority" label="Priority" error={errors.priority} required>
            <select
              ref={priorityRef}
              id="task-priority"
              name="priority"
              className="select"
              value={values.priority}
              onChange={handleChange('priority')}
            >
              {PRIORITY_VALUES.map((priority) => (
                <option key={priority} value={priority}>
                  {getPriorityMeta(priority).label}
                </option>
              ))}
            </select>
          </Field>

          <Field id="task-status" label="Status" error={errors.status} required>
            <select
              ref={statusRef}
              id="task-status"
              name="status"
              className="select"
              value={values.status}
              onChange={handleChange('status')}
            >
              {STATUS_VALUES.map((status) => (
                <option key={status} value={status}>
                  {getStatusMeta(status).label}
                </option>
              ))}
            </select>
          </Field>
        </div>
      </form>
    </Modal>
  );
}

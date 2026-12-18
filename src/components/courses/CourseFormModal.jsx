import { useEffect, useRef, useState } from 'react';
import { AlertCircle, Check, Plus } from 'lucide-react';
import Button from '../common/Button';
import Field from '../common/Field';
import Modal from '../common/Modal';
import { useAppData } from '../../hooks/useAppData';
import { useToast } from '../../hooks/useToast';
import { COURSE_LIMITS, validateCourse } from '../../utils/validation';

const EMPTY_COURSE = { name: '', code: '', instructor: '', description: '' };
const FIELD_ORDER = ['name', 'code', 'instructor', 'description'];

function courseToForm(course) {
  return {
    name: course?.name ?? '',
    code: course?.code ?? '',
    instructor: course?.instructor ?? '',
    description: course?.description ?? '',
  };
}

/**
 * Add / edit course modal.
 * The course name input is focused automatically through a ref passed to the
 * portal-based <Modal initialFocusRef={…}>.
 */
export default function CourseFormModal({ open, onClose, course = null }) {
  const { courses, createCourse, updateCourse } = useAppData();
  const toast = useToast();
  const isEdit = Boolean(course);

  const [values, setValues] = useState(EMPTY_COURSE);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const nameRef = useRef(null);
  const codeRef = useRef(null);
  const instructorRef = useRef(null);
  const descriptionRef = useRef(null);
  const fieldRefs = { name: nameRef, code: codeRef, instructor: instructorRef, description: descriptionRef };

  // Reset the form every time the modal opens (create → blank, edit → course).
  useEffect(() => {
    if (!open) return;
    setValues(isEdit ? courseToForm(course) : EMPTY_COURSE);
    setErrors({});
    setFormError('');
    setSubmitting(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, course?.id]);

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

    const nextErrors = validateCourse(values, {
      existingCourses: courses,
      currentId: isEdit ? course.id : null,
    });
    setErrors(nextErrors);
    setFormError('');

    const firstInvalid = FIELD_ORDER.find((field) => nextErrors[field]);
    if (firstInvalid) {
      fieldRefs[firstInvalid].current?.focus();
      return;
    }

    const payload = {
      name: values.name.trim(),
      code: values.code.trim().toUpperCase(),
      instructor: values.instructor.trim(),
      description: values.description.trim(),
    };

    setSubmitting(true);
    try {
      if (isEdit) {
        await updateCourse(course.id, payload);
        toast.success(`“${payload.code}” was updated.`);
      } else {
        await createCourse(payload);
        toast.success(`“${payload.code}” was added to your courses.`);
      }
      onClose?.();
    } catch (error) {
      setFormError(error?.message || 'Could not save the course. Please try again.');
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title={isEdit ? 'Edit course' : 'Add a new course'}
      description={
        isEdit
          ? 'Update the course information below.'
          : 'Fill in the details of the course you want to track this semester.'
      }
      initialFocusRef={nameRef}
      closeOnEsc={!submitting}
      closeOnOverlay={!submitting}
      footer={
        <>
          <Button variant="secondary" onClick={handleClose} disabled={submitting}>
            Cancel
          </Button>
          <Button
            type="submit"
            form="course-form"
            loading={submitting}
            leftIcon={isEdit ? Check : Plus}
          >
            {isEdit ? 'Save changes' : 'Add course'}
          </Button>
        </>
      }
    >
      <form id="course-form" className="form" onSubmit={handleSubmit} noValidate>
        {formError && (
          <div className="form__alert" role="alert">
            <AlertCircle size={16} aria-hidden="true" />
            <span>{formError}</span>
          </div>
        )}

        <Field id="course-name" label="Course name" error={errors.name} required>
          <input
            ref={nameRef}
            id="course-name"
            name="name"
            className="input"
            type="text"
            value={values.name}
            onChange={handleChange('name')}
            placeholder="e.g. Data Structures & Algorithms"
            maxLength={COURSE_LIMITS.name}
            autoComplete="off"
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? 'course-name-error' : undefined}
          />
        </Field>

        <div className="form__row">
          <Field
            id="course-code"
            label="Course code"
            error={errors.code}
            hint={errors.code ? undefined : 'e.g. CS201 or MATH-210'}
            required
          >
            <input
              ref={codeRef}
              id="course-code"
              name="code"
              className="input input--code"
              type="text"
              value={values.code}
              onChange={handleChange('code')}
              placeholder="CS201"
              maxLength={COURSE_LIMITS.code}
              autoComplete="off"
              spellCheck="false"
              aria-invalid={Boolean(errors.code)}
              aria-describedby={errors.code ? 'course-code-error' : 'course-code-hint'}
            />
          </Field>

          <Field id="course-instructor" label="Instructor" error={errors.instructor} required>
            <input
              ref={instructorRef}
              id="course-instructor"
              name="instructor"
              className="input"
              type="text"
              value={values.instructor}
              onChange={handleChange('instructor')}
              placeholder="e.g. Dr. Sarah Mitchell"
              maxLength={COURSE_LIMITS.instructor}
              autoComplete="off"
              aria-invalid={Boolean(errors.instructor)}
              aria-describedby={errors.instructor ? 'course-instructor-error' : undefined}
            />
          </Field>
        </div>

        <Field
          id="course-description"
          label="Description"
          error={errors.description}
          hint={`Optional — what does this course cover? (${values.description.length}/${COURSE_LIMITS.description})`}
        >
          <textarea
            ref={descriptionRef}
            id="course-description"
            name="description"
            className="textarea"
            rows={3}
            value={values.description}
            onChange={handleChange('description')}
            placeholder="A short summary of the course topics…"
            maxLength={COURSE_LIMITS.description}
            aria-invalid={Boolean(errors.description)}
            aria-describedby={errors.description ? 'course-description-error' : 'course-description-hint'}
          />
        </Field>
      </form>
    </Modal>
  );
}

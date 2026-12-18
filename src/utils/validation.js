// ---------------------------------------------------------------------------
// Form validation – pure functions returning { field: message } maps.
// ---------------------------------------------------------------------------

import {
  AVATAR_COLORS,
  PRIORITY_META,
  STATUS_META,
  STUDY_YEARS,
} from './constants';
import { parseDateOnly } from './dateHelpers';

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const COURSE_CODE_PATTERN = /^[A-Za-z]{2,5}[- ]?\d{2,4}[A-Za-z]?$/;

export const COURSE_LIMITS = { name: 80, code: 10, instructor: 60, description: 400 };
export const TASK_LIMITS = { title: 100, description: 500 };
export const PROFILE_LIMITS = { name: 60, email: 120, university: 80, major: 80, bio: 280 };

export function validateCourse(values = {}, { existingCourses = [], currentId = null } = {}) {
  const errors = {};
  const name = String(values.name ?? '').trim();
  const code = String(values.code ?? '').trim();
  const instructor = String(values.instructor ?? '').trim();
  const description = String(values.description ?? '').trim();

  if (!name) errors.name = 'Course name is required.';
  else if (name.length < 3) errors.name = 'Use at least 3 characters.';
  else if (name.length > COURSE_LIMITS.name) errors.name = `Keep the name under ${COURSE_LIMITS.name} characters.`;

  if (!code) {
    errors.code = 'Course code is required.';
  } else if (!COURSE_CODE_PATTERN.test(code)) {
    errors.code = 'Use a format like CS201 or MATH-210.';
  } else if (
    existingCourses.some(
      (course) =>
        String(course.id) !== String(currentId) &&
        String(course.code ?? '').trim().toUpperCase() === code.toUpperCase(),
    )
  ) {
    errors.code = 'Another course already uses this code.';
  }

  if (!instructor) errors.instructor = 'Instructor name is required.';
  else if (instructor.length < 2) errors.instructor = 'Use at least 2 characters.';
  else if (instructor.length > COURSE_LIMITS.instructor) {
    errors.instructor = `Keep the instructor name under ${COURSE_LIMITS.instructor} characters.`;
  }

  if (description.length > COURSE_LIMITS.description) {
    errors.description = `Keep the description under ${COURSE_LIMITS.description} characters.`;
  }

  return errors;
}

export function validateTask(values = {}, { courses = [] } = {}) {
  const errors = {};
  const title = String(values.title ?? '').trim();
  const description = String(values.description ?? '').trim();

  if (!title) errors.title = 'Task title is required.';
  else if (title.length < 3) errors.title = 'Use at least 3 characters.';
  else if (title.length > TASK_LIMITS.title) errors.title = `Keep the title under ${TASK_LIMITS.title} characters.`;

  if (courses.length === 0) {
    errors.courseId = 'Create a course before adding tasks.';
  } else if (!values.courseId) {
    errors.courseId = 'Please choose a course.';
  } else if (!courses.some((course) => String(course.id) === String(values.courseId))) {
    errors.courseId = 'The selected course no longer exists.';
  }

  if (!values.dueDate) {
    errors.dueDate = 'A due date is required.';
  } else if (!parseDateOnly(values.dueDate)) {
    errors.dueDate = 'Enter a valid date.';
  }

  if (!PRIORITY_META[values.priority]) errors.priority = 'Choose a priority.';
  if (!STATUS_META[values.status]) errors.status = 'Choose a status.';

  if (description.length > TASK_LIMITS.description) {
    errors.description = `Keep the description under ${TASK_LIMITS.description} characters.`;
  }

  return errors;
}

export function validateProfile(values = {}) {
  const errors = {};
  const name = String(values.name ?? '').trim();
  const email = String(values.email ?? '').trim();
  const university = String(values.university ?? '').trim();
  const major = String(values.major ?? '').trim();
  const bio = String(values.bio ?? '').trim();

  if (!name) errors.name = 'Your name is required.';
  else if (name.length < 2) errors.name = 'Use at least 2 characters.';
  else if (name.length > PROFILE_LIMITS.name) errors.name = `Keep your name under ${PROFILE_LIMITS.name} characters.`;

  if (!email) errors.email = 'Email address is required.';
  else if (!EMAIL_PATTERN.test(email)) errors.email = 'Enter a valid email address, e.g. name@university.edu.';
  else if (email.length > PROFILE_LIMITS.email) errors.email = `Keep the email under ${PROFILE_LIMITS.email} characters.`;

  if (university.length > PROFILE_LIMITS.university) {
    errors.university = `Keep the university name under ${PROFILE_LIMITS.university} characters.`;
  }
  if (major.length > PROFILE_LIMITS.major) {
    errors.major = `Keep the major under ${PROFILE_LIMITS.major} characters.`;
  }
  if (values.year && !STUDY_YEARS.includes(values.year)) errors.year = 'Choose a valid academic year.';
  if (bio.length > PROFILE_LIMITS.bio) errors.bio = `Keep your bio under ${PROFILE_LIMITS.bio} characters.`;
  if (values.avatarColor && !AVATAR_COLORS.some((color) => color.id === values.avatarColor)) {
    errors.avatarColor = 'Choose an avatar colour.';
  }

  return errors;
}

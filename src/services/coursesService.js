// ---------------------------------------------------------------------------
// Courses API service – all course endpoints live here (never in components).
//   GET    /courses        list
//   GET    /courses/:id    single
//   POST   /courses        create
//   PATCH  /courses/:id    update
//   DELETE /courses/:id    remove
// ---------------------------------------------------------------------------

import api from './api';

export async function getCourses() {
  const { data } = await api.get('/courses');
  return Array.isArray(data) ? data : [];
}

export async function getCourse(id) {
  const { data } = await api.get(`/courses/${encodeURIComponent(id)}`);
  return data;
}

export async function createCourse(payload) {
  const { data } = await api.post('/courses', payload);
  return data;
}

export async function updateCourse(id, payload) {
  const { data } = await api.patch(`/courses/${encodeURIComponent(id)}`, payload);
  return data;
}

export async function deleteCourse(id) {
  await api.delete(`/courses/${encodeURIComponent(id)}`);
}

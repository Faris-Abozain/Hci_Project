// ---------------------------------------------------------------------------
// Tasks API service – every task endpoint lives here.
//   GET    /tasks              list (optional ?courseId=…&status=…&priority=…)
//   GET    /tasks/:id          single
//   POST   /tasks              create
//   PATCH  /tasks/:id          update (also used for status changes)
//   DELETE /tasks/:id          remove
// ---------------------------------------------------------------------------

import api from './api';

export async function getTasks(params = {}) {
  const { data } = await api.get('/tasks', { params });
  return Array.isArray(data) ? data : [];
}

export async function getTask(id) {
  const { data } = await api.get(`/tasks/${encodeURIComponent(id)}`);
  return data;
}

/** Convenience wrapper around GET /tasks?courseId=… (server-side filtering). */
export async function getTasksByCourse(courseId) {
  return getTasks({ courseId });
}

export async function createTask(payload) {
  const { data } = await api.post('/tasks', payload);
  return data;
}

export async function updateTask(id, payload) {
  const { data } = await api.patch(`/tasks/${encodeURIComponent(id)}`, payload);
  return data;
}

/** PATCH /tasks/:id with only the status (and the updatedAt timestamp). */
export async function updateTaskStatus(id, status, updatedAt = new Date().toISOString()) {
  const { data } = await api.patch(`/tasks/${encodeURIComponent(id)}`, { status, updatedAt });
  return data;
}

export async function deleteTask(id) {
  await api.delete(`/tasks/${encodeURIComponent(id)}`);
}

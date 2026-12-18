import { createContext, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as coursesService from '../services/coursesService';
import * as tasksService from '../services/tasksService';
import * as profileService from '../services/profileService';
import { computeStats } from '../utils/taskHelpers';

export const AppDataContext = createContext(null);

const nowIso = () => new Date().toISOString();

/**
 * Central application data store.
 *
 * Holds courses, tasks and the student profile. Every mutation goes through
 * the Axios services first and only then updates local state with the record
 * returned by the API, so what you see always matches what is stored.
 */
export function AppDataProvider({ children }) {
  const [courses, setCourses] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const tasksRef = useRef(tasks);
  const didInitRef = useRef(false);
  useEffect(() => {
    tasksRef.current = tasks;
  }, [tasks]);

  // ------------------------------------------------------------------ load
  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [coursesData, tasksData, profileData] = await Promise.all([
        coursesService.getCourses(),
        tasksService.getTasks(),
        profileService.getProfile(),
      ]);
      setCourses(coursesData);
      setTasks(tasksData);
      setProfile(profileData);
    } catch (err) {
      setError(err?.message || 'Something went wrong while loading your data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // Guard against React 18 StrictMode running the effect twice in development.
    if (didInitRef.current) return;
    didInitRef.current = true;
    loadData();
  }, [loadData]);

  // --------------------------------------------------------------- courses
  const createCourse = useCallback(async (payload) => {
    const created = await coursesService.createCourse({ ...payload, createdAt: nowIso() });
    setCourses((previous) => [...previous, created]);
    return created;
  }, []);

  const updateCourse = useCallback(async (id, payload) => {
    const updated = await coursesService.updateCourse(id, payload);
    setCourses((previous) =>
      previous.map((course) => (String(course.id) === String(id) ? updated : course)),
    );
    return updated;
  }, []);

  /**
   * Deletes a course together with every task that belongs to it.
   * If a request fails half-way we reload from the API to stay consistent.
   */
  const deleteCourse = useCallback(
    async (id) => {
      const related = tasksRef.current.filter((task) => String(task.courseId) === String(id));
      try {
        await Promise.all(related.map((task) => tasksService.deleteTask(task.id)));
        await coursesService.deleteCourse(id);
      } catch (err) {
        await loadData();
        throw err;
      }
      setTasks((previous) => previous.filter((task) => String(task.courseId) !== String(id)));
      setCourses((previous) => previous.filter((course) => String(course.id) !== String(id)));
      return { deletedTasks: related.length };
    },
    [loadData],
  );

  // ----------------------------------------------------------------- tasks
  const createTask = useCallback(async (payload) => {
    const timestamp = nowIso();
    const created = await tasksService.createTask({
      ...payload,
      createdAt: timestamp,
      updatedAt: timestamp,
    });
    setTasks((previous) => [...previous, created]);
    return created;
  }, []);

  const updateTask = useCallback(async (id, payload) => {
    const updated = await tasksService.updateTask(id, { ...payload, updatedAt: nowIso() });
    setTasks((previous) => previous.map((task) => (String(task.id) === String(id) ? updated : task)));
    return updated;
  }, []);

  /**
   * Optimistic status update: the UI changes immediately, the PATCH request
   * confirms it, and the previous value is restored if the request fails.
   */
  const updateTaskStatus = useCallback(async (id, status) => {
    const original = tasksRef.current.find((task) => String(task.id) === String(id));
    if (!original) throw new Error('That task no longer exists.');
    if (original.status === status) return original;

    const optimistic = { ...original, status, updatedAt: nowIso() };
    setTasks((previous) =>
      previous.map((task) => (String(task.id) === String(id) ? optimistic : task)),
    );

    try {
      const updated = await tasksService.updateTaskStatus(id, status);
      setTasks((previous) =>
        previous.map((task) => (String(task.id) === String(id) ? updated : task)),
      );
      return updated;
    } catch (err) {
      setTasks((previous) =>
        previous.map((task) => (String(task.id) === String(id) ? original : task)),
      );
      throw err;
    }
  }, []);

  const deleteTask = useCallback(async (id) => {
    await tasksService.deleteTask(id);
    setTasks((previous) => previous.filter((task) => String(task.id) !== String(id)));
  }, []);

  // --------------------------------------------------------------- profile
  const updateProfile = useCallback(async (payload) => {
    const updated = await profileService.updateProfile(payload);
    setProfile(updated);
    return updated;
  }, []);

  // --------------------------------------------------------------- lookups
  const getCourseById = useCallback(
    (id) => courses.find((course) => String(course.id) === String(id)) ?? null,
    [courses],
  );

  const getTaskById = useCallback(
    (id) => tasks.find((task) => String(task.id) === String(id)) ?? null,
    [tasks],
  );

  // Derived dashboard numbers, recalculated only when the data changes.
  const stats = useMemo(() => computeStats(courses, tasks), [courses, tasks]);

  const value = useMemo(
    () => ({
      courses,
      tasks,
      profile,
      loading,
      error,
      stats,
      refresh: loadData,
      createCourse,
      updateCourse,
      deleteCourse,
      createTask,
      updateTask,
      updateTaskStatus,
      deleteTask,
      updateProfile,
      getCourseById,
      getTaskById,
    }),
    [
      courses,
      tasks,
      profile,
      loading,
      error,
      stats,
      loadData,
      createCourse,
      updateCourse,
      deleteCourse,
      createTask,
      updateTask,
      updateTaskStatus,
      deleteTask,
      updateProfile,
      getCourseById,
      getTaskById,
    ],
  );

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>;
}

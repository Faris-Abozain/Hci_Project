import { useContext } from 'react';
import { AppDataContext } from '../context/AppDataContext';

/**
 * Access the central application store:
 * { courses, tasks, profile, loading, error, stats, refresh, createCourse,
 *   updateCourse, deleteCourse, createTask, updateTask, updateTaskStatus,
 *   deleteTask, updateProfile, getCourseById, getTaskById }
 */
export function useAppData() {
  const context = useContext(AppDataContext);
  if (!context) {
    throw new Error('useAppData must be used inside an <AppDataProvider>.');
  }
  return context;
}

import { useCallback, useState } from 'react';
import { useAppData } from './useAppData';
import { useToast } from './useToast';
import { getStatusMeta } from '../utils/constants';

/**
 * Shared "change a task's status" behaviour used by the Tasks list, the Task
 * details page and the Course details page: optimistic update (in context),
 * success toast, error toast + rollback, and a busy flag for disabled states.
 */
export function useTaskStatusUpdate() {
  const { updateTaskStatus } = useAppData();
  const toast = useToast();
  const [busyId, setBusyId] = useState(null);

  const changeStatus = useCallback(
    async (task, status) => {
      if (!task || task.status === status) return;
      setBusyId(task.id);
      try {
        await updateTaskStatus(task.id, status);
        if (status === 'completed') {
          toast.success(`“${task.title}” marked as completed.`);
        } else {
          toast.success(`“${task.title}” moved to ${getStatusMeta(status).label}.`);
        }
      } catch (error) {
        toast.error(error?.message || 'Could not update the task status. Please try again.');
      } finally {
        setBusyId(null);
      }
    },
    [updateTaskStatus, toast],
  );

  return { busyId, changeStatus };
}

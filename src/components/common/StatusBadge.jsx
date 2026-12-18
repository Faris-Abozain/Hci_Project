import Badge from './Badge';
import { getStatusMeta } from '../../utils/constants';

/** Coloured pill showing a task status (To Do / In Progress / Completed). */
export default function StatusBadge({ status, size = 'md', className = '' }) {
  const meta = getStatusMeta(status);
  return (
    <Badge tone={meta.tone} size={size} dot className={className}>
      {meta.label}
    </Badge>
  );
}

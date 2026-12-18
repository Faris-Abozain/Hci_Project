import { Flag } from 'lucide-react';
import Badge from './Badge';
import { getPriorityMeta } from '../../utils/constants';

/** Coloured pill with a flag icon showing a task priority. */
export default function PriorityBadge({ priority, size = 'md', className = '' }) {
  const meta = getPriorityMeta(priority);
  return (
    <Badge tone={meta.tone} size={size} icon={Flag} className={`badge--priority ${className}`.trim()}>
      {meta.label}
    </Badge>
  );
}

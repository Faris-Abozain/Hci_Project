import { ChevronDown } from 'lucide-react';
import { STATUS_META, STATUS_VALUES, getStatusMeta } from '../../utils/constants';

/**
 * Status pill that doubles as a native <select>, so a status can be changed in
 * one click from any task row. Colour follows the current status.
 */
export default function StatusSelect({ value, onChange, disabled = false, size = 'md', label = 'Task status' }) {
  const meta = getStatusMeta(value);
  return (
    <span
      className={`status-select status-select--${meta.tone} status-select--${size} ${disabled ? 'is-busy' : ''}`.trim()}
    >
      <span className="status-select__dot" aria-hidden="true" />
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        disabled={disabled}
        aria-label={label}
      >
        {STATUS_VALUES.map((status) => (
          <option key={status} value={status}>
            {STATUS_META[status].label}
          </option>
        ))}
      </select>
      <ChevronDown size={13} className="status-select__chevron" aria-hidden="true" />
    </span>
  );
}

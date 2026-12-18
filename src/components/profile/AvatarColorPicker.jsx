import { Check } from 'lucide-react';
import { AVATAR_COLORS } from '../../utils/constants';
import { getInitials } from '../../utils/format';

/** Swatch picker for the avatar gradient. Renders live initials previews. */
export default function AvatarColorPicker({ name, value, onChange, disabled = false }) {
  const initials = getInitials(name || 'Student');
  return (
    <div className="avatar-picker" role="group" aria-label="Avatar colour">
      {AVATAR_COLORS.map((color) => {
        const active = color.id === value;
        return (
          <button
            key={color.id}
            type="button"
            className={`avatar-picker__swatch ${active ? 'is-active' : ''}`.trim()}
            style={{ backgroundImage: color.gradient }}
            onClick={() => onChange(color.id)}
            aria-label={color.label}
            aria-pressed={active}
            title={color.label}
            disabled={disabled}
          >
            <span aria-hidden="true">{active ? <Check size={16} strokeWidth={3} /> : initials.slice(0, 1)}</span>
          </button>
        );
      })}
    </div>
  );
}

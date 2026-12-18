import { AVATAR_COLORS } from '../../utils/constants';
import { getInitials } from '../../utils/format';

/** Initials avatar with a selectable gradient background. */
export default function Avatar({ name = '', color = 'indigo', size = 'md', className = '' }) {
  const palette = AVATAR_COLORS.find((option) => option.id === color) ?? AVATAR_COLORS[0];
  return (
    <span
      className={`avatar avatar--${size} ${className}`.trim()}
      style={{ backgroundImage: palette.gradient }}
      aria-hidden="true"
    >
      {getInitials(name)}
    </span>
  );
}

import { forwardRef } from 'react';

/** Square icon-only button with an accessible label. */
const IconButton = forwardRef(function IconButton(
  { icon: Icon, label, variant = 'ghost', size = 'md', className = '', type = 'button', ...rest },
  ref,
) {
  const iconSize = size === 'sm' ? 15 : size === 'lg' ? 20 : 18;
  return (
    <button
      ref={ref}
      type={type}
      className={`icon-btn icon-btn--${variant} icon-btn--${size} ${className}`.trim()}
      aria-label={label}
      title={label}
      {...rest}
    >
      <Icon size={iconSize} strokeWidth={2} aria-hidden="true" />
    </button>
  );
});

export default IconButton;

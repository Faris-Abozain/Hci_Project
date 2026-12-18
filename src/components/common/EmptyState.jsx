import { Inbox } from 'lucide-react';

/** Friendly empty state with an icon, explanation and an optional action. */
export default function EmptyState({
  icon: Icon = Inbox,
  title,
  description,
  action = null,
  compact = false,
  tone = 'default',
  className = '',
  children,
}) {
  return (
    <div
      className={`empty-state empty-state--${tone} ${compact ? 'empty-state--compact' : ''} ${className}`.trim()}
    >
      <span className="empty-state__icon" aria-hidden="true">
        <Icon size={compact ? 20 : 26} strokeWidth={1.8} />
      </span>
      <h3 className="empty-state__title">{title}</h3>
      {description && <p className="empty-state__text">{description}</p>}
      {action && <div className="empty-state__actions">{action}</div>}
      {children}
    </div>
  );
}

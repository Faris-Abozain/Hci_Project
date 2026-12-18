import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, Bell, BellOff, CalendarClock, Clock } from 'lucide-react';
import EmptyState from '../common/EmptyState';
import { useAppData } from '../../hooks/useAppData';
import { useClickOutside } from '../../hooks/useClickOutside';
import { buildNotifications } from '../../utils/notificationHelpers';
import { READ_NOTIFICATIONS_KEY } from '../../utils/constants';

const TYPE_ICONS = { overdue: AlertTriangle, today: Clock, soon: CalendarClock };

function readStoredKeys() {
  try {
    const raw = window.localStorage.getItem(READ_NOTIFICATIONS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((key) => typeof key === 'string') : [];
  } catch {
    return [];
  }
}

/**
 * Functional notifications bell: lists overdue tasks and deadlines in the next
 * three days, tracks "read" state in localStorage and links to each task.
 */
export default function NotificationMenu() {
  const { tasks } = useAppData();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [readKeys, setReadKeys] = useState(readStoredKeys);
  const rootRef = useRef(null);
  const close = useCallback(() => setOpen(false), []);
  useClickOutside(rootRef, close, open);

  useEffect(() => {
    if (!open) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open]);

  useEffect(() => {
    try {
      window.localStorage.setItem(READ_NOTIFICATIONS_KEY, JSON.stringify(readKeys.slice(-200)));
    } catch {
      /* ignore write errors */
    }
  }, [readKeys]);

  const notifications = useMemo(() => buildNotifications(tasks), [tasks]);
  const unread = useMemo(
    () => notifications.filter((item) => !readKeys.includes(item.key)),
    [notifications, readKeys],
  );

  const markAllRead = () => {
    setReadKeys((previous) => Array.from(new Set([...previous, ...notifications.map((item) => item.key)])));
  };

  const handleSelect = (item) => {
    setReadKeys((previous) => (previous.includes(item.key) ? previous : [...previous, item.key]));
    setOpen(false);
    navigate(item.to);
  };

  return (
    <div className="notif" ref={rootRef}>
      <button
        type="button"
        className="topbar__icon-btn"
        onClick={() => setOpen((value) => !value)}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={unread.length ? `Notifications, ${unread.length} unread` : 'Notifications'}
        title="Notifications"
      >
        <Bell size={19} aria-hidden="true" />
        {unread.length > 0 && (
          <span className="notif__count" aria-hidden="true">
            {unread.length > 9 ? '9+' : unread.length}
          </span>
        )}
      </button>

      {open && (
        <div className="notif__panel" role="dialog" aria-label="Notifications">
          <div className="notif__header">
            <div>
              <h3 className="notif__title">Notifications</h3>
              <p className="notif__subtitle">
                {notifications.length
                  ? `${unread.length} unread deadline alert${unread.length === 1 ? '' : 's'}`
                  : 'Deadline alerts'}
              </p>
            </div>
            {unread.length > 0 && (
              <button type="button" className="link-btn" onClick={markAllRead}>
                Mark all as read
              </button>
            )}
          </div>

          {notifications.length === 0 ? (
            <EmptyState
              compact
              icon={BellOff}
              title="You’re all caught up"
              description="No overdue tasks or deadlines in the next three days."
            />
          ) : (
            <ul className="notif__list">
              {notifications.map((item) => {
                const Icon = TYPE_ICONS[item.type] ?? Bell;
                const isUnread = unread.some((entry) => entry.key === item.key);
                return (
                  <li key={item.key}>
                    <button
                      type="button"
                      className={`notif__item ${isUnread ? 'is-unread' : ''}`.trim()}
                      onClick={() => handleSelect(item)}
                    >
                      <span className={`notif__icon notif__icon--${item.tone}`} aria-hidden="true">
                        <Icon size={16} />
                      </span>
                      <span className="notif__text">
                        <span className="notif__item-title">{item.title}</span>
                        <span className="notif__item-message">{item.message}</span>
                      </span>
                      {isUnread && <span className="notif__dot" aria-hidden="true" />}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AlertTriangle, Trash2, X } from 'lucide-react';
import Button from './Button';
import IconButton from './IconButton';

const EXIT_MS = 200;
const FOCUSABLE =
  'button:not([disabled]), a[href], input:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Reusable confirmation dialog built on React.createPortal.
 * Used before destructive actions (deleting a course or a task).
 *   - Cancel / confirm buttons, animated overlay, Escape + overlay click cancel
 *   - Focus starts on "Cancel" (the safe option) via useRef
 *   - Returns focus to the element that opened it
 */
export default function ConfirmDialog({
  open,
  title = 'Are you sure?',
  message,
  confirmLabel = 'Delete',
  cancelLabel = 'Cancel',
  tone = 'danger',
  icon: IconOverride = null,
  loading = false,
  onConfirm,
  onCancel,
}) {
  const id = useId();
  const titleId = `${id}-confirm-title`;
  const messageId = `${id}-confirm-message`;
  const [mounted, setMounted] = useState(Boolean(open));
  const [visible, setVisible] = useState(false);
  const dialogRef = useRef(null);
  const cancelRef = useRef(null);
  const previousFocusRef = useRef(null);
  const overlayPressRef = useRef(false);

  // Keep the last non-empty copy around so the dialog doesn't go blank while
  // it animates out after the page has already cleared its state.
  const lastCopyRef = useRef({ title, message });
  if (open) lastCopyRef.current = { title, message };
  const shownTitle = open ? title : lastCopyRef.current.title ?? title;
  const shownMessage = open ? message : lastCopyRef.current.message ?? message;

  useEffect(() => {
    let frameA;
    let frameB;
    let timer;
    if (open) {
      setMounted(true);
      frameA = requestAnimationFrame(() => {
        frameB = requestAnimationFrame(() => setVisible(true));
      });
    } else {
      setVisible(false);
      timer = setTimeout(() => setMounted(false), EXIT_MS);
    }
    return () => {
      cancelAnimationFrame(frameA);
      cancelAnimationFrame(frameB);
      clearTimeout(timer);
    };
  }, [open]);

  useEffect(() => {
    if (!mounted) return undefined;
    previousFocusRef.current = document.activeElement;
    const { body } = document;
    const previousOverflow = body.style.overflow;
    body.style.overflow = 'hidden';
    const focusTimer = setTimeout(() => cancelRef.current?.focus(), 60);
    return () => {
      clearTimeout(focusTimer);
      body.style.overflow = previousOverflow;
      const previous = previousFocusRef.current;
      if (previous instanceof HTMLElement && document.contains(previous)) {
        previous.focus({ preventScroll: true });
      }
    };
  }, [mounted]);

  const handleKeyDown = useCallback(
    (event) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        if (!loading) onCancel?.();
        return;
      }
      if (event.key !== 'Tab') return;
      const container = dialogRef.current;
      if (!container) return;
      const nodes = Array.from(container.querySelectorAll(FOCUSABLE));
      if (nodes.length === 0) return;
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    },
    [loading, onCancel],
  );

  const handleOverlayMouseDown = (event) => {
    overlayPressRef.current = event.target === event.currentTarget;
  };

  const handleOverlayClick = (event) => {
    const startedOnOverlay = overlayPressRef.current;
    overlayPressRef.current = false;
    if (startedOnOverlay && event.target === event.currentTarget && !loading) onCancel?.();
  };

  if (!mounted || typeof document === 'undefined') return null;

  const Icon = IconOverride ?? (tone === 'danger' ? Trash2 : AlertTriangle);

  return createPortal(
    <div
      className={`confirm-overlay ${visible ? 'is-open' : ''}`}
      onMouseDown={handleOverlayMouseDown}
      onClick={handleOverlayClick}
      onKeyDown={handleKeyDown}
    >
      <div
        ref={dialogRef}
        className={`confirm confirm--${tone}`}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={messageId}
        tabIndex={-1}
      >
        <div className="confirm__top">
          <span className="confirm__icon" aria-hidden="true">
            <Icon size={22} strokeWidth={2} />
          </span>
          <IconButton icon={X} label="Close dialog" onClick={onCancel} disabled={loading} />
        </div>
        <h2 className="confirm__title" id={titleId}>
          {shownTitle}
        </h2>
        <p className="confirm__message" id={messageId}>
          {shownMessage}
        </p>
        <div className="confirm__actions">
          <Button ref={cancelRef} variant="secondary" onClick={onCancel} disabled={loading}>
            {cancelLabel}
          </Button>
          <Button
            variant={tone === 'danger' ? 'danger' : 'primary'}
            onClick={onConfirm}
            loading={loading}
            leftIcon={Icon}
          >
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>,
    document.body,
  );
}

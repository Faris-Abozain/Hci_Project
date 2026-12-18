import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import IconButton from './IconButton';

const EXIT_MS = 200;
const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Accessible modal rendered through a React portal (document.body).
 *
 *  - animated open / close (stays mounted for the exit transition)
 *  - focuses `initialFocusRef.current` (useRef from the parent form) on open
 *  - Escape / overlay click to close, Tab focus trap, restores focus on close
 *  - locks page scrolling while open
 */
export default function Modal({
  open,
  onClose,
  title,
  description,
  children,
  footer = null,
  size = 'md',
  initialFocusRef = null,
  closeOnOverlay = true,
  closeOnEsc = true,
  ariaLabel,
}) {
  const id = useId();
  const titleId = `${id}-title`;
  const descriptionId = `${id}-description`;
  const [mounted, setMounted] = useState(Boolean(open));
  const [visible, setVisible] = useState(false);
  const dialogRef = useRef(null);
  const overlayPressRef = useRef(false);

  // Mount immediately on open, unmount after the exit animation on close.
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

  // Autofocus the first relevant input and restore focus afterwards.
  useEffect(() => {
    if (!open || !mounted) return undefined;
    const previouslyFocused = document.activeElement;
    const focusTimer = setTimeout(() => {
      const target =
        initialFocusRef?.current ??
        dialogRef.current?.querySelector('[data-autofocus]') ??
        dialogRef.current;
      target?.focus?.({ preventScroll: true });
    }, 80);
    return () => {
      clearTimeout(focusTimer);
      if (previouslyFocused instanceof HTMLElement && document.contains(previouslyFocused)) {
        previouslyFocused.focus({ preventScroll: true });
      }
    };
  }, [open, mounted, initialFocusRef]);

  // Lock background scrolling while the modal exists in the DOM.
  useEffect(() => {
    if (!mounted) return undefined;
    const { body } = document;
    const previousOverflow = body.style.overflow;
    body.style.overflow = 'hidden';
    return () => {
      body.style.overflow = previousOverflow;
    };
  }, [mounted]);

  const handleKeyDown = useCallback(
    (event) => {
      if (event.key === 'Escape') {
        if (closeOnEsc) {
          event.stopPropagation();
          onClose?.();
        }
        return;
      }
      if (event.key !== 'Tab') return;
      const container = dialogRef.current;
      if (!container) return;
      const nodes = Array.from(container.querySelectorAll(FOCUSABLE)).filter(
        (element) => element.offsetParent !== null || element === document.activeElement,
      );
      if (nodes.length === 0) {
        event.preventDefault();
        return;
      }
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      const active = document.activeElement;
      const outside = !container.contains(active);
      if (event.shiftKey && (active === first || outside)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (active === last || outside)) {
        event.preventDefault();
        first.focus();
      }
    },
    [closeOnEsc, onClose],
  );

  const handleOverlayMouseDown = (event) => {
    overlayPressRef.current = event.target === event.currentTarget;
  };

  const handleOverlayClick = (event) => {
    const startedOnOverlay = overlayPressRef.current;
    overlayPressRef.current = false;
    if (startedOnOverlay && event.target === event.currentTarget && closeOnOverlay) {
      onClose?.();
    }
  };

  if (!mounted || typeof document === 'undefined') return null;

  return createPortal(
    <div
      className={`modal-overlay ${visible ? 'is-open' : ''}`}
      onMouseDown={handleOverlayMouseDown}
      onClick={handleOverlayClick}
      onKeyDown={handleKeyDown}
    >
      <div
        ref={dialogRef}
        className={`modal modal--${size}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
        aria-describedby={description ? descriptionId : undefined}
        aria-label={!title ? ariaLabel : undefined}
        tabIndex={-1}
      >
        <header className="modal__header">
          <div className="modal__heading">
            {title && (
              <h2 className="modal__title" id={titleId}>
                {title}
              </h2>
            )}
            {description && (
              <p className="modal__description" id={descriptionId}>
                {description}
              </p>
            )}
          </div>
          <IconButton icon={X} label="Close dialog" onClick={onClose} className="modal__close" />
        </header>
        <div className="modal__body">{children}</div>
        {footer && <footer className="modal__footer">{footer}</footer>}
      </div>
    </div>,
    document.body,
  );
}

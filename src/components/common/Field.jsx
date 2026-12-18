import { AlertCircle } from 'lucide-react';

/**
 * Form field wrapper: label, optional hint, and validation message.
 * The error paragraph gets id `${id}-error` so inputs can reference it with
 * aria-describedby.
 */
export default function Field({ id, label, error, hint, required = false, className = '', children }) {
  return (
    <div className={`field ${error ? 'field--invalid' : ''} ${className}`.trim()}>
      {label && (
        <label className="field__label" htmlFor={id}>
          {label}
          {required && (
            <span className="field__required" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}
      {children}
      {error ? (
        <p className="field__error" id={`${id}-error`} role="alert">
          <AlertCircle size={13} aria-hidden="true" />
          <span>{error}</span>
        </p>
      ) : hint ? (
        <p className="field__hint" id={`${id}-hint`}>
          {hint}
        </p>
      ) : null}
    </div>
  );
}

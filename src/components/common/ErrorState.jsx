import { RefreshCw, WifiOff } from 'lucide-react';
import Button from './Button';

/** Error state with a retry action, used whenever an API call fails. */
export default function ErrorState({
  title = 'We couldn’t load your data',
  message = 'Something went wrong while talking to the Campus Flow API.',
  onRetry,
  retrying = false,
  className = '',
}) {
  return (
    <div className={`error-state ${className}`.trim()} role="alert">
      <span className="error-state__icon" aria-hidden="true">
        <WifiOff size={26} strokeWidth={1.8} />
      </span>
      <h3 className="error-state__title">{title}</h3>
      <p className="error-state__text">{message}</p>
      {onRetry && (
        <Button variant="secondary" leftIcon={RefreshCw} onClick={onRetry} loading={retrying}>
          Try again
        </Button>
      )}
    </div>
  );
}

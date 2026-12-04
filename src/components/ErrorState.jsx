import { AlertCircle, RefreshCw } from 'lucide-react';

export function ErrorState({
  title = 'Unable to load',
  message = 'Something went wrong while fetching data.',
  onRetry,
  actionLabel = 'Try again',
  icon: Icon = AlertCircle,
}) {
  return (
    <div className="error-state" role="status">
      <div className="error-state-title">
        <Icon size={18} aria-hidden="true" />
        <span>{title}</span>
      </div>
      <p style={{ fontSize: 13, lineHeight: 1.5 }}>{message}</p>
      {onRetry && (
        <button type="button" className="btn btn-secondary" onClick={onRetry} style={{ minHeight: 40, padding: '0 14px', fontSize: 13 }}>
          <RefreshCw size={15} aria-hidden="true" />
          <span>{actionLabel}</span>
        </button>
      )}
    </div>
  );
}

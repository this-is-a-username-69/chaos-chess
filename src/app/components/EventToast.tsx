interface EventToastProps {
  message: string | null;
  onDismiss: () => void;
}

export function EventToast({ message, onDismiss }: EventToastProps) {
  if (!message) return null;
  return (
    <div className="event-toast" role="status" aria-live="polite">
      <span>{message}</span>
      <button
        type="button"
        className="toast-dismiss"
        aria-label="Dismiss notification"
        onClick={onDismiss}
      >
        &times;
      </button>
    </div>
  );
}

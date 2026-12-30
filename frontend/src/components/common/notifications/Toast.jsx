
import { useEffect } from "react";
import "./Toast.css";

function Toast({ notification, onClose }) {
  useEffect(() => {
    if (!notification) return;

    const timer = setTimeout(onClose, notification.duration || 3500);

    return () => clearTimeout(timer);
  }, [notification, onClose]);

  if (!notification) return null;

  const icons = {
    success: "✓",
    error: "!",
    warning: "!",
    info: "i",
  };

  return (
    <div
      className={`h2m-toast ${notification.type || "info"}`}
      role="status"
      aria-live="polite"
    >
      <span className="h2m-toast-icon">
        {icons[notification.type] || icons.info}
      </span>

      <div className="h2m-toast-content">
        <strong>{notification.title || notification.type || "Notification"}</strong>
        <p>{notification.message}</p>
      </div>

      <button
        type="button"
        className="h2m-toast-close"
        onClick={onClose}
        aria-label="Close notification"
      >
        ×
      </button>
    </div>
  );
}

export default Toast;

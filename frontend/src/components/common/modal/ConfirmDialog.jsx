
import "./ConfirmDialog.css";

function ConfirmDialog({
  open,
  title,
  message,
  confirmText = "Confirm",
  cancelText = "Cancel",
  variant = "primary",
  onConfirm,
  onCancel,
}) {
  if (!open) return null;

  return (
    <div
      className="h2m-dialog-overlay"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onCancel();
        }
      }}
    >
      <section
        className="h2m-confirm-dialog"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="h2m-dialog-title"
        aria-describedby="h2m-dialog-message"
      >
        <div className={`h2m-dialog-icon ${variant}`}>
          {variant === "danger" ? "!" : "?"}
        </div>

        <h2 id="h2m-dialog-title">{title}</h2>

        <p id="h2m-dialog-message">{message}</p>

        <div className="h2m-dialog-actions">
          <button
            type="button"
            className="h2m-dialog-cancel"
            onClick={onCancel}
          >
            {cancelText}
          </button>

          <button
            type="button"
            className={`h2m-dialog-confirm ${variant}`}
            onClick={onConfirm}
          >
            {confirmText}
          </button>
        </div>
      </section>
    </div>
  );
}

export default ConfirmDialog;

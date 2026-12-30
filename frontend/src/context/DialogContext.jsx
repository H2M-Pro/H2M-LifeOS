
import {
  createContext,
  useCallback,
  useContext,
  useState,
} from "react";

import ConfirmDialog from "../components/common/modal/ConfirmDialog";
import Toast from "../components/common/notifications/Toast";

const DialogContext = createContext(null);

export function DialogProvider({ children }) {
  const [dialog, setDialog] = useState(null);
  const [notification, setNotification] = useState(null);
  const [toastId, setToastId] = useState(0);

  const confirm = useCallback((options = {}) => {
    return new Promise((resolve) => {
      setDialog({
        title: options.title || "Are you sure?",
        message: options.message || "Please confirm this action.",
        confirmText: options.confirmText || "Confirm",
        cancelText: options.cancelText || "Cancel",
        variant: options.variant || "primary",
        resolve,
      });
    });
  }, []);

  const closeDialog = useCallback((result) => {
    setDialog((current) => {
      if (current?.resolve) {
        current.resolve(result);
      }

      return null;
    });
  }, []);

  const notify = useCallback((options = {}) => {
    setToastId((id) => id + 1);

    setNotification({
      id: toastId + 1,
      type: options.type || "info",
      title: options.title,
      message: options.message || "",
      duration: options.duration || 3500,
    });
  }, [toastId]);

  const closeToast = useCallback(() => {
    setNotification(null);
  }, []);

  const value = {
    confirm,
    notify,
  };

  return (
    <DialogContext.Provider value={value}>
      {children}

      <ConfirmDialog
        open={Boolean(dialog)}
        title={dialog?.title}
        message={dialog?.message}
        confirmText={dialog?.confirmText}
        cancelText={dialog?.cancelText}
        variant={dialog?.variant}
        onConfirm={() => closeDialog(true)}
        onCancel={() => closeDialog(false)}
      />

      <Toast
        key={notification?.id}
        notification={notification}
        onClose={closeToast}
      />
    </DialogContext.Provider>
  );
}

export function useDialog() {
  const context = useContext(DialogContext);

  if (!context) {
    throw new Error(
      "useDialog must be used inside a DialogProvider"
    );
  }

  return context;
}

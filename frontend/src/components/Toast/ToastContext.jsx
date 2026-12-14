import { createContext, useCallback, useContext, useState } from "react";
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Info,
  X,
} from "lucide-react";
import "./toast.css";

const ToastContext = createContext(null);

const ICONS = {
  success: CheckCircle2,
  error: AlertCircle,
  warning: AlertTriangle,
  info: Info,
};

let toastIdCounter = 0;

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const showToast = useCallback(
    (message, type = "info", duration = 4000) => {
      if (!message) return;
      const id = ++toastIdCounter;

      setToasts((prev) => [...prev.slice(-4), { id, message, type, duration }]);

      if (duration > 0) {
        setTimeout(() => {
          dismissToast(id);
        }, duration);
      }
    },
    [dismissToast]
  );

  return (
    <ToastContext.Provider value={{ showToast, dismissToast }}>
      {children}
      <div
        className="hh-toast-viewport"
        aria-live="polite"
        aria-atomic="false"
      >
        {toasts.map((item) => {
          const Icon = ICONS[item.type] || Info;
          return (
            <div
              key={item.id}
              className={`hh-toast hh-toast--${item.type}`}
              role={item.type === "error" ? "alert" : "status"}
            >
              <span className="hh-toast-icon">
                <Icon size={18} />
              </span>
              <p className="hh-toast-message">{item.message}</p>
              <button
                type="button"
                className="hh-toast-close"
                onClick={() => dismissToast(item.id)}
                aria-label="Dismiss notification"
              >
                <X size={15} />
              </button>
              {item.duration > 0 && (
                <span
                  className="hh-toast-progress"
                  style={{ animationDuration: `${item.duration}ms` }}
                />
              )}
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return context;
};

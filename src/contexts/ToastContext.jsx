import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import * as FiIcons from 'react-icons/fi';
import SafeIcon from '../common/SafeIcon';

const { FiCheckCircle, FiAlertCircle, FiInfo, FiX } = FiIcons;

const ToastContext = createContext(null);

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast doit être utilisé à l'intérieur d'un ToastProvider");
  }
  return context;
};

const VARIANTS = {
  success: { icon: FiCheckCircle, className: 'bg-green-600' },
  error: { icon: FiAlertCircle, className: 'bg-red-600' },
  info: { icon: FiInfo, className: 'bg-blue-600' },
};

/**
 * Retours utilisateur centralisés.
 * Avant, les échecs partaient dans `console.error` : l'utilisateur cliquait sur
 * « Générer », rien ne se passait, et aucun message n'expliquait pourquoi.
 */
export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const dismiss = useCallback((id) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const notify = useCallback(
    (message, { variant = 'info', duration = 4500 } = {}) => {
      const id = `${Date.now()}-${Math.random().toString(16).slice(2)}`;
      setToasts((current) => [...current, { id, message, variant }]);
      if (duration > 0) {
        setTimeout(() => dismiss(id), duration);
      }
      return id;
    },
    [dismiss]
  );

  const value = useMemo(
    () => ({
      notify,
      success: (message, options) => notify(message, { ...options, variant: 'success' }),
      error: (message, options) => notify(message, { ...options, variant: 'error' }),
      info: (message, options) => notify(message, { ...options, variant: 'info' }),
      dismiss,
    }),
    [notify, dismiss]
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        className="fixed inset-x-0 bottom-4 z-[100] flex flex-col items-center gap-2 px-4 pointer-events-none no-print"
        role="status"
        aria-live="polite"
      >
        <AnimatePresence initial={false}>
          {toasts.map((toast) => {
            const variant = VARIANTS[toast.variant] || VARIANTS.info;
            return (
              <motion.div
                key={toast.id}
                initial={{ opacity: 0, y: 20, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.96 }}
                className={`${variant.className} pointer-events-auto flex w-full max-w-md items-start gap-3 rounded-lg px-4 py-3 text-white shadow-lg`}
              >
                <SafeIcon icon={variant.icon} className="mt-0.5 h-5 w-5 flex-shrink-0" />
                <p className="flex-1 text-sm">{toast.message}</p>
                <button
                  type="button"
                  onClick={() => dismiss(toast.id)}
                  className="rounded p-0.5 text-white/80 transition-colors hover:text-white focus:outline-none focus:ring-2 focus:ring-white"
                  aria-label="Fermer la notification"
                >
                  <SafeIcon icon={FiX} className="h-4 w-4" />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
};

import React from 'react';
import { CheckCircle2, Info, AlertCircle, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useApp();

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-20 lg:bottom-6 right-4 z-50 flex flex-col gap-2 max-w-xs w-full pointer-events-none"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const Icon =
          toast.tone === 'error'
            ? AlertCircle
            : toast.tone === 'info'
            ? Info
            : CheckCircle2;
        const iconColor =
          toast.tone === 'error'
            ? 'text-red-600 dark:text-red-400'
            : toast.tone === 'info'
            ? 'text-[#0071E3] dark:text-[#2997FF]'
            : 'text-emerald-600 dark:text-emerald-400';

        return (
          <div
            key={toast.id}
            className="pointer-events-auto flex items-center justify-between gap-3 rounded-xl bg-white/95 dark:bg-[#1C1E24]/95 backdrop-blur-md border border-black/10 dark:border-white/10 px-4 py-3 shadow-lg text-sm text-[#1D1D1F] dark:text-[#F5F5F7]"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <Icon className={`w-4 h-4 shrink-0 ${iconColor}`} />
              <span className="truncate font-medium">{toast.text}</span>
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="text-[#6E6E73] hover:text-[#1D1D1F] dark:text-[#98989D] dark:hover:text-white p-1"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};

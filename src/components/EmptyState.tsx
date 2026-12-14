import React from 'react';
import { LucideIcon } from 'lucide-react';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  secondaryLabel?: string;
  onSecondaryAction?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
  secondaryLabel,
  onSecondaryAction,
}) => {
  return (
    <div className="rounded-2xl bg-white dark:bg-[#16181D] border border-black/6 dark:border-white/8 px-6 py-12 text-center">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F5F5F7] dark:bg-[#1E2028] text-[#6E6E73] dark:text-[#98989D]">
        <Icon className="w-6 h-6 stroke-[1.75]" />
      </div>
      <h3 className="mt-4 text-base font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
        {title}
      </h3>
      <p className="mt-1.5 mx-auto max-w-sm text-sm text-[#6E6E73] dark:text-[#98989D] leading-relaxed">
        {description}
      </p>
      {(actionLabel || secondaryLabel) && (
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          {actionLabel && onAction && (
            <button
              type="button"
              onClick={onAction}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#0071E3] text-white text-sm font-medium hover:bg-[#0062C4] active:scale-[0.98] transition-all whitespace-nowrap"
            >
              {actionLabel}
            </button>
          )}
          {secondaryLabel && onSecondaryAction && (
            <button
              type="button"
              onClick={onSecondaryAction}
              className="min-h-[44px] px-5 py-2.5 rounded-xl border border-black/10 dark:border-white/12 bg-white dark:bg-[#1E2028] text-[#1D1D1F] dark:text-[#F5F5F7] text-sm font-medium hover:bg-neutral-50 dark:hover:bg-[#262933] transition-colors whitespace-nowrap"
            >
              {secondaryLabel}
            </button>
          )}
        </div>
      )}
    </div>
  );
};

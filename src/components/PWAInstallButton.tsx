import React, { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  compact?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ compact = false }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className={`inline-flex items-center justify-center gap-2 rounded-xl bg-[#0071E3] text-white font-medium transition-colors hover:bg-[#0062C4] active:scale-[0.98] whitespace-nowrap shrink-0 ${
          compact ? 'px-3 py-2 text-xs min-h-[40px]' : 'px-4 py-2.5 text-sm min-h-[44px]'
        }`}
      >
        <Download className="w-4 h-4 shrink-0" />
        <span>Install App</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={`inline-flex items-center justify-center gap-2 rounded-xl border border-black/10 dark:border-white/15 bg-white dark:bg-[#1C1E24] text-[#1D1D1F] dark:text-[#F5F5F7] font-medium transition-colors hover:bg-neutral-50 dark:hover:bg-[#24272F] whitespace-nowrap shrink-0 ${
            compact ? 'px-3 py-2 text-xs min-h-[40px]' : 'px-4 py-2.5 text-sm min-h-[44px]'
          }`}
        >
          <Share className="w-4 h-4 shrink-0 text-[#0071E3] dark:text-[#2997FF]" />
          <span>Add to Home Screen</span>
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 backdrop-blur-sm p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-install-title"
          >
            <div className="w-full max-w-md rounded-2xl bg-white dark:bg-[#16181D] border border-black/8 dark:border-white/10 p-6 shadow-xl">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3
                    id="ios-install-title"
                    className="text-lg font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]"
                  >
                    Add to iPhone / iPad Home Screen
                  </h3>
                  <p className="mt-1 text-sm text-[#6E6E73] dark:text-[#98989D]">
                    Install Student Productivity as an offline app on your device.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Close guide"
                  className="min-h-[44px] min-w-[44px] -mr-2 -mt-2 flex items-center justify-center rounded-xl text-[#6E6E73] hover:text-[#1D1D1F] dark:text-[#98989D] dark:hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <ol className="mt-5 space-y-3 text-sm text-[#1D1D1F] dark:text-[#E5E5EA]">
                <li className="flex gap-3">
                  <span className="font-mono text-xs font-semibold text-[#0071E3] dark:text-[#2997FF] pt-0.5">
                    01.
                  </span>
                  <span>
                    Open this page in <strong>Safari</strong> on your iPhone or iPad.
                  </span>
                </li>
                <li className="flex gap-3">
                  <span className="font-mono text-xs font-semibold text-[#0071E3] dark:text-[#2997FF] pt-0.5">
                    02.
                  </span>
                  <span>
                    Tap the <strong>Share</strong> icon in the Safari toolbar (the square with an upward arrow).
                  </span>
                </li>
                <li className="flex gap-3">
                  <span className="font-mono text-xs font-semibold text-[#0071E3] dark:text-[#2997FF] pt-0.5">
                    03.
                  </span>
                  <span>
                    Scroll down and tap <strong>Add to Home Screen</strong>, then tap <strong>Add</strong>.
                  </span>
                </li>
              </ol>

              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-6 w-full min-h-[44px] rounded-xl bg-[#0071E3] text-white text-sm font-medium hover:bg-[#0062C4] transition-colors"
              >
                Got it
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};

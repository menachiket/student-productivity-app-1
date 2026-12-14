import React, { useEffect, useRef, useState } from 'react';
import {
  Download,
  Moon,
  RotateCcw,
  Share,
  Smartphone,
  Sparkles,
  Sun,
  Trash2,
  Upload,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getTodayISO } from '../utils/dateUtils';
import { exportAppDataJSON } from '../utils/storage';
import { ConfirmModal } from '../components/ConfirmModal';
import { PWAInstallButton } from '../components/PWAInstallButton';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const SettingsView: React.FC = () => {
  const {
    data,
    hasSampleData,
    updateDisplayName,
    setTheme,
    loadSampleData,
    removeSampleData,
    importJSONData,
    resetAllData,
    showToast,
  } = useApp();

  const { isInstalled } = usePWAInstall();
  const [nameInput, setNameInput] = useState(data.settings.displayName);
  const [nameError, setNameError] = useState('');
  const [importError, setImportError] = useState('');
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setNameInput(data.settings.displayName);
  }, [data.settings.displayName]);

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = nameInput.trim();
    if (!cleaned) {
      setNameError('Display name cannot be empty.');
      return;
    }
    if (cleaned.length > 60) {
      setNameError('Display name must be 60 characters or fewer.');
      return;
    }
    setNameError('');
    updateDisplayName(cleaned);
  };

  const handleExportJSON = () => {
    const json = exportAppDataJSON(data);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `student-productivity-backup-${getTodayISO()}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast('Backup JSON exported');
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportError('');
    try {
      const text = await file.text();
      importJSONData(text);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Could not read backup JSON file.';
      setImportError(msg);
      showToast('Import failed — check file format', 'error');
    } finally {
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h2 className="font-display text-xl font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
          Settings
        </h2>
        <p className="mt-0.5 text-sm text-[#6E6E73] dark:text-[#98989D]">
          Customize appearance, profile, offline installation, and local backups
        </p>
      </div>

      {/* Appearance & Profile */}
      <section className="rounded-2xl bg-white dark:bg-[#16181D] border border-black/6 dark:border-white/8 divide-y divide-black/6 dark:divide-white/8">
        {/* Theme */}
        <div className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
              Appearance
            </h3>
            <p className="text-sm text-[#6E6E73] dark:text-[#98989D] mt-0.5">
              Switch between light and dark mode
            </p>
          </div>
          <div className="inline-flex p-1 rounded-xl bg-[#F5F5F7] dark:bg-[#1E2028] self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setTheme('light')}
              className={`min-h-[40px] px-4 py-2 rounded-lg text-xs font-medium inline-flex items-center gap-2 transition-colors ${
                data.settings.theme === 'light'
                  ? 'bg-white text-[#1D1D1F] shadow-xs'
                  : 'text-[#6E6E73] dark:text-[#98989D]'
              }`}
            >
              <Sun className="w-4 h-4" />
              <span>Light</span>
            </button>
            <button
              type="button"
              onClick={() => setTheme('dark')}
              className={`min-h-[40px] px-4 py-2 rounded-lg text-xs font-medium inline-flex items-center gap-2 transition-colors ${
                data.settings.theme === 'dark'
                  ? 'bg-[#2B2E38] text-[#F5F5F7] shadow-xs'
                  : 'text-[#6E6E73] dark:text-[#98989D]'
              }`}
            >
              <Moon className="w-4 h-4" />
              <span>Dark</span>
            </button>
          </div>
        </div>

        {/* Display Name */}
        <form onSubmit={handleSaveName} className="p-6 space-y-3">
          <div>
            <h3 className="text-base font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
              Display Name
            </h3>
            <p className="text-sm text-[#6E6E73] dark:text-[#98989D] mt-0.5">
              Shown in your personalized Dashboard greeting
            </p>
          </div>
          {nameError && (
            <p className="text-xs text-red-600 dark:text-red-400">{nameError}</p>
          )}
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={nameInput}
              onChange={(e) => {
                setNameInput(e.target.value);
                if (nameError) setNameError('');
              }}
              placeholder="Enter your name"
              aria-label="Display name"
              className="flex-1 min-h-[44px] rounded-xl border border-black/10 dark:border-white/12 bg-[#F5F5F7] dark:bg-[#1E2028] px-3.5 text-sm text-[#1D1D1F] dark:text-[#F5F5F7] focus:outline-none focus:ring-2 focus:ring-[#0071E3]"
            />
            <button
              type="submit"
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#0071E3] hover:bg-[#0062C4] text-white text-sm font-medium transition-colors whitespace-nowrap"
            >
              Save Name
            </button>
          </div>
        </form>
      </section>

      {/* Data Backup & Optional Demo Data */}
      <section className="rounded-2xl bg-white dark:bg-[#16181D] border border-black/6 dark:border-white/8 divide-y divide-black/6 dark:divide-white/8">
        <div className="p-6 space-y-4">
          <div>
            <h3 className="text-base font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
              Manage Data & Backup
            </h3>
            <p className="text-sm text-[#6E6E73] dark:text-[#98989D] mt-0.5">
              All records are stored locally on this browser. Export JSON backups anytime to keep your data safe or transfer to another device.
            </p>
          </div>

          {importError && (
            <div
              role="alert"
              className="rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/50 px-3.5 py-2.5 text-sm text-red-700 dark:text-red-300"
            >
              {importError}
            </div>
          )}

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleExportJSON}
              className="min-h-[44px] px-4 py-2.5 rounded-xl border border-black/10 dark:border-white/12 bg-[#F5F5F7] dark:bg-[#1E2028] text-sm font-medium text-[#1D1D1F] dark:text-[#F5F5F7] hover:bg-black/6 dark:hover:bg-white/10 inline-flex items-center gap-2 transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>Export Data (JSON)</span>
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImportFile}
              className="hidden"
              id="json-import-input"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="min-h-[44px] px-4 py-2.5 rounded-xl border border-black/10 dark:border-white/12 bg-[#F5F5F7] dark:bg-[#1E2028] text-sm font-medium text-[#1D1D1F] dark:text-[#F5F5F7] hover:bg-black/6 dark:hover:bg-white/10 inline-flex items-center gap-2 transition-colors"
            >
              <Upload className="w-4 h-4" />
              <span>Import JSON</span>
            </button>
          </div>
        </div>

        {/* Optional Demo Data */}
        <div className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h4 className="text-sm font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
              Optional Sample Data
            </h4>
            <p className="text-xs text-[#6E6E73] dark:text-[#98989D] mt-0.5">
              Try out the app with sample courses, tasks, and routines, or remove sample items without touching your own records.
            </p>
          </div>
          <div className="flex items-center gap-2.5 shrink-0">
            {hasSampleData ? (
              <button
                type="button"
                onClick={removeSampleData}
                className="min-h-[42px] px-4 py-2 rounded-xl border border-black/10 dark:border-white/12 text-xs font-medium text-[#1D1D1F] dark:text-[#F5F5F7] hover:bg-neutral-50 dark:hover:bg-[#1E2028] inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Remove Sample Data</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={loadSampleData}
                className="min-h-[42px] px-4 py-2 rounded-xl border border-black/10 dark:border-white/12 text-xs font-medium text-[#1D1D1F] dark:text-[#F5F5F7] hover:bg-neutral-50 dark:hover:bg-[#1E2028] inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#0071E3] dark:text-[#2997FF]" />
                <span>Load Sample Data</span>
              </button>
            )}
          </div>
        </div>

        {/* Reset All Data */}
        <div className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h4 className="text-sm font-semibold text-red-600 dark:text-red-400">
              Reset Application Data
            </h4>
            <p className="text-xs text-[#6E6E73] dark:text-[#98989D] mt-0.5">
              Permanently erase all tasks, study sessions, habits, routines, and goals from this browser.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setResetConfirmOpen(true)}
            className="min-h-[42px] px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-medium inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset All Data</span>
          </button>
        </div>
      </section>

      {/* PWA Install & iPhone Home Screen Instructions */}
      <section className="rounded-2xl bg-white dark:bg-[#16181D] border border-black/6 dark:border-white/8 p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#F5F5F7] dark:bg-[#1E2028] flex items-center justify-center shrink-0">
              <Smartphone className="w-5 h-5 text-[#0071E3] dark:text-[#2997FF]" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                Install App & Offline Access
              </h3>
              <p className="text-xs text-[#6E6E73] dark:text-[#98989D] mt-0.5">
                {isInstalled
                  ? 'Student Productivity is currently running as an installed app.'
                  : 'Install on your MacBook, desktop, iPad, or iPhone for offline access and a native app experience.'}
              </p>
            </div>
          </div>
          <PWAInstallButton />
        </div>

        <div className="pt-4 border-t border-black/6 dark:border-white/8 space-y-2.5">
          <p className="text-xs font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] flex items-center gap-1.5">
            <Share className="w-3.5 h-3.5 text-[#0071E3] dark:text-[#2997FF]" />
            <span>How to add to your iPhone or iPad Home Screen</span>
          </p>
          <ol className="space-y-1.5 text-xs text-[#6E6E73] dark:text-[#98989D] leading-relaxed">
            <li>1. Open Student Productivity in Safari on your iPhone or iPad.</li>
            <li>2. Tap the Share button (square with an upward arrow) in the Safari toolbar.</li>
            <li>3. Scroll down and select Add to Home Screen, then tap Add in the top corner.</li>
          </ol>
        </div>
      </section>

      <ConfirmModal
        open={resetConfirmOpen}
        title="Reset All App Data"
        message="This will permanently clear all your tasks, subjects, study sessions, habits, routines, and goals stored in this browser. Export a JSON backup first if you want to keep a copy."
        confirmLabel="Reset Everything"
        destructive
        onCancel={() => setResetConfirmOpen(false)}
        onConfirm={() => {
          resetAllData();
          setResetConfirmOpen(false);
        }}
      />
    </div>
  );
};

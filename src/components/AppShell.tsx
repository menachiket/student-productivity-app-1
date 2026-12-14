import React, { useState } from 'react';
import {
  LayoutDashboard,
  CheckSquare,
  BookOpen,
  Flame,
  Sun,
  Target,
  BarChart3,
  Settings,
  MoreHorizontal,
  WifiOff,
  X,
  Plus,
} from 'lucide-react';
import { NavSection } from '../types/productivity';
import { useApp } from '../context/AppContext';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { PWAInstallButton } from './PWAInstallButton';

interface AppShellProps {
  activeSection: NavSection;
  onNavigate: (section: NavSection) => void;
  onQuickAddTask: () => void;
  children: React.ReactNode;
}

export const NAV_ITEMS: {
  id: NavSection;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'dashboard', label: 'Dashboard', shortLabel: 'Home', icon: LayoutDashboard },
  { id: 'tasks', label: 'Tasks', shortLabel: 'Tasks', icon: CheckSquare },
  { id: 'planner', label: 'Study Planner', shortLabel: 'Study', icon: BookOpen },
  { id: 'habits', label: 'Habit Tracker', shortLabel: 'Habits', icon: Flame },
  { id: 'routine', label: 'Daily Routine', shortLabel: 'Routine', icon: Sun },
  { id: 'goals', label: 'Goals', shortLabel: 'Goals', icon: Target },
  { id: 'analytics', label: 'Progress Analytics', shortLabel: 'Analytics', icon: BarChart3 },
  { id: 'settings', label: 'Settings', shortLabel: 'Settings', icon: Settings },
];

const MOBILE_PRIMARY_TABS: NavSection[] = ['dashboard', 'tasks', 'planner', 'habits'];

export const AppShell: React.FC<AppShellProps> = ({
  activeSection,
  onNavigate,
  onQuickAddTask,
  children,
}) => {
  const { data } = useApp();
  const isOnline = useOnlineStatus();
  const [moreOpen, setMoreOpen] = useState(false);

  const activeNav = NAV_ITEMS.find((item) => item.id === activeSection) || NAV_ITEMS[0];
  const isMoreActive = !MOBILE_PRIMARY_TABS.includes(activeSection);

  const handleSelectMobile = (id: NavSection) => {
    onNavigate(id);
    setMoreOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#F5F5F7] dark:bg-[#0B0C0E] text-[#1D1D1F] dark:text-[#F5F5F7] flex flex-col lg:flex-row">
      {/* Desktop & iPad Landscape Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen bg-white/80 dark:bg-[#121418]/90 backdrop-blur-xl border-r border-black/6 dark:border-white/8 px-4 py-6 justify-between">
        <div>
          <div className="px-3 pb-6 border-b border-black/6 dark:border-white/8">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-[#1D1D1F] dark:bg-[#0071E3] flex items-center justify-center shrink-0">
                <CheckSquare className="w-4 h-4 text-white" />
              </div>
              <span className="font-display font-semibold text-[15px] tracking-tight text-[#1D1D1F] dark:text-[#F5F5F7] whitespace-nowrap">
                Student Productivity
              </span>
            </div>
          </div>

          <nav className="mt-5 space-y-1" aria-label="Main Navigation">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`w-full min-h-[42px] flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[#0071E3]/10 dark:bg-[#2997FF]/15 text-[#0071E3] dark:text-[#2997FF]'
                      : 'text-[#515154] dark:text-[#A1A1A6] hover:bg-black/4 dark:hover:bg-white/5 hover:text-[#1D1D1F] dark:hover:text-[#F5F5F7]'
                  }`}
                >
                  <Icon className="w-[18px] h-[18px] shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-3 pt-4 border-t border-black/6 dark:border-white/8">
          <PWAInstallButton />
          <div className="px-3 py-2 flex items-center justify-between text-xs text-[#6E6E73] dark:text-[#98989D]">
            <span className="truncate font-medium">{data.settings.displayName}</span>
            <span>Local Storage</span>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Compact Mobile Top Header (48px) */}
        <header className="lg:hidden sticky top-0 z-30 h-12 px-4 bg-white/85 dark:bg-[#121418]/85 backdrop-blur-xl border-b border-black/6 dark:border-white/8 flex items-center justify-between gap-4">
          <span className="font-display font-semibold text-sm tracking-tight text-[#1D1D1F] dark:text-[#F5F5F7] truncate">
            {activeNav.label}
          </span>
          <div className="flex items-center gap-2 shrink-0">
            <PWAInstallButton compact />
            <button
              type="button"
              onClick={onQuickAddTask}
              aria-label="Quick add task"
              className="min-h-[36px] px-3 rounded-lg bg-[#0071E3] text-white text-xs font-medium inline-flex items-center gap-1 whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Task</span>
            </button>
          </div>
        </header>

        {/* Desktop Top Utility Bar */}
        <header className="hidden lg:flex items-center justify-between gap-8 px-8 py-4 border-b border-black/6 dark:border-white/8 bg-[#F5F5F7]/80 dark:bg-[#0B0C0E]/80 backdrop-blur-md sticky top-0 z-20">
          <h1 className="font-display text-lg font-semibold tracking-tight text-[#1D1D1F] dark:text-[#F5F5F7] whitespace-nowrap">
            {activeNav.label}
          </h1>

          <div className="flex items-center gap-3 shrink-0">
            {!isOnline && (
              <div className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-700 dark:text-amber-400 px-2.5 py-1">
                <WifiOff className="w-3.5 h-3.5" />
                <span>Offline</span>
              </div>
            )}
            <button
              type="button"
              onClick={onQuickAddTask}
              className="min-h-[40px] px-4 py-2 rounded-xl bg-[#0071E3] hover:bg-[#0062C4] text-white text-sm font-medium inline-flex items-center gap-2 transition-colors active:scale-[0.98] whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>New Task</span>
            </button>
          </div>
        </header>

        {/* Offline Notice on Mobile */}
        {!isOnline && (
          <div className="lg:hidden bg-amber-50 dark:bg-amber-950/40 border-b border-amber-200 dark:border-amber-800/60 px-4 py-1.5 text-xs text-amber-800 dark:text-amber-300 flex items-center justify-center gap-2">
            <WifiOff className="w-3.5 h-3.5 shrink-0" />
            <span>Offline mode active — all changes are saved locally.</span>
          </div>
        )}

        {/* Page Viewport */}
        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 lg:pb-10">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Tab Bar (56px + safe area) */}
      <nav
        aria-label="Mobile Navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/92 dark:bg-[#121418]/92 backdrop-blur-xl border-t border-black/8 dark:border-white/10 pb-safe"
      >
        <div className="grid grid-cols-5 h-14 items-center">
          {MOBILE_PRIMARY_TABS.map((tabId) => {
            const item = NAV_ITEMS.find((n) => n.id === tabId)!;
            const Icon = item.icon;
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectMobile(item.id)}
                className={`h-full flex flex-col items-center justify-center gap-0.5 transition-colors ${
                  active
                    ? 'text-[#0071E3] dark:text-[#2997FF]'
                    : 'text-[#6E6E73] dark:text-[#98989D]'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[10px] font-medium tracking-tight">
                  {item.shortLabel}
                </span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => setMoreOpen(true)}
            className={`h-full flex flex-col items-center justify-center gap-0.5 transition-colors ${
              isMoreActive
                ? 'text-[#0071E3] dark:text-[#2997FF]'
                : 'text-[#6E6E73] dark:text-[#98989D]'
            }`}
          >
            <MoreHorizontal className="w-5 h-5" />
            <span className="text-[10px] font-medium tracking-tight">More</span>
          </button>
        </div>
      </nav>

      {/* Mobile "More" Bottom Sheet */}
      {moreOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 flex items-end bg-black/45 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="More sections"
          onClick={() => setMoreOpen(false)}
        >
          <div
            className="w-full rounded-t-3xl bg-white dark:bg-[#16181D] border-t border-black/8 dark:border-white/10 px-5 pt-3 pb-8 pb-safe shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1 rounded-full bg-black/15 dark:bg-white/20 mx-auto mb-4" />
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-base font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                All Sections
              </h2>
              <button
                type="button"
                onClick={() => setMoreOpen(false)}
                aria-label="Close menu"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#6E6E73] dark:text-[#98989D]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {NAV_ITEMS.filter((n) => !MOBILE_PRIMARY_TABS.includes(n.id)).map((item) => {
                const Icon = item.icon;
                const active = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectMobile(item.id)}
                    className={`min-h-[52px] flex items-center gap-3 px-4 py-3 rounded-2xl border text-left text-sm font-medium transition-colors ${
                      active
                        ? 'border-[#0071E3] bg-[#0071E3]/10 text-[#0071E3] dark:text-[#2997FF]'
                        : 'border-black/8 dark:border-white/10 bg-[#F5F5F7] dark:bg-[#1E2028] text-[#1D1D1F] dark:text-[#F5F5F7]'
                    }`}
                  >
                    <Icon className="w-5 h-5 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

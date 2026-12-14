import React, { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Pencil,
  Plus,
  Sun,
  Trash2,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { RoutineActivity, RoutinePeriod } from '../types/productivity';
import { getTodayISO } from '../utils/dateUtils';
import { EmptyState } from '../components/EmptyState';
import { ConfirmModal } from '../components/ConfirmModal';

const PERIODS: { id: RoutinePeriod; label: string; subtitle: string }[] = [
  { id: 'morning', label: 'Morning Routine', subtitle: 'Start the day with clarity' },
  { id: 'afternoon', label: 'Afternoon Routine', subtitle: 'Midday review and study blocks' },
  { id: 'evening', label: 'Evening Routine', subtitle: 'Wind down and prep for tomorrow' },
];

export const RoutineView: React.FC = () => {
  const {
    data,
    addRoutineActivity,
    updateRoutineActivity,
    deleteRoutineActivity,
    toggleRoutineActivityToday,
    moveRoutineActivity,
  } = useApp();

  const today = getTodayISO();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<RoutineActivity | null>(null);
  const [period, setPeriod] = useState<RoutinePeriod>('morning');
  const [title, setTitle] = useState('');
  const [timeHint, setTimeHint] = useState('08:00');
  const [error, setError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<RoutineActivity | null>(null);

  const totalCount = data.routineActivities.length;
  const doneCount = data.routineActivities.filter((a) =>
    a.completedDates.includes(today)
  ).length;
  const progressPct = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;

  const grouped = useMemo(() => {
    const result: Record<RoutinePeriod, RoutineActivity[]> = {
      morning: [],
      afternoon: [],
      evening: [],
    };
    data.routineActivities.forEach((a) => {
      result[a.period].push(a);
    });
    (Object.keys(result) as RoutinePeriod[]).forEach((p) => {
      result[p].sort((a, b) => a.order - b.order);
    });
    return result;
  }, [data.routineActivities]);

  const openCreate = (defaultPeriod: RoutinePeriod = 'morning') => {
    setEditingItem(null);
    setPeriod(defaultPeriod);
    setTitle('');
    setTimeHint(
      defaultPeriod === 'morning'
        ? '08:00'
        : defaultPeriod === 'afternoon'
        ? '14:00'
        : '20:30'
    );
    setError('');
    setModalOpen(true);
  };

  const openEdit = (item: RoutineActivity) => {
    setEditingItem(item);
    setPeriod(item.period);
    setTitle(item.title);
    setTimeHint(item.timeHint || '');
    setError('');
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Please enter an activity title.');
      return;
    }
    if (editingItem) {
      updateRoutineActivity(editingItem.id, {
        period,
        title: title.trim(),
        timeHint: timeHint.trim(),
      });
    } else {
      addRoutineActivity({
        period,
        title: title.trim(),
        timeHint: timeHint.trim(),
      });
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
            Daily Routine
          </h2>
          <p className="mt-0.5 text-sm text-[#6E6E73] dark:text-[#98989D]">
            Structure morning, afternoon, and evening habits into repeatable steps
          </p>
        </div>

        <button
          type="button"
          onClick={() => openCreate('morning')}
          className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#0071E3] hover:bg-[#0062C4] text-white text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>Add Activity</span>
        </button>
      </div>

      {/* Daily Routine Progress */}
      <section className="rounded-2xl bg-white dark:bg-[#16181D] border border-black/6 dark:border-white/8 p-5 sm:p-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[#6E6E73] dark:text-[#98989D]">
              Today’s Routine Progress
            </p>
            <p className="mt-1 text-lg font-semibold tabular-nums text-[#1D1D1F] dark:text-[#F5F5F7]">
              {doneCount} of {totalCount} activities completed
            </p>
          </div>
          <span className="font-mono text-2xl font-semibold tabular-nums text-[#0071E3] dark:text-[#2997FF]">
            {progressPct}%
          </span>
        </div>
        <div className="mt-4 h-2 rounded-full bg-[#F5F5F7] dark:bg-[#1E2028] overflow-hidden">
          <div
            className="h-full rounded-full bg-[#0071E3] dark:bg-[#2997FF] transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </section>

      {totalCount === 0 ? (
        <EmptyState
          icon={Sun}
          title="No routine activities yet"
          description="Create morning, afternoon, and evening steps to keep your study days calm and predictable."
          actionLabel="Add First Activity"
          onAction={() => openCreate('morning')}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          {PERIODS.map((p) => {
            const items = grouped[p.id];
            const periodDone = items.filter((a) =>
              a.completedDates.includes(today)
            ).length;

            return (
              <section
                key={p.id}
                className="rounded-2xl bg-white dark:bg-[#16181D] border border-black/6 dark:border-white/8 overflow-hidden"
              >
                <div className="px-5 py-4 border-b border-black/6 dark:border-white/8 flex items-center justify-between gap-3">
                  <div>
                    <h3 className="text-base font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                      {p.label}
                    </h3>
                    <p className="text-xs text-[#6E6E73] dark:text-[#98989D] tabular-nums">
                      {periodDone}/{items.length} done today
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => openCreate(p.id)}
                    aria-label={`Add activity to ${p.label}`}
                    className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-xl bg-[#F5F5F7] dark:bg-[#1E2028] text-[#1D1D1F] dark:text-[#F5F5F7] hover:bg-black/8 dark:hover:bg-white/10"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                {items.length === 0 ? (
                  <div className="px-5 py-8 text-center">
                    <p className="text-xs text-[#6E6E73] dark:text-[#98989D]">
                      {p.subtitle}
                    </p>
                    <button
                      type="button"
                      onClick={() => openCreate(p.id)}
                      className="mt-2.5 text-xs font-medium text-[#0071E3] dark:text-[#2997FF] hover:underline"
                    >
                      + Add step
                    </button>
                  </div>
                ) : (
                  <ul className="divide-y divide-black/6 dark:divide-white/8">
                    {items.map((item, idx) => {
                      const isDone = item.completedDates.includes(today);
                      return (
                        <li
                          key={item.id}
                          className="px-4 py-3.5 flex items-start justify-between gap-2.5"
                        >
                          <div className="flex items-start gap-3 min-w-0 flex-1">
                            <button
                              type="button"
                              onClick={() => toggleRoutineActivityToday(item.id)}
                              aria-label={`Toggle ${item.title}`}
                              className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                                isDone
                                  ? 'bg-emerald-600 border-emerald-600 text-white'
                                  : 'border-black/25 dark:border-white/25 hover:border-[#0071E3]'
                              }`}
                            >
                              {isDone && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                            </button>
                            <div className="min-w-0">
                              <p
                                className={`text-sm font-medium leading-snug ${
                                  isDone
                                    ? 'line-through text-[#8E8E93]'
                                    : 'text-[#1D1D1F] dark:text-[#F5F5F7]'
                                }`}
                              >
                                {item.title}
                              </p>
                              {item.timeHint && (
                                <p className="mt-0.5 text-xs font-mono tabular-nums text-[#6E6E73] dark:text-[#98989D]">
                                  {item.timeHint}
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center gap-0.5 shrink-0">
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() => moveRoutineActivity(item.id, 'up')}
                              aria-label={`Move ${item.title} up`}
                              className="min-h-[34px] min-w-[30px] flex items-center justify-center rounded-lg text-[#6E6E73] disabled:opacity-25 hover:text-[#1D1D1F] dark:hover:text-white"
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={idx === items.length - 1}
                              onClick={() => moveRoutineActivity(item.id, 'down')}
                              aria-label={`Move ${item.title} down`}
                              className="min-h-[34px] min-w-[30px] flex items-center justify-center rounded-lg text-[#6E6E73] disabled:opacity-25 hover:text-[#1D1D1F] dark:hover:text-white"
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => openEdit(item)}
                              aria-label={`Edit ${item.title}`}
                              className="min-h-[34px] min-w-[30px] flex items-center justify-center rounded-lg text-[#6E6E73] hover:text-[#1D1D1F] dark:hover:text-white"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(item)}
                              aria-label={`Delete ${item.title}`}
                              className="min-h-[34px] min-w-[30px] flex items-center justify-center rounded-lg text-[#6E6E73] hover:text-red-600"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </section>
            );
          })}
        </div>
      )}

      {/* Routine Activity Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 backdrop-blur-sm sm:p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl bg-white dark:bg-[#16181D] border border-black/8 dark:border-white/10 p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 border-b border-black/6 dark:border-white/8">
              <h3 className="text-lg font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                {editingItem ? 'Edit Activity' : 'Add Routine Activity'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="min-h-[40px] min-w-[40px] flex items-center justify-center text-[#6E6E73]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSave} className="mt-5 space-y-4">
              {error && (
                <div className="rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/50 px-3.5 py-2.5 text-sm text-red-700 dark:text-red-300">
                  {error}
                </div>
              )}
              <div>
                <span className="block text-xs font-medium text-[#6E6E73] dark:text-[#98989D] mb-1.5">
                  Time of Day
                </span>
                <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#F5F5F7] dark:bg-[#1E2028]">
                  {(['morning', 'afternoon', 'evening'] as RoutinePeriod[]).map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setPeriod(p)}
                      className={`min-h-[38px] rounded-lg text-xs font-medium capitalize transition-colors ${
                        period === p
                          ? 'bg-white dark:bg-[#2B2E38] text-[#1D1D1F] dark:text-[#F5F5F7] shadow-xs'
                          : 'text-[#6E6E73] dark:text-[#98989D]'
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#6E6E73] dark:text-[#98989D] mb-1.5">
                  Activity *
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Review class schedule & top 3 tasks"
                  autoFocus
                  className="w-full min-h-[44px] rounded-xl border border-black/10 dark:border-white/12 bg-[#F5F5F7] dark:bg-[#1E2028] px-3.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#6E6E73] dark:text-[#98989D] mb-1.5">
                  Suggested Time (optional)
                </label>
                <input
                  type="time"
                  value={timeHint}
                  onChange={(e) => setTimeHint(e.target.value)}
                  className="w-full min-h-[44px] rounded-xl border border-black/10 dark:border-white/12 bg-[#F5F5F7] dark:bg-[#1E2028] px-3.5 text-sm"
                />
              </div>
              <div className="pt-3 flex justify-end gap-3 border-t border-black/6 dark:border-white/8">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="min-h-[44px] px-4 py-2 rounded-xl border border-black/10 dark:border-white/12 text-sm font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="min-h-[44px] px-5 py-2 rounded-xl bg-[#0071E3] text-white text-sm font-medium hover:bg-[#0062C4]"
                >
                  {editingItem ? 'Save Changes' : 'Add Activity'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={!!deleteTarget}
        title="Remove Activity"
        message={
          deleteTarget
            ? `Remove "${deleteTarget.title}" from your daily routine?`
            : ''
        }
        confirmLabel="Remove"
        destructive
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            deleteRoutineActivity(deleteTarget.id);
            setDeleteTarget(null);
          }
        }}
      />
    </div>
  );
};

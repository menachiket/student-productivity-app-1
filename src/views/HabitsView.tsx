import React, { useMemo, useState } from 'react';
import { Check, Flame, Pencil, Plus, Trash2, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Habit } from '../types/productivity';
import {
  calculateHabitStreak,
  formatWeekdayShort,
  getCurrentWeekDates,
  getTodayISO,
} from '../utils/dateUtils';
import { EmptyState } from '../components/EmptyState';
import { ConfirmModal } from '../components/ConfirmModal';

export const HabitsView: React.FC = () => {
  const {
    data,
    addHabit,
    updateHabit,
    deleteHabit,
    incrementHabitForDate,
    toggleHabitForDate,
  } = useApp();

  const today = getTodayISO();
  const weekDates = useMemo(() => getCurrentWeekDates(), []);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);
  const [title, setTitle] = useState('');
  const [dailyTarget, setDailyTarget] = useState('1');
  const [error, setError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<Habit | null>(null);

  const openCreate = () => {
    setEditingHabit(null);
    setTitle('');
    setDailyTarget('1');
    setError('');
    setModalOpen(true);
  };

  const openEdit = (habit: Habit) => {
    setEditingHabit(habit);
    setTitle(habit.title);
    setDailyTarget(String(habit.dailyTarget));
    setError('');
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Please enter a habit name.');
      return;
    }
    const target = Number(dailyTarget);
    if (!Number.isInteger(target) || target < 1 || target > 10) {
      setError('Daily frequency must be a whole number from 1 to 10.');
      return;
    }
    if (editingHabit) {
      updateHabit(editingHabit.id, { title: title.trim(), dailyTarget: target });
    } else {
      addHabit({ title: title.trim(), dailyTarget: target });
    }
    setModalOpen(false);
  };

  const todayCompletedCount = data.habits.filter(
    (h) => (h.completions[today] || 0) >= h.dailyTarget
  ).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
            Habit Tracker
          </h2>
          <p className="mt-0.5 text-sm text-[#6E6E73] dark:text-[#98989D] tabular-nums">
            {todayCompletedCount} of {data.habits.length} habits completed today
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#0071E3] hover:bg-[#0062C4] text-white text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>New Habit</span>
        </button>
      </div>

      {data.habits.length === 0 ? (
        <EmptyState
          icon={Flame}
          title="No habits tracked yet"
          description="Build daily study consistency by tracking flashcards, reading pages, or review check-ins."
          actionLabel="Create First Habit"
          onAction={openCreate}
        />
      ) : (
        <div className="space-y-4">
          {data.habits.map((habit) => {
            const todayCount = habit.completions[today] || 0;
            const todayDone = todayCount >= habit.dailyTarget;
            const streak = calculateHabitStreak(
              habit.completions,
              habit.dailyTarget,
              today
            );
            const weekDoneDays = weekDates.filter(
              (d) => (habit.completions[d] || 0) >= habit.dailyTarget
            ).length;

            return (
              <div
                key={habit.id}
                className="rounded-2xl bg-white dark:bg-[#16181D] border border-black/6 dark:border-white/8 p-5 sm:p-6 space-y-5"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="min-w-0">
                    <h3 className="text-base font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] truncate">
                      {habit.title}
                    </h3>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[#6E6E73] dark:text-[#98989D] tabular-nums">
                      <span>{habit.dailyTarget}× daily</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-medium text-[#1D1D1F] dark:text-[#E5E5EA]">
                        {streak} day streak
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{weekDoneDays}/7 this week</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => incrementHabitForDate(habit.id, today)}
                      className={`min-h-[42px] px-4 py-2 rounded-xl text-sm font-medium inline-flex items-center gap-2 transition-colors whitespace-nowrap ${
                        todayDone
                          ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                          : 'bg-[#F5F5F7] dark:bg-[#1E2028] text-[#1D1D1F] dark:text-[#F5F5F7] hover:bg-black/8 dark:hover:bg-white/10'
                      }`}
                    >
                      <Check className="w-4 h-4" />
                      <span className="tabular-nums">
                        {todayDone
                          ? 'Done Today'
                          : habit.dailyTarget > 1
                          ? `Check in (${todayCount}/${habit.dailyTarget})`
                          : 'Mark Complete'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => openEdit(habit)}
                      aria-label={`Edit ${habit.title}`}
                      className="min-h-[42px] min-w-[42px] flex items-center justify-center rounded-xl text-[#6E6E73] hover:text-[#1D1D1F] dark:hover:text-white hover:bg-black/4 dark:hover:bg-white/6"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(habit)}
                      aria-label={`Delete ${habit.title}`}
                      className="min-h-[42px] min-w-[42px] flex items-center justify-center rounded-xl text-[#6E6E73] hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Weekly Completion History */}
                <div className="pt-4 border-t border-black/6 dark:border-white/8">
                  <p className="text-xs text-[#6E6E73] dark:text-[#98989D] mb-2.5">
                    Weekly Completion History
                  </p>
                  <div className="grid grid-cols-7 gap-2">
                    {weekDates.map((dateISO) => {
                      const count = habit.completions[dateISO] || 0;
                      const isDone = count >= habit.dailyTarget;
                      const isPartial = count > 0 && count < habit.dailyTarget;
                      const isToday = dateISO === today;
                      const dayNum = Number(dateISO.split('-')[2]);

                      return (
                        <button
                          key={dateISO}
                          type="button"
                          onClick={() => toggleHabitForDate(habit.id, dateISO)}
                          aria-label={`${habit.title} on ${dateISO}: ${
                            isDone ? 'Completed' : 'Not completed'
                          }`}
                          className={`min-h-[54px] rounded-xl border flex flex-col items-center justify-center gap-1 transition-colors ${
                            isDone
                              ? 'bg-[#0071E3] border-[#0071E3] text-white'
                              : isPartial
                              ? 'bg-[#0071E3]/15 border-[#0071E3]/40 text-[#0071E3] dark:text-[#2997FF]'
                              : isToday
                              ? 'border-[#0071E3]/60 bg-[#F5F5F7] dark:bg-[#1E2028] text-[#1D1D1F] dark:text-[#F5F5F7]'
                              : 'border-black/8 dark:border-white/8 bg-[#F5F5F7]/60 dark:bg-[#1E2028]/60 text-[#6E6E73] dark:text-[#98989D]'
                          }`}
                        >
                          <span className="text-[11px] font-medium">
                            {formatWeekdayShort(dateISO)}
                          </span>
                          <span className="text-xs font-mono tabular-nums font-semibold">
                            {dayNum}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Habit Modal */}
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
                {editingHabit ? 'Edit Habit' : 'New Habit'}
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
                <label className="block text-xs font-medium text-[#6E6E73] dark:text-[#98989D] mb-1.5">
                  Habit Name *
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Review Flashcards"
                  autoFocus
                  className="w-full min-h-[44px] rounded-xl border border-black/10 dark:border-white/12 bg-[#F5F5F7] dark:bg-[#1E2028] px-3.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#6E6E73] dark:text-[#98989D] mb-1.5">
                  Daily Frequency (times per day) *
                </label>
                <input
                  type="number"
                  min={1}
                  max={10}
                  value={dailyTarget}
                  onChange={(e) => setDailyTarget(e.target.value)}
                  className="w-full min-h-[44px] rounded-xl border border-black/10 dark:border-white/12 bg-[#F5F5F7] dark:bg-[#1E2028] px-3.5 text-sm tabular-nums"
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
                  {editingHabit ? 'Save Changes' : 'Create Habit'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={!!deleteTarget}
        title="Delete Habit"
        message={
          deleteTarget
            ? `Delete "${deleteTarget.title}" and its completion history?`
            : ''
        }
        confirmLabel="Delete"
        destructive
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            deleteHabit(deleteTarget.id);
            setDeleteTarget(null);
          }
        }}
      />
    </div>
  );
};

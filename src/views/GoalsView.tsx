import React, { useMemo, useState } from 'react';
import { Check, Pencil, Plus, Target, Trash2, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Goal, GoalCategory } from '../types/productivity';
import { addDaysISO, formatShortDate, getTodayISO } from '../utils/dateUtils';
import { EmptyState } from '../components/EmptyState';
import { ConfirmModal } from '../components/ConfirmModal';

type GoalFilter = 'active' | 'completed' | 'all';

export const GoalsView: React.FC = () => {
  const { data, addGoal, updateGoal, deleteGoal, showToast } = useApp();

  const [filter, setFilter] = useState<GoalFilter>('active');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<GoalCategory>('Academic');
  const [targetDate, setTargetDate] = useState(addDaysISO(getTodayISO(), 30));
  const [progress, setProgress] = useState('0');
  const [error, setError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<Goal | null>(null);

  const filteredGoals = useMemo(() => {
    return data.goals.filter((g) => {
      if (filter === 'active') return !g.completed;
      if (filter === 'completed') return g.completed;
      return true;
    });
  }, [data.goals, filter]);

  const activeCount = data.goals.filter((g) => !g.completed).length;
  const completedCount = data.goals.filter((g) => g.completed).length;

  const openCreate = () => {
    setEditingGoal(null);
    setTitle('');
    setDescription('');
    setCategory('Academic');
    setTargetDate(addDaysISO(getTodayISO(), 30));
    setProgress('0');
    setError('');
    setModalOpen(true);
  };

  const openEdit = (goal: Goal) => {
    setEditingGoal(goal);
    setTitle(goal.title);
    setDescription(goal.description);
    setCategory(goal.category);
    setTargetDate(goal.targetDate);
    setProgress(String(goal.progress));
    setError('');
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Please enter a goal title.');
      return;
    }
    if (!targetDate) {
      setError('Please choose a target date.');
      return;
    }
    const pct = Number(progress);
    if (!Number.isFinite(pct) || pct < 0 || pct > 100) {
      setError('Progress must be between 0 and 100%.');
      return;
    }
    if (editingGoal) {
      updateGoal(editingGoal.id, {
        title: title.trim(),
        description: description.trim(),
        category,
        targetDate,
        progress: pct,
        completed: pct >= 100,
      });
      showToast('Goal updated');
    } else {
      addGoal({
        title: title.trim(),
        description: description.trim(),
        category,
        targetDate,
        progress: pct,
      });
    }
    setModalOpen(false);
  };

  const handleStepProgress = (goal: Goal, delta: number) => {
    const next = Math.max(0, Math.min(100, goal.progress + delta));
    updateGoal(goal.id, { progress: next, completed: next >= 100 });
    if (next >= 100 && !goal.completed) {
      showToast(`Goal completed: ${goal.title}`);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
            Goals
          </h2>
          <p className="mt-0.5 text-sm text-[#6E6E73] dark:text-[#98989D] tabular-nums">
            {activeCount} active · {completedCount} completed
          </p>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <div className="inline-flex p-1 rounded-xl bg-white dark:bg-[#16181D] border border-black/6 dark:border-white/8">
            {(['active', 'completed', 'all'] as GoalFilter[]).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={`min-h-[36px] px-3.5 py-1.5 rounded-lg text-xs font-medium capitalize transition-colors ${
                  filter === f
                    ? 'bg-[#F5F5F7] dark:bg-[#242730] text-[#1D1D1F] dark:text-[#F5F5F7]'
                    : 'text-[#6E6E73] dark:text-[#98989D]'
                }`}
              >
                {f}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={openCreate}
            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#0071E3] hover:bg-[#0062C4] text-white text-sm font-medium inline-flex items-center gap-2 transition-colors whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>New Goal</span>
          </button>
        </div>
      </div>

      {data.goals.length === 0 ? (
        <EmptyState
          icon={Target}
          title="No goals set yet"
          description="Define academic or personal milestones with target dates and track your progress steadily."
          actionLabel="Set First Goal"
          onAction={openCreate}
        />
      ) : filteredGoals.length === 0 ? (
        <EmptyState
          icon={Target}
          title={filter === 'completed' ? 'No completed goals yet' : 'No active goals'}
          description={
            filter === 'completed'
              ? 'Update progress on your active goals to mark them completed at 100%.'
              : 'All your goals are currently completed.'
          }
          actionLabel="View All Goals"
          onAction={() => setFilter('all')}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredGoals.map((goal) => (
            <div
              key={goal.id}
              className="rounded-2xl bg-white dark:bg-[#16181D] border border-black/6 dark:border-white/8 p-6 flex flex-col justify-between space-y-5"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs text-[#6E6E73] dark:text-[#98989D]">
                      <span className="font-medium text-[#0071E3] dark:text-[#2997FF]">
                        {goal.category}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">
                        Target {formatShortDate(goal.targetDate)}
                      </span>
                      {goal.completed && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                            Completed
                          </span>
                        </>
                      )}
                    </div>
                    <h3 className="mt-1.5 text-base font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                      {goal.title}
                    </h3>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => openEdit(goal)}
                      aria-label={`Edit ${goal.title}`}
                      className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-xl text-[#6E6E73] hover:text-[#1D1D1F] dark:hover:text-white"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(goal)}
                      aria-label={`Delete ${goal.title}`}
                      className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-xl text-[#6E6E73] hover:text-red-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {goal.description && (
                  <p className="mt-2 text-sm text-[#6E6E73] dark:text-[#98989D] leading-relaxed">
                    {goal.description}
                  </p>
                )}
              </div>

              <div className="space-y-3 pt-4 border-t border-black/6 dark:border-white/8">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#6E6E73] dark:text-[#98989D]">Progress</span>
                  <span className="font-mono font-semibold tabular-nums text-[#1D1D1F] dark:text-[#F5F5F7]">
                    {goal.progress}%
                  </span>
                </div>
                <div className="h-2 rounded-full bg-[#F5F5F7] dark:bg-[#1E2028] overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      goal.completed
                        ? 'bg-emerald-600'
                        : 'bg-[#0071E3] dark:bg-[#2997FF]'
                    }`}
                    style={{ width: `${goal.progress}%` }}
                  />
                </div>

                <div className="flex items-center justify-between gap-2 pt-1">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleStepProgress(goal, -10)}
                      disabled={goal.progress <= 0}
                      className="min-h-[36px] px-3 rounded-lg bg-[#F5F5F7] dark:bg-[#1E2028] text-xs font-medium tabular-nums disabled:opacity-40 hover:bg-black/8 dark:hover:bg-white/10"
                    >
                      -10%
                    </button>
                    <button
                      type="button"
                      onClick={() => handleStepProgress(goal, 10)}
                      disabled={goal.progress >= 100}
                      className="min-h-[36px] px-3 rounded-lg bg-[#F5F5F7] dark:bg-[#1E2028] text-xs font-medium tabular-nums disabled:opacity-40 hover:bg-black/8 dark:hover:bg-white/10"
                    >
                      +10%
                    </button>
                  </div>

                  {!goal.completed ? (
                    <button
                      type="button"
                      onClick={() => {
                        updateGoal(goal.id, { progress: 100, completed: true });
                        showToast(`Goal completed: ${goal.title}`);
                      }}
                      className="min-h-[36px] px-3.5 rounded-lg text-xs font-medium text-emerald-700 dark:text-emerald-400 bg-emerald-600/10 hover:bg-emerald-600/20 inline-flex items-center gap-1.5"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Complete</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() =>
                        updateGoal(goal.id, { progress: 90, completed: false })
                      }
                      className="min-h-[36px] px-3.5 rounded-lg text-xs font-medium text-[#6E6E73] dark:text-[#98989D] hover:text-[#1D1D1F] dark:hover:text-white"
                    >
                      Reopen
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Goal Modal */}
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
                {editingGoal ? 'Edit Goal' : 'New Goal'}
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
                  Goal Title *
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Achieve 90% in Calculus Final"
                  autoFocus
                  className="w-full min-h-[44px] rounded-xl border border-black/10 dark:border-white/12 bg-[#F5F5F7] dark:bg-[#1E2028] px-3.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#6E6E73] dark:text-[#98989D] mb-1.5">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Why this matters and key milestones..."
                  className="w-full rounded-xl border border-black/10 dark:border-white/12 bg-[#F5F5F7] dark:bg-[#1E2028] px-3.5 py-2.5 text-sm resize-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <span className="block text-xs font-medium text-[#6E6E73] dark:text-[#98989D] mb-1.5">
                    Type
                  </span>
                  <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#F5F5F7] dark:bg-[#1E2028]">
                    {(['Academic', 'Personal'] as GoalCategory[]).map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setCategory(cat)}
                        className={`min-h-[38px] rounded-lg text-xs font-medium transition-colors ${
                          category === cat
                            ? 'bg-white dark:bg-[#2B2E38] text-[#1D1D1F] dark:text-[#F5F5F7] shadow-xs'
                            : 'text-[#6E6E73] dark:text-[#98989D]'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#6E6E73] dark:text-[#98989D] mb-1.5">
                    Target Date *
                  </label>
                  <input
                    type="date"
                    value={targetDate}
                    onChange={(e) => setTargetDate(e.target.value)}
                    className="w-full min-h-[44px] rounded-xl border border-black/10 dark:border-white/12 bg-[#F5F5F7] dark:bg-[#1E2028] px-3 text-sm"
                  />
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-medium text-[#6E6E73] dark:text-[#98989D]">
                    Current Progress
                  </label>
                  <span className="font-mono text-xs font-semibold tabular-nums">
                    {progress}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={progress}
                  onChange={(e) => setProgress(e.target.value)}
                  className="w-full accent-[#0071E3]"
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
                  {editingGoal ? 'Save Changes' : 'Create Goal'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={!!deleteTarget}
        title="Delete Goal"
        message={
          deleteTarget
            ? `Delete "${deleteTarget.title}"? This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete"
        destructive
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            deleteGoal(deleteTarget.id);
            setDeleteTarget(null);
          }
        }}
      />
    </div>
  );
};

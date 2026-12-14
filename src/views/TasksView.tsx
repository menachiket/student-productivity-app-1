import React, { useMemo, useState } from 'react';
import {
  Check,
  CheckSquare,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Priority, Task } from '../types/productivity';
import { formatShortDate } from '../utils/dateUtils';
import { EmptyState } from '../components/EmptyState';
import { TaskModal } from '../components/TaskModal';
import { ConfirmModal } from '../components/ConfirmModal';

type StatusFilter = 'all' | 'pending' | 'completed';
type PriorityFilter = 'All' | Priority;

export const TasksView: React.FC = () => {
  const { data, addTask, updateTask, toggleTask, deleteTask } = useApp();

  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [priorityFilter, setPriorityFilter] = useState<PriorityFilter>('All');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Task | null>(null);

  const categories = useMemo(() => {
    const set = new Set<string>();
    data.tasks.forEach((t) => {
      if (t.category) set.add(t.category);
    });
    return ['All', ...Array.from(set).sort()];
  }, [data.tasks]);

  const filteredTasks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const priorityRank = { High: 0, Medium: 1, Low: 2 };

    return data.tasks
      .filter((t) => {
        if (statusFilter === 'pending' && t.completed) return false;
        if (statusFilter === 'completed' && !t.completed) return false;
        if (priorityFilter !== 'All' && t.priority !== priorityFilter) return false;
        if (categoryFilter !== 'All' && t.category !== categoryFilter) return false;
        if (q) {
          const hay = `${t.title} ${t.description} ${t.category}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (a.completed !== b.completed) return a.completed ? 1 : -1;
        return priorityRank[a.priority] - priorityRank[b.priority];
      });
  }, [data.tasks, statusFilter, priorityFilter, categoryFilter, searchQuery]);

  const pendingCount = data.tasks.filter((t) => !t.completed).length;
  const completedCount = data.tasks.filter((t) => t.completed).length;

  const handleOpenCreate = () => {
    setEditingTask(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (task: Task) => {
    setEditingTask(task);
    setModalOpen(true);
  };

  const handleSaveTask = (input: {
    title: string;
    description: string;
    priority: Priority;
    dueDate: string;
    category: string;
  }) => {
    if (editingTask) {
      updateTask(editingTask.id, input);
    } else {
      addTask(input);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Summary */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
            Task Manager
          </h2>
          <p className="mt-0.5 text-sm text-[#6E6E73] dark:text-[#98989D] tabular-nums">
            {pendingCount} pending · {completedCount} completed
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenCreate}
          className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#0071E3] hover:bg-[#0062C4] text-white text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>Add Task</span>
        </button>
      </div>

      {/* Filters & Search Toolbar */}
      <div className="rounded-2xl bg-white dark:bg-[#16181D] border border-black/6 dark:border-white/8 p-4 space-y-4">
        <div className="flex flex-col md:flex-row gap-3 md:items-center justify-between">
          {/* Search Input */}
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[#8E8E93] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search tasks by title, notes, or category..."
              aria-label="Search tasks"
              className="w-full min-h-[42px] rounded-xl border border-black/8 dark:border-white/10 bg-[#F5F5F7] dark:bg-[#1E2028] pl-10 pr-4 py-2 text-sm text-[#1D1D1F] dark:text-[#F5F5F7] placeholder:text-[#8E8E93] focus:outline-none focus:ring-2 focus:ring-[#0071E3]"
            />
          </div>

          {/* Status Segmented Control */}
          <div className="inline-flex p-1 rounded-xl bg-[#F5F5F7] dark:bg-[#1E2028] self-start">
            {(['all', 'pending', 'completed'] as StatusFilter[]).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`min-h-[36px] px-3.5 py-1.5 rounded-lg text-xs font-medium capitalize transition-colors whitespace-nowrap ${
                  statusFilter === status
                    ? 'bg-white dark:bg-[#2B2E38] text-[#1D1D1F] dark:text-[#F5F5F7] shadow-xs'
                    : 'text-[#6E6E73] dark:text-[#98989D] hover:text-[#1D1D1F] dark:hover:text-white'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        {/* Priority & Category Filters */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-black/6 dark:border-white/8">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-xs text-[#6E6E73] dark:text-[#98989D] mr-1">
              Priority:
            </span>
            {(['All', 'High', 'Medium', 'Low'] as PriorityFilter[]).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPriorityFilter(p)}
                className={`min-h-[34px] px-3 py-1 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                  priorityFilter === p
                    ? 'bg-[#0071E3]/12 text-[#0071E3] dark:text-[#2997FF]'
                    : 'text-[#6E6E73] dark:text-[#98989D] hover:bg-black/4 dark:hover:bg-white/5'
                }`}
              >
                {p}
              </button>
            ))}
          </div>

          {categories.length > 1 && (
            <div className="flex items-center gap-2">
              <label
                htmlFor="category-filter"
                className="text-xs text-[#6E6E73] dark:text-[#98989D]"
              >
                Category:
              </label>
              <select
                id="category-filter"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="min-h-[36px] rounded-lg border border-black/8 dark:border-white/10 bg-[#F5F5F7] dark:bg-[#1E2028] px-3 py-1 text-xs font-medium text-[#1D1D1F] dark:text-[#F5F5F7] focus:outline-none focus:ring-2 focus:ring-[#0071E3]"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      </div>

      {/* Task List or Empty State */}
      {data.tasks.length === 0 ? (
        <EmptyState
          icon={CheckSquare}
          title="No tasks yet"
          description="Keep track of assignments, exam prep, and reading deadlines in one calm place."
          actionLabel="Create Your First Task"
          onAction={handleOpenCreate}
        />
      ) : filteredTasks.length === 0 ? (
        <EmptyState
          icon={Search}
          title="No matching tasks"
          description="Try clearing your search text or switching the active status and priority filters."
          actionLabel="Clear Filters"
          onAction={() => {
            setStatusFilter('all');
            setPriorityFilter('All');
            setCategoryFilter('All');
            setSearchQuery('');
          }}
        />
      ) : (
        <div className="rounded-2xl bg-white dark:bg-[#16181D] border border-black/6 dark:border-white/8 overflow-hidden">
          <ul className="divide-y divide-black/6 dark:divide-white/8">
            {filteredTasks.map((task) => (
              <li
                key={task.id}
                className="px-5 py-4 flex items-start justify-between gap-4 hover:bg-black/[0.015] dark:hover:bg-white/[0.02] transition-colors"
              >
                <div className="flex items-start gap-3.5 min-w-0 flex-1">
                  <button
                    type="button"
                    onClick={() => toggleTask(task.id)}
                    aria-label={
                      task.completed
                        ? `Mark ${task.title} as pending`
                        : `Mark ${task.title} as completed`
                    }
                    className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                      task.completed
                        ? 'bg-[#0071E3] border-[#0071E3] text-white'
                        : 'border-black/25 dark:border-white/25 hover:border-[#0071E3]'
                    }`}
                  >
                    {task.completed && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                  </button>

                  <div className="min-w-0 flex-1">
                    <p
                      className={`text-[15px] font-medium leading-snug ${
                        task.completed
                          ? 'line-through text-[#8E8E93]'
                          : 'text-[#1D1D1F] dark:text-[#F5F5F7]'
                      }`}
                    >
                      {task.title}
                    </p>
                    {task.description && (
                      <p className="mt-1 text-sm text-[#6E6E73] dark:text-[#98989D] leading-relaxed">
                        {task.description}
                      </p>
                    )}
                    <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-[#6E6E73] dark:text-[#98989D]">
                      <span>{task.category}</span>
                      <span aria-hidden="true">·</span>
                      <span
                        className={
                          task.priority === 'High'
                            ? 'text-red-600 dark:text-red-400 font-medium'
                            : task.priority === 'Medium'
                            ? 'text-amber-600 dark:text-amber-400 font-medium'
                            : 'text-[#6E6E73] dark:text-[#98989D]'
                        }
                      >
                        {task.priority} priority
                      </span>
                      {task.dueDate && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">
                            Due {formatShortDate(task.dueDate)}
                          </span>
                        </>
                      )}
                      {task.completed && task.completedAt && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-emerald-600 dark:text-emerald-400 tabular-nums">
                            Completed {formatShortDate(task.completedAt)}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleOpenEdit(task)}
                    aria-label={`Edit ${task.title}`}
                    className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-[#6E6E73] hover:text-[#1D1D1F] hover:bg-black/5 dark:text-[#98989D] dark:hover:text-white dark:hover:bg-white/8 transition-colors"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(task)}
                    aria-label={`Delete ${task.title}`}
                    className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-[#6E6E73] hover:text-red-600 hover:bg-red-50 dark:text-[#98989D] dark:hover:text-red-400 dark:hover:bg-red-950/30 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      <TaskModal
        open={modalOpen}
        editingTask={editingTask}
        onClose={() => setModalOpen(false)}
        onSave={handleSaveTask}
      />

      <ConfirmModal
        open={!!deleteTarget}
        title="Delete Task"
        message={
          deleteTarget
            ? `Are you sure you want to delete "${deleteTarget.title}"? This cannot be undone.`
            : ''
        }
        confirmLabel="Delete"
        destructive
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            deleteTask(deleteTarget.id);
            setDeleteTarget(null);
          }
        }}
      />
    </div>
  );
};

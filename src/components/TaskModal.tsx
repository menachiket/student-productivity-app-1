import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { Priority, Task } from '../types/productivity';
import { getTodayISO } from '../utils/dateUtils';

interface TaskModalProps {
  open: boolean;
  editingTask?: Task | null;
  onClose: () => void;
  onSave: (task: {
    title: string;
    description: string;
    priority: Priority;
    dueDate: string;
    category: string;
  }) => void;
}

const PRESET_CATEGORIES = ['Coursework', 'Exams', 'Reading', 'Writing', 'Project', 'Personal'];
const PRIORITIES: Priority[] = ['Low', 'Medium', 'High'];

export const TaskModal: React.FC<TaskModalProps> = ({
  open,
  editingTask,
  onClose,
  onSave,
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<Priority>('Medium');
  const [dueDate, setDueDate] = useState(getTodayISO());
  const [category, setCategory] = useState('Coursework');
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      if (editingTask) {
        setTitle(editingTask.title);
        setDescription(editingTask.description);
        setPriority(editingTask.priority);
        setDueDate(editingTask.dueDate);
        setCategory(editingTask.category || 'Coursework');
      } else {
        setTitle('');
        setDescription('');
        setPriority('Medium');
        setDueDate(getTodayISO());
        setCategory('Coursework');
      }
      setError('');
    }
  }, [open, editingTask]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setError('Please enter a task title.');
      return;
    }
    if (trimmedTitle.length > 140) {
      setError('Task title must be 140 characters or fewer.');
      return;
    }
    if (!category.trim()) {
      setError('Please choose or enter a category.');
      return;
    }
    onSave({
      title: trimmedTitle,
      description: description.trim(),
      priority,
      dueDate,
      category: category.trim(),
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 backdrop-blur-sm sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-lg rounded-t-3xl sm:rounded-2xl bg-white dark:bg-[#16181D] border border-black/8 dark:border-white/10 p-6 shadow-2xl max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-black/6 dark:border-white/8">
          <h2
            id="task-modal-title"
            className="text-lg font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]"
          >
            {editingTask ? 'Edit Task' : 'New Task'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="min-h-[44px] min-w-[44px] -mr-2 flex items-center justify-center rounded-xl text-[#6E6E73] hover:text-[#1D1D1F] dark:text-[#98989D] dark:hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {error && (
            <div
              role="alert"
              className="rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/50 px-3.5 py-2.5 text-sm text-red-700 dark:text-red-300"
            >
              {error}
            </div>
          )}

          <div>
            <label
              htmlFor="task-title"
              className="block text-xs font-medium text-[#6E6E73] dark:text-[#98989D] mb-1.5"
            >
              Title *
            </label>
            <input
              id="task-title"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (error) setError('');
              }}
              placeholder="e.g., Complete Calculus Assignment 3"
              autoFocus
              className="w-full min-h-[44px] rounded-xl border border-black/10 dark:border-white/12 bg-[#F5F5F7] dark:bg-[#1E2028] px-3.5 py-2.5 text-sm text-[#1D1D1F] dark:text-[#F5F5F7] placeholder:text-[#8E8E93] focus:outline-none focus:ring-2 focus:ring-[#0071E3]"
            />
          </div>

          <div>
            <label
              htmlFor="task-description"
              className="block text-xs font-medium text-[#6E6E73] dark:text-[#98989D] mb-1.5"
            >
              Description
            </label>
            <textarea
              id="task-description"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add notes, chapter numbers, or submission details..."
              className="w-full rounded-xl border border-black/10 dark:border-white/12 bg-[#F5F5F7] dark:bg-[#1E2028] px-3.5 py-2.5 text-sm text-[#1D1D1F] dark:text-[#F5F5F7] placeholder:text-[#8E8E93] focus:outline-none focus:ring-2 focus:ring-[#0071E3] resize-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <span className="block text-xs font-medium text-[#6E6E73] dark:text-[#98989D] mb-1.5">
                Priority
              </span>
              <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#F5F5F7] dark:bg-[#1E2028]">
                {PRIORITIES.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPriority(p)}
                    className={`min-h-[38px] rounded-lg text-xs font-medium transition-colors ${
                      priority === p
                        ? 'bg-white dark:bg-[#2B2E38] text-[#1D1D1F] dark:text-[#F5F5F7] shadow-xs'
                        : 'text-[#6E6E73] dark:text-[#98989D] hover:text-[#1D1D1F] dark:hover:text-white'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label
                htmlFor="task-due-date"
                className="block text-xs font-medium text-[#6E6E73] dark:text-[#98989D] mb-1.5"
              >
                Due Date
              </label>
              <input
                id="task-due-date"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-black/10 dark:border-white/12 bg-[#F5F5F7] dark:bg-[#1E2028] px-3.5 py-2 text-sm text-[#1D1D1F] dark:text-[#F5F5F7] focus:outline-none focus:ring-2 focus:ring-[#0071E3]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="task-category"
              className="block text-xs font-medium text-[#6E6E73] dark:text-[#98989D] mb-1.5"
            >
              Category
            </label>
            <input
              id="task-category"
              type="text"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="e.g., Coursework"
              className="w-full min-h-[44px] rounded-xl border border-black/10 dark:border-white/12 bg-[#F5F5F7] dark:bg-[#1E2028] px-3.5 py-2 text-sm text-[#1D1D1F] dark:text-[#F5F5F7] focus:outline-none focus:ring-2 focus:ring-[#0071E3]"
            />
            <div className="mt-2 flex flex-wrap gap-1.5">
              {PRESET_CATEGORIES.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setCategory(preset)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    category === preset
                      ? 'bg-[#0071E3] text-white'
                      : 'bg-[#F5F5F7] dark:bg-[#1E2028] text-[#515154] dark:text-[#A1A1A6] hover:text-[#1D1D1F] dark:hover:text-white'
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-3 flex items-center justify-end gap-3 border-t border-black/6 dark:border-white/8">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] px-5 py-2.5 rounded-xl border border-black/10 dark:border-white/12 text-sm font-medium text-[#1D1D1F] dark:text-[#F5F5F7] hover:bg-neutral-50 dark:hover:bg-[#1E2028] transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#0071E3] hover:bg-[#0062C4] text-white text-sm font-medium transition-colors"
            >
              {editingTask ? 'Save Changes' : 'Add Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

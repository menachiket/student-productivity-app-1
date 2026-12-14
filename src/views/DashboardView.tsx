import React, { useMemo } from 'react';
import {
  ArrowRight,
  Check,
  Clock,
  Plus,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { NavSection } from '../types/productivity';
import {
  formatFullDate,
  formatMinutesToHours,
  formatShortDate,
  getGreeting,
  getTodayISO,
} from '../utils/dateUtils';

interface DashboardViewProps {
  onNavigate: (section: NavSection) => void;
  onQuickAddTask: () => void;
}

const MOTIVATIONAL_MESSAGES = [
  'Small, consistent study blocks compound faster than late-night cramming.',
  'Focus on the next single task in front of you; momentum follows action.',
  'Clarity comes from writing things down and checking them off one by one.',
  'Protect your deep study hours—even forty-five focused minutes moves the needle.',
  'Rest is part of retention. Close the day with a calm, completed checklist.',
  'Progress is measured by consistency over weeks, not perfection on a single day.',
  'Start with your highest-priority academic task while your mind is sharpest.',
];

export const DashboardView: React.FC<DashboardViewProps> = ({
  onNavigate,
  onQuickAddTask,
}) => {
  const {
    data,
    toggleTask,
    toggleStudySession,
    incrementHabitForDate,
    loadSampleData,
  } = useApp();

  const today = getTodayISO();
  const now = new Date();
  const greeting = getGreeting(now);
  const readableDate = formatFullDate(now);

  // Deterministic daily quote based on day of month
  const dailyMessage =
    MOTIVATIONAL_MESSAGES[now.getDate() % MOTIVATIONAL_MESSAGES.length];

  const stats = useMemo(() => {
    const completedTasks = data.tasks.filter((t) => t.completed).length;
    const remainingTasks = data.tasks.filter((t) => !t.completed).length;

    const todaySessions = data.studySessions
      .filter((s) => s.date === today)
      .sort((a, b) => a.startTime.localeCompare(b.startTime));
    const todayStudyMinutes = todaySessions
      .filter((s) => s.completed)
      .reduce((acc, s) => acc + s.durationMinutes, 0);
    const todayPlannedMinutes = todaySessions.reduce(
      (acc, s) => acc + s.durationMinutes,
      0
    );

    const habitsDoneToday = data.habits.filter(
      (h) => (h.completions[today] || 0) >= h.dailyTarget
    ).length;

    const routineDoneToday = data.routineActivities.filter((r) =>
      r.completedDates.includes(today)
    ).length;

    // Real daily progress score based only on items the user actually has today
    const dueTodayOrCompletedTodayTasks = data.tasks.filter(
      (t) => t.dueDate === today || t.completedAt === today
    );
    const tasksTodayDone = dueTodayOrCompletedTodayTasks.filter(
      (t) => t.completed
    ).length;

    const totalDailyUnits =
      dueTodayOrCompletedTodayTasks.length +
      data.habits.length +
      data.routineActivities.length +
      todaySessions.length;

    const completedDailyUnits =
      tasksTodayDone +
      habitsDoneToday +
      routineDoneToday +
      todaySessions.filter((s) => s.completed).length;

    const dailyProgressPct =
      totalDailyUnits > 0
        ? Math.round((completedDailyUnits / totalDailyUnits) * 100)
        : 0;

    return {
      completedTasks,
      remainingTasks,
      todaySessions,
      todayStudyMinutes,
      todayPlannedMinutes,
      habitsDoneToday,
      totalHabits: data.habits.length,
      routineDoneToday,
      totalRoutine: data.routineActivities.length,
      dailyProgressPct,
      totalDailyUnits,
      completedDailyUnits,
    };
  }, [data, today]);

  const isCompletelyEmpty =
    data.tasks.length === 0 &&
    data.studySessions.length === 0 &&
    data.habits.length === 0 &&
    data.routineActivities.length === 0 &&
    data.goals.length === 0;

  const subjectById = useMemo(() => {
    const map = new Map<string, { name: string; color: string }>();
    data.subjects.forEach((s) => map.set(s.id, { name: s.name, color: s.color }));
    return map;
  }, [data.subjects]);

  const pendingTasksPreview = useMemo(() => {
    const priorityRank = { High: 0, Medium: 1, Low: 2 };
    return data.tasks
      .filter((t) => !t.completed)
      .sort((a, b) => priorityRank[a.priority] - priorityRank[b.priority])
      .slice(0, 5);
  }, [data.tasks]);

  // SVG Ring calculation
  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const strokeOffset =
    circumference - (stats.dailyProgressPct / 100) * circumference;

  return (
    <div className="space-y-8">
      {/* Welcome Hero Card */}
      <section className="rounded-2xl bg-white dark:bg-[#16181D] border border-black/6 dark:border-white/8 p-6 sm:p-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-medium text-[#6E6E73] dark:text-[#98989D] tabular-nums">
              {readableDate}
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#1D1D1F] dark:text-[#F5F5F7] text-balance">
              {greeting}, {data.settings.displayName}
            </h2>
            <p className="text-sm sm:text-[15px] text-[#515154] dark:text-[#A1A1A6] leading-relaxed">
              {dailyMessage}
            </p>
          </div>

          {/* Daily Progress Indicator */}
          <div className="flex items-center gap-5 shrink-0 pt-2 md:pt-0">
            <div className="relative w-24 h-24 flex items-center justify-center shrink-0">
              <svg className="w-24 h-24 -rotate-90" viewBox="0 0 96 96">
                <circle
                  cx="48"
                  cy="48"
                  r={radius}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="7"
                  className="text-black/6 dark:text-white/10"
                />
                <circle
                  cx="48"
                  cy="48"
                  r={radius}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="7"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeOffset}
                  className="text-[#0071E3] dark:text-[#2997FF] transition-all duration-500"
                />
              </svg>
              <span className="absolute font-mono text-lg font-semibold tabular-nums text-[#1D1D1F] dark:text-[#F5F5F7]">
                {stats.dailyProgressPct}%
              </span>
            </div>
            <div className="space-y-1">
              <p className="text-xs font-medium text-[#6E6E73] dark:text-[#98989D]">
                Daily Progress
              </p>
              <p className="text-sm font-semibold tabular-nums text-[#1D1D1F] dark:text-[#F5F5F7]">
                {stats.completedDailyUnits} of {stats.totalDailyUnits} completed
              </p>
              <button
                type="button"
                onClick={onQuickAddTask}
                className="mt-1 inline-flex items-center gap-1.5 text-xs font-medium text-[#0071E3] dark:text-[#2997FF] hover:underline"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Quick-add task</span>
              </button>
            </div>
          </div>
        </div>

        {/* Optional Demo Data Prompt when workspace is fresh */}
        {isCompletelyEmpty && (
          <div className="mt-6 pt-6 border-t border-black/6 dark:border-white/8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <Sparkles className="w-5 h-5 text-[#0071E3] dark:text-[#2997FF] shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-[#1D1D1F] dark:text-[#F5F5F7]">
                  Your workspace is clean and ready
                </p>
                <p className="text-xs text-[#6E6E73] dark:text-[#98989D] mt-0.5">
                  Start by adding your first task, or load optional sample student data to explore every section. You can remove sample data anytime in Settings.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={loadSampleData}
                className="min-h-[40px] px-4 py-2 rounded-xl border border-black/10 dark:border-white/12 text-xs font-medium text-[#1D1D1F] dark:text-[#F5F5F7] hover:bg-neutral-50 dark:hover:bg-[#1E2028] transition-colors whitespace-nowrap"
              >
                Load Sample Data
              </button>
              <button
                type="button"
                onClick={onQuickAddTask}
                className="min-h-[40px] px-4 py-2 rounded-xl bg-[#0071E3] text-white text-xs font-medium hover:bg-[#0062C4] transition-colors whitespace-nowrap"
              >
                Add First Task
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Daily Productivity Overview (4-column KPI strip) */}
      <section aria-label="Daily overview metrics" className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => onNavigate('tasks')}
          className="text-left rounded-2xl bg-white dark:bg-[#16181D] border border-black/6 dark:border-white/8 p-5 hover:border-black/15 dark:hover:border-white/16 transition-colors"
        >
          <p className="text-xs font-medium text-[#6E6E73] dark:text-[#98989D]">
            Tasks Completed
          </p>
          <p className="mt-2 font-display text-2xl font-semibold tabular-nums text-[#1D1D1F] dark:text-[#F5F5F7]">
            {stats.completedTasks}
          </p>
          <p className="mt-1 text-xs text-[#6E6E73] dark:text-[#98989D] tabular-nums">
            {stats.remainingTasks} remaining
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('planner')}
          className="text-left rounded-2xl bg-white dark:bg-[#16181D] border border-black/6 dark:border-white/8 p-5 hover:border-black/15 dark:hover:border-white/16 transition-colors"
        >
          <p className="text-xs font-medium text-[#6E6E73] dark:text-[#98989D]">
            Study Time Today
          </p>
          <p className="mt-2 font-display text-2xl font-semibold tabular-nums text-[#1D1D1F] dark:text-[#F5F5F7]">
            {formatMinutesToHours(stats.todayStudyMinutes)}
          </p>
          <p className="mt-1 text-xs text-[#6E6E73] dark:text-[#98989D] tabular-nums">
            {formatMinutesToHours(stats.todayPlannedMinutes)} scheduled
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('habits')}
          className="text-left rounded-2xl bg-white dark:bg-[#16181D] border border-black/6 dark:border-white/8 p-5 hover:border-black/15 dark:hover:border-white/16 transition-colors"
        >
          <p className="text-xs font-medium text-[#6E6E73] dark:text-[#98989D]">
            Habit Summary
          </p>
          <p className="mt-2 font-display text-2xl font-semibold tabular-nums text-[#1D1D1F] dark:text-[#F5F5F7]">
            {stats.habitsDoneToday} / {stats.totalHabits}
          </p>
          <p className="mt-1 text-xs text-[#6E6E73] dark:text-[#98989D]">
            completed today
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('routine')}
          className="text-left rounded-2xl bg-white dark:bg-[#16181D] border border-black/6 dark:border-white/8 p-5 hover:border-black/15 dark:hover:border-white/16 transition-colors"
        >
          <p className="text-xs font-medium text-[#6E6E73] dark:text-[#98989D]">
            Daily Routine
          </p>
          <p className="mt-2 font-display text-2xl font-semibold tabular-nums text-[#1D1D1F] dark:text-[#F5F5F7]">
            {stats.routineDoneToday} / {stats.totalRoutine}
          </p>
          <p className="mt-1 text-xs text-[#6E6E73] dark:text-[#98989D]">
            activities done
          </p>
        </button>
      </section>

      {/* Main Content Split: Priority Tasks + Today's Study Schedule & Habits */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Pending Tasks Card */}
        <section className="lg:col-span-7 rounded-2xl bg-white dark:bg-[#16181D] border border-black/6 dark:border-white/8 overflow-hidden">
          <div className="px-6 py-4 border-b border-black/6 dark:border-white/8 flex items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                Up Next in Tasks
              </h3>
              <p className="text-xs text-[#6E6E73] dark:text-[#98989D] mt-0.5 tabular-nums">
                {stats.remainingTasks} pending · {stats.completedTasks} completed
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('tasks')}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#0071E3] dark:text-[#2997FF] hover:underline whitespace-nowrap"
            >
              <span>View all</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {pendingTasksPreview.length === 0 ? (
            <div className="px-6 py-10 text-center">
              <p className="text-sm text-[#6E6E73] dark:text-[#98989D]">
                No pending tasks right now.
              </p>
              <button
                type="button"
                onClick={onQuickAddTask}
                className="mt-3 min-h-[40px] px-4 py-2 rounded-xl bg-[#F5F5F7] dark:bg-[#1E2028] text-xs font-medium text-[#1D1D1F] dark:text-[#F5F5F7] hover:bg-black/8 dark:hover:bg-white/10 transition-colors"
              >
                Add a task
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-black/6 dark:divide-white/8">
              {pendingTasksPreview.map((task) => (
                <li key={task.id} className="px-6 py-3.5 flex items-start gap-3.5">
                  <button
                    type="button"
                    onClick={() => toggleTask(task.id)}
                    aria-label={`Mark ${task.title} complete`}
                    className="mt-0.5 w-5 h-5 rounded-md border border-black/25 dark:border-white/25 flex items-center justify-center shrink-0 hover:border-[#0071E3] transition-colors"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-[#1D1D1F] dark:text-[#F5F5F7] truncate">
                      {task.title}
                    </p>
                    <div className="mt-1 flex items-center gap-2 text-xs text-[#6E6E73] dark:text-[#98989D]">
                      <span>{task.category}</span>
                      <span aria-hidden="true">·</span>
                      <span
                        className={
                          task.priority === 'High'
                            ? 'text-red-600 dark:text-red-400 font-medium'
                            : task.priority === 'Medium'
                            ? 'text-amber-600 dark:text-amber-400 font-medium'
                            : ''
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
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Right Column: Today's Study Schedule & Habit Check-in */}
        <div className="lg:col-span-5 space-y-6">
          {/* Today's Study Schedule */}
          <section className="rounded-2xl bg-white dark:bg-[#16181D] border border-black/6 dark:border-white/8 overflow-hidden">
            <div className="px-6 py-4 border-b border-black/6 dark:border-white/8 flex items-center justify-between gap-4">
              <h3 className="text-base font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                Today’s Study Schedule
              </h3>
              <button
                type="button"
                onClick={() => onNavigate('planner')}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#0071E3] dark:text-[#2997FF] hover:underline whitespace-nowrap"
              >
                <span>Open planner</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {stats.todaySessions.length === 0 ? (
              <div className="px-6 py-8 text-center">
                <p className="text-sm text-[#6E6E73] dark:text-[#98989D]">
                  No study sessions scheduled for today.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('planner')}
                  className="mt-3 text-xs font-medium text-[#0071E3] dark:text-[#2997FF] hover:underline"
                >
                  Schedule a session
                </button>
              </div>
            ) : (
              <ul className="divide-y divide-black/6 dark:divide-white/8">
                {stats.todaySessions.map((session) => {
                  const subj = subjectById.get(session.subjectId);
                  return (
                    <li
                      key={session.id}
                      className="px-6 py-3.5 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <button
                          type="button"
                          onClick={() => toggleStudySession(session.id)}
                          aria-label={`Toggle completion for ${session.title}`}
                          className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 transition-colors ${
                            session.completed
                              ? 'bg-emerald-600 border-emerald-600 text-white'
                              : 'border-black/25 dark:border-white/25 hover:border-[#0071E3]'
                          }`}
                        >
                          {session.completed && <Check className="w-3 h-3 stroke-[2.5]" />}
                        </button>
                        <div className="min-w-0">
                          <p
                            className={`text-sm font-medium truncate ${
                              session.completed
                                ? 'line-through text-[#8E8E93]'
                                : 'text-[#1D1D1F] dark:text-[#F5F5F7]'
                            }`}
                          >
                            {session.title}
                          </p>
                          <p className="text-xs text-[#6E6E73] dark:text-[#98989D] truncate">
                            {subj?.name || 'Study'} ·{' '}
                            <span className="tabular-nums">{session.startTime}</span>
                          </p>
                        </div>
                      </div>
                      <span className="text-xs font-mono tabular-nums text-[#6E6E73] dark:text-[#98989D] shrink-0 flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {session.durationMinutes}m
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          {/* Habit Completion Summary */}
          <section className="rounded-2xl bg-white dark:bg-[#16181D] border border-black/6 dark:border-white/8 overflow-hidden">
            <div className="px-6 py-4 border-b border-black/6 dark:border-white/8 flex items-center justify-between gap-4">
              <h3 className="text-base font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                Today’s Habits
              </h3>
              <button
                type="button"
                onClick={() => onNavigate('habits')}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#0071E3] dark:text-[#2997FF] hover:underline whitespace-nowrap"
              >
                <span>Habit tracker</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {data.habits.length === 0 ? (
              <div className="px-6 py-8 text-center">
                <p className="text-sm text-[#6E6E73] dark:text-[#98989D]">
                  No habits created yet.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-black/6 dark:divide-white/8">
                {data.habits.slice(0, 4).map((habit) => {
                  const count = habit.completions[today] || 0;
                  const done = count >= habit.dailyTarget;
                  return (
                    <li
                      key={habit.id}
                      className="px-6 py-3 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-[#1D1D1F] dark:text-[#F5F5F7] truncate">
                          {habit.title}
                        </p>
                        <p className="text-xs text-[#6E6E73] dark:text-[#98989D] tabular-nums">
                          {count} / {habit.dailyTarget} today
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => incrementHabitForDate(habit.id, today)}
                        className={`min-h-[36px] px-3 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                          done
                            ? 'bg-emerald-600/12 text-emerald-700 dark:text-emerald-400'
                            : 'bg-[#F5F5F7] dark:bg-[#1E2028] text-[#1D1D1F] dark:text-[#F5F5F7] hover:bg-black/8 dark:hover:bg-white/10'
                        }`}
                      >
                        {done ? 'Completed' : '+ Check in'}
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};

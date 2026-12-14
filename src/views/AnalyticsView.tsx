import React, { useMemo, useState } from 'react';
import { BarChart3 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  formatMinutesToHours,
  formatShortDate,
  formatWeekdayShort,
  getLast7DaysISO,
  getTodayISO,
} from '../utils/dateUtils';
import { EmptyState } from '../components/EmptyState';

export const AnalyticsView: React.FC = () => {
  const { data } = useApp();
  const today = getTodayISO();
  const last7Days = useMemo(() => getLast7DaysISO(), []);
  const [hoveredDay, setHoveredDay] = useState<string | null>(null);

  const metrics = useMemo(() => {
    const totalTasks = data.tasks.length;
    const completedTasks = data.tasks.filter((t) => t.completed).length;
    const taskCompletionRate =
      totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

    const completedSessions = data.studySessions.filter((s) => s.completed);
    const totalStudyMinutes = completedSessions.reduce(
      (sum, s) => sum + s.durationMinutes,
      0
    );

    const last7Set = new Set(last7Days);
    const weekStudyMinutes = completedSessions
      .filter((s) => last7Set.has(s.date))
      .reduce((sum, s) => sum + s.durationMinutes, 0);

    // Real 7-day habit completion rate
    let habitPossible = data.habits.length * 7;
    let habitAchieved = 0;
    if (data.habits.length > 0) {
      last7Days.forEach((day) => {
        data.habits.forEach((h) => {
          if ((h.completions[day] || 0) >= h.dailyTarget) {
            habitAchieved += 1;
          }
        });
      });
    }
    const habitCompletionPct =
      habitPossible > 0 ? Math.round((habitAchieved / habitPossible) * 100) : 0;

    // Daily chart series over last 7 days
    const dailySeries = last7Days.map((day) => {
      const studyMins = completedSessions
        .filter((s) => s.date === day)
        .reduce((sum, s) => sum + s.durationMinutes, 0);
      const tasksDone = data.tasks.filter(
        (t) => t.completed && t.completedAt === day
      ).length;
      const habitsDone = data.habits.filter(
        (h) => (h.completions[day] || 0) >= h.dailyTarget
      ).length;
      const habitPct =
        data.habits.length > 0
          ? Math.round((habitsDone / data.habits.length) * 100)
          : 0;

      return {
        date: day,
        label: formatWeekdayShort(day),
        shortDate: formatShortDate(day),
        studyMins,
        tasksDone,
        habitsDone,
        habitPct,
      };
    });

    const maxStudyMins = Math.max(60, ...dailySeries.map((d) => d.studyMins));
    const maxTasksDone = Math.max(3, ...dailySeries.map((d) => d.tasksDone));

    // Study time by subject
    const subjectTotals = data.subjects
      .map((s) => {
        const mins = completedSessions
          .filter((sess) => sess.subjectId === s.id)
          .reduce((sum, sess) => sum + sess.durationMinutes, 0);
        return { ...s, mins };
      })
      .sort((a, b) => b.mins - a.mins);

    return {
      totalTasks,
      completedTasks,
      taskCompletionRate,
      totalStudyMinutes,
      weekStudyMinutes,
      habitCompletionPct,
      habitAchieved,
      habitPossible,
      dailySeries,
      maxStudyMins,
      maxTasksDone,
      subjectTotals,
    };
  }, [data, last7Days]);

  const hasAnyData =
    data.tasks.length > 0 ||
    data.studySessions.length > 0 ||
    data.habits.length > 0 ||
    data.goals.length > 0;

  const activeHover = metrics.dailySeries.find((d) => d.date === hoveredDay);

  if (!hasAnyData) {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="font-display text-xl font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
            Progress Analytics
          </h2>
          <p className="mt-0.5 text-sm text-[#6E6E73] dark:text-[#98989D]">
            All charts reflect your real recorded activity—never simulated metrics
          </p>
        </div>
        <EmptyState
          icon={BarChart3}
          title="No recorded progress yet"
          description="Complete tasks, log study sessions, or check off daily habits to see real weekly charts and breakdowns here."
        />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-display text-xl font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
          Progress Analytics
        </h2>
        <p className="mt-0.5 text-sm text-[#6E6E73] dark:text-[#98989D]">
          Real productivity metrics computed directly from your saved activity
        </p>
      </div>

      {/* Key Metrics */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-white dark:bg-[#16181D] border border-black/6 dark:border-white/8 p-5">
          <p className="text-xs font-medium text-[#6E6E73] dark:text-[#98989D]">
            Completed Tasks
          </p>
          <p className="mt-2 font-display text-3xl font-semibold tabular-nums text-[#1D1D1F] dark:text-[#F5F5F7]">
            {metrics.completedTasks}
          </p>
          <p className="mt-1 text-xs text-[#6E6E73] dark:text-[#98989D] tabular-nums">
            {metrics.taskCompletionRate}% of {metrics.totalTasks} total tasks
          </p>
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#16181D] border border-black/6 dark:border-white/8 p-5">
          <p className="text-xs font-medium text-[#6E6E73] dark:text-[#98989D]">
            Study Time (7 Days)
          </p>
          <p className="mt-2 font-display text-3xl font-semibold tabular-nums text-[#1D1D1F] dark:text-[#F5F5F7]">
            {formatMinutesToHours(metrics.weekStudyMinutes)}
          </p>
          <p className="mt-1 text-xs text-[#6E6E73] dark:text-[#98989D] tabular-nums">
            {formatMinutesToHours(metrics.totalStudyMinutes)} all-time recorded
          </p>
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#16181D] border border-black/6 dark:border-white/8 p-5">
          <p className="text-xs font-medium text-[#6E6E73] dark:text-[#98989D]">
            Habit Consistency (7 Days)
          </p>
          <p className="mt-2 font-display text-3xl font-semibold tabular-nums text-[#1D1D1F] dark:text-[#F5F5F7]">
            {metrics.habitCompletionPct}%
          </p>
          <p className="mt-1 text-xs text-[#6E6E73] dark:text-[#98989D] tabular-nums">
            {metrics.habitAchieved} of {metrics.habitPossible} daily check-ins met
          </p>
        </div>
      </section>

      {/* Weekly Progress Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Weekly Study Time Bar Chart */}
        <section className="rounded-2xl bg-white dark:bg-[#16181D] border border-black/6 dark:border-white/8 p-6 space-y-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h3 className="text-base font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                Weekly Study Time
              </h3>
              <p className="text-xs text-[#6E6E73] dark:text-[#98989D]">
                Completed study minutes over the last 7 days
              </p>
            </div>
            {activeHover && (
              <span className="text-xs font-mono tabular-nums text-[#0071E3] dark:text-[#2997FF]">
                {activeHover.shortDate}: {formatMinutesToHours(activeHover.studyMins)}
              </span>
            )}
          </div>

          <div className="h-48 flex items-end justify-between gap-2 sm:gap-3 pt-4">
            {metrics.dailySeries.map((day) => {
              const heightPct = Math.round((day.studyMins / metrics.maxStudyMins) * 100);
              const isToday = day.date === today;
              return (
                <button
                  key={day.date}
                  type="button"
                  onMouseEnter={() => setHoveredDay(day.date)}
                  onMouseLeave={() => setHoveredDay(null)}
                  onFocus={() => setHoveredDay(day.date)}
                  onClick={() => setHoveredDay(day.date)}
                  className="flex-1 h-full flex flex-col items-center justify-end gap-2 group focus:outline-none"
                >
                  <span className="text-[11px] font-mono tabular-nums text-[#6E6E73] dark:text-[#98989D]">
                    {day.studyMins > 0 ? `${day.studyMins}m` : '0'}
                  </span>
                  <div className="w-full max-w-[36px] flex-1 flex items-end rounded-lg bg-[#F5F5F7] dark:bg-[#1E2028] overflow-hidden p-0.5">
                    <div
                      className={`w-full rounded-md transition-all duration-300 ${
                        isToday
                          ? 'bg-[#0071E3] dark:bg-[#2997FF]'
                          : 'bg-[#0071E3]/65 dark:bg-[#2997FF]/65 group-hover:bg-[#0071E3]'
                      }`}
                      style={{ height: `${Math.max(day.studyMins > 0 ? 8 : 0, heightPct)}%` }}
                    />
                  </div>
                  <span
                    className={`text-xs ${
                      isToday
                        ? 'font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]'
                        : 'text-[#6E6E73] dark:text-[#98989D]'
                    }`}
                  >
                    {day.label}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Weekly Tasks & Habit Consistency */}
        <section className="rounded-2xl bg-white dark:bg-[#16181D] border border-black/6 dark:border-white/8 p-6 space-y-5">
          <div>
            <h3 className="text-base font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
              Weekly Tasks & Habits
            </h3>
            <p className="text-xs text-[#6E6E73] dark:text-[#98989D]">
              Tasks completed and daily habit completion rate (last 7 days)
            </p>
          </div>

          <div className="h-48 flex items-end justify-between gap-2 sm:gap-3 pt-4">
            {metrics.dailySeries.map((day) => {
              const taskBarPct = Math.round((day.tasksDone / metrics.maxTasksDone) * 100);
              const isToday = day.date === today;
              return (
                <div
                  key={day.date}
                  className="flex-1 h-full flex flex-col items-center justify-end gap-2"
                >
                  <span className="text-[11px] font-mono tabular-nums text-[#6E6E73] dark:text-[#98989D]">
                    {day.tasksDone}t · {day.habitPct}%
                  </span>
                  <div className="w-full max-w-[40px] flex-1 flex items-end justify-center gap-1 rounded-lg bg-[#F5F5F7] dark:bg-[#1E2028] p-1">
                    <div
                      title={`${day.tasksDone} tasks completed`}
                      className="w-1/2 rounded-sm bg-[#1D1D1F] dark:bg-[#E5E5EA] transition-all duration-300"
                      style={{ height: `${Math.max(day.tasksDone > 0 ? 8 : 0, taskBarPct)}%` }}
                    />
                    <div
                      title={`${day.habitPct}% habits completed`}
                      className="w-1/2 rounded-sm bg-emerald-600 dark:bg-emerald-500 transition-all duration-300"
                      style={{ height: `${Math.max(day.habitPct > 0 ? 8 : 0, day.habitPct)}%` }}
                    />
                  </div>
                  <span
                    className={`text-xs ${
                      isToday
                        ? 'font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]'
                        : 'text-[#6E6E73] dark:text-[#98989D]'
                    }`}
                  >
                    {day.label}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="pt-2 border-t border-black/6 dark:border-white/8 flex items-center gap-5 text-xs text-[#6E6E73] dark:text-[#98989D]">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-[#1D1D1F] dark:bg-[#E5E5EA]" />
              Tasks completed
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-emerald-600 dark:bg-emerald-500" />
              Habit completion %
            </span>
          </div>
        </section>
      </div>

      {/* Subject Breakdown */}
      {metrics.subjectTotals.length > 0 && (
        <section className="rounded-2xl bg-white dark:bg-[#16181D] border border-black/6 dark:border-white/8 p-6 space-y-4">
          <div>
            <h3 className="text-base font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
              Study Time by Subject
            </h3>
            <p className="text-xs text-[#6E6E73] dark:text-[#98989D]">
              Cumulative recorded study hours across your subjects
            </p>
          </div>
          <div className="space-y-3">
            {metrics.subjectTotals.map((subj) => {
              const pct =
                metrics.totalStudyMinutes > 0
                  ? Math.round((subj.mins / metrics.totalStudyMinutes) * 100)
                  : 0;
              return (
                <div key={subj.id} className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium text-[#1D1D1F] dark:text-[#F5F5F7] flex items-center gap-2">
                      <span
                        className="w-2.5 h-2.5 rounded-full"
                        style={{ backgroundColor: subj.color }}
                      />
                      {subj.name}
                    </span>
                    <span className="font-mono text-xs tabular-nums text-[#6E6E73] dark:text-[#98989D]">
                      {formatMinutesToHours(subj.mins)} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-[#F5F5F7] dark:bg-[#1E2028] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: subj.color,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
};

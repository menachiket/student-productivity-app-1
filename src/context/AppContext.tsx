import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  AppData,
  Goal,
  GoalCategory,
  Habit,
  Priority,
  RoutineActivity,
  RoutinePeriod,
  StudySession,
  Subject,
  Task,
  ThemeMode,
  ToastMessage,
} from '../types/productivity';
import { generateId, getTodayISO } from '../utils/dateUtils';
import {
  createEmptyData,
  createSampleData,
  loadAppData,
  sanitizeAppData,
  saveAppData,
} from '../utils/storage';

interface AppContextValue {
  data: AppData;
  toasts: ToastMessage[];
  hasSampleData: boolean;
  showToast: (text: string, tone?: ToastMessage['tone']) => void;
  dismissToast: (id: string) => void;

  // Settings
  updateDisplayName: (name: string) => void;
  setTheme: (theme: ThemeMode) => void;

  // Tasks
  addTask: (task: {
    title: string;
    description: string;
    priority: Priority;
    dueDate: string;
    category: string;
  }) => void;
  updateTask: (
    id: string,
    updates: Partial<Omit<Task, 'id' | 'createdAt'>>
  ) => void;
  toggleTask: (id: string) => void;
  deleteTask: (id: string) => void;

  // Subjects
  addSubject: (subject: Omit<Subject, 'id'>) => string;
  updateSubject: (id: string, updates: Partial<Omit<Subject, 'id'>>) => void;
  deleteSubject: (id: string) => void;

  // Study Sessions
  addStudySession: (session: Omit<StudySession, 'id'>) => void;
  updateStudySession: (
    id: string,
    updates: Partial<Omit<StudySession, 'id'>>
  ) => void;
  toggleStudySession: (id: string) => void;
  deleteStudySession: (id: string) => void;

  // Habits
  addHabit: (habit: { title: string; dailyTarget: number }) => void;
  updateHabit: (id: string, updates: { title: string; dailyTarget: number }) => void;
  deleteHabit: (id: string) => void;
  incrementHabitForDate: (id: string, dateISO: string) => void;
  toggleHabitForDate: (id: string, dateISO: string) => void;

  // Daily Routine
  addRoutineActivity: (activity: {
    period: RoutinePeriod;
    title: string;
    timeHint: string;
  }) => void;
  updateRoutineActivity: (
    id: string,
    updates: Partial<Omit<RoutineActivity, 'id'>>
  ) => void;
  deleteRoutineActivity: (id: string) => void;
  toggleRoutineActivityToday: (id: string) => void;
  moveRoutineActivity: (id: string, direction: 'up' | 'down') => void;

  // Goals
  addGoal: (goal: {
    title: string;
    description: string;
    category: GoalCategory;
    targetDate: string;
    progress: number;
  }) => void;
  updateGoal: (id: string, updates: Partial<Omit<Goal, 'id' | 'createdAt'>>) => void;
  deleteGoal: (id: string) => void;

  // Data Management
  loadSampleData: () => void;
  removeSampleData: () => void;
  importJSONData: (jsonText: string) => void;
  resetAllData: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [data, setData] = useState<AppData>(() => loadAppData());
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const showToast = useCallback(
    (text: string, tone: ToastMessage['tone'] = 'success') => {
      const id = generateId();
      setToasts((prev) => [...prev.slice(-2), { id, text, tone }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3200);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Persist changes to localStorage
  useEffect(() => {
    saveAppData(data);
  }, [data]);

  // Sync Tailwind .dark class & browser theme-color meta tag
  useEffect(() => {
    const root = document.documentElement;
    if (data.settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute(
        'content',
        data.settings.theme === 'dark' ? '#0B0C0E' : '#F5F5F7'
      );
    }
  }, [data.settings.theme]);

  const hasSampleData = useMemo(() => {
    return (
      data.tasks.some((i) => i.isSample) ||
      data.subjects.some((i) => i.isSample) ||
      data.studySessions.some((i) => i.isSample) ||
      data.habits.some((i) => i.isSample) ||
      data.routineActivities.some((i) => i.isSample) ||
      data.goals.some((i) => i.isSample)
    );
  }, [data]);

  const updateDisplayName = useCallback(
    (name: string) => {
      const cleaned = name.trim();
      if (!cleaned) return;
      setData((prev) => ({
        ...prev,
        settings: { ...prev.settings, displayName: cleaned },
      }));
      showToast('Display name updated');
    },
    [showToast]
  );

  const setTheme = useCallback(
    (theme: ThemeMode) => {
      setData((prev) => ({
        ...prev,
        settings: { ...prev.settings, theme },
      }));
    },
    []
  );

  // Tasks
  const addTask = useCallback(
    (input: {
      title: string;
      description: string;
      priority: Priority;
      dueDate: string;
      category: string;
    }) => {
      const today = getTodayISO();
      const newTask: Task = {
        id: generateId(),
        title: input.title.trim(),
        description: input.description.trim(),
        priority: input.priority,
        dueDate: input.dueDate,
        category: input.category.trim() || 'General',
        completed: false,
        completedAt: null,
        createdAt: today,
      };
      setData((prev) => ({ ...prev, tasks: [newTask, ...prev.tasks] }));
      showToast('Task added');
    },
    [showToast]
  );

  const updateTask = useCallback(
    (id: string, updates: Partial<Omit<Task, 'id' | 'createdAt'>>) => {
      setData((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) => (t.id === id ? { ...t, ...updates } : t)),
      }));
      showToast('Task updated');
    },
    [showToast]
  );

  const toggleTask = useCallback((id: string) => {
    const today = getTodayISO();
    setData((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => {
        if (t.id !== id) return t;
        const nextCompleted = !t.completed;
        return {
          ...t,
          completed: nextCompleted,
          completedAt: nextCompleted ? today : null,
        };
      }),
    }));
  }, []);

  const deleteTask = useCallback(
    (id: string) => {
      setData((prev) => ({
        ...prev,
        tasks: prev.tasks.filter((t) => t.id !== id),
      }));
      showToast('Task deleted', 'info');
    },
    [showToast]
  );

  // Subjects
  const addSubject = useCallback(
    (subject: Omit<Subject, 'id'>) => {
      const id = generateId();
      setData((prev) => ({
        ...prev,
        subjects: [...prev.subjects, { ...subject, id }],
      }));
      showToast('Subject added');
      return id;
    },
    [showToast]
  );

  const updateSubject = useCallback(
    (id: string, updates: Partial<Omit<Subject, 'id'>>) => {
      setData((prev) => ({
        ...prev,
        subjects: prev.subjects.map((s) => (s.id === id ? { ...s, ...updates } : s)),
      }));
      showToast('Subject updated');
    },
    [showToast]
  );

  const deleteSubject = useCallback(
    (id: string) => {
      setData((prev) => ({
        ...prev,
        subjects: prev.subjects.filter((s) => s.id !== id),
        studySessions: prev.studySessions.filter((sess) => sess.subjectId !== id),
      }));
      showToast('Subject and linked sessions removed', 'info');
    },
    [showToast]
  );

  // Study Sessions
  const addStudySession = useCallback(
    (session: Omit<StudySession, 'id'>) => {
      const newSession: StudySession = {
        ...session,
        id: generateId(),
      };
      setData((prev) => ({
        ...prev,
        studySessions: [newSession, ...prev.studySessions],
      }));
      showToast(session.completed ? 'Study session recorded' : 'Study session scheduled');
    },
    [showToast]
  );

  const updateStudySession = useCallback(
    (id: string, updates: Partial<Omit<StudySession, 'id'>>) => {
      setData((prev) => ({
        ...prev,
        studySessions: prev.studySessions.map((s) =>
          s.id === id ? { ...s, ...updates } : s
        ),
      }));
      showToast('Study session updated');
    },
    [showToast]
  );

  const toggleStudySession = useCallback((id: string) => {
    const today = getTodayISO();
    setData((prev) => ({
      ...prev,
      studySessions: prev.studySessions.map((s) => {
        if (s.id !== id) return s;
        const nextCompleted = !s.completed;
        return {
          ...s,
          completed: nextCompleted,
          completedAt: nextCompleted ? s.date || today : null,
        };
      }),
    }));
  }, []);

  const deleteStudySession = useCallback(
    (id: string) => {
      setData((prev) => ({
        ...prev,
        studySessions: prev.studySessions.filter((s) => s.id !== id),
      }));
      showToast('Study session removed', 'info');
    },
    [showToast]
  );

  // Habits
  const addHabit = useCallback(
    (input: { title: string; dailyTarget: number }) => {
      const newHabit: Habit = {
        id: generateId(),
        title: input.title.trim(),
        dailyTarget: Math.max(1, Math.min(10, input.dailyTarget)),
        completions: {},
        createdAt: getTodayISO(),
      };
      setData((prev) => ({ ...prev, habits: [...prev.habits, newHabit] }));
      showToast('Habit created');
    },
    [showToast]
  );

  const updateHabit = useCallback(
    (id: string, updates: { title: string; dailyTarget: number }) => {
      setData((prev) => ({
        ...prev,
        habits: prev.habits.map((h) =>
          h.id === id
            ? {
                ...h,
                title: updates.title.trim(),
                dailyTarget: Math.max(1, Math.min(10, updates.dailyTarget)),
              }
            : h
        ),
      }));
      showToast('Habit updated');
    },
    [showToast]
  );

  const deleteHabit = useCallback(
    (id: string) => {
      setData((prev) => ({
        ...prev,
        habits: prev.habits.filter((h) => h.id !== id),
      }));
      showToast('Habit deleted', 'info');
    },
    [showToast]
  );

  const incrementHabitForDate = useCallback((id: string, dateISO: string) => {
    setData((prev) => ({
      ...prev,
      habits: prev.habits.map((h) => {
        if (h.id !== id) return h;
        const current = h.completions[dateISO] || 0;
        const next = current >= h.dailyTarget ? 0 : current + 1;
        const updatedCompletions = { ...h.completions };
        if (next === 0) {
          delete updatedCompletions[dateISO];
        } else {
          updatedCompletions[dateISO] = next;
        }
        return { ...h, completions: updatedCompletions };
      }),
    }));
  }, []);

  const toggleHabitForDate = useCallback((id: string, dateISO: string) => {
    setData((prev) => ({
      ...prev,
      habits: prev.habits.map((h) => {
        if (h.id !== id) return h;
        const current = h.completions[dateISO] || 0;
        const updatedCompletions = { ...h.completions };
        if (current >= h.dailyTarget) {
          delete updatedCompletions[dateISO];
        } else {
          updatedCompletions[dateISO] = h.dailyTarget;
        }
        return { ...h, completions: updatedCompletions };
      }),
    }));
  }, []);

  // Routine
  const addRoutineActivity = useCallback(
    (input: { period: RoutinePeriod; title: string; timeHint: string }) => {
      setData((prev) => {
        const periodItems = prev.routineActivities.filter(
          (a) => a.period === input.period
        );
        const maxOrder = periodItems.reduce((max, item) => Math.max(max, item.order), -1);
        const newActivity: RoutineActivity = {
          id: generateId(),
          period: input.period,
          title: input.title.trim(),
          timeHint: input.timeHint,
          order: maxOrder + 1,
          completedDates: [],
        };
        return {
          ...prev,
          routineActivities: [...prev.routineActivities, newActivity],
        };
      });
      showToast('Routine activity added');
    },
    [showToast]
  );

  const updateRoutineActivity = useCallback(
    (id: string, updates: Partial<Omit<RoutineActivity, 'id'>>) => {
      setData((prev) => ({
        ...prev,
        routineActivities: prev.routineActivities.map((a) =>
          a.id === id ? { ...a, ...updates } : a
        ),
      }));
      showToast('Routine activity updated');
    },
    [showToast]
  );

  const deleteRoutineActivity = useCallback(
    (id: string) => {
      setData((prev) => ({
        ...prev,
        routineActivities: prev.routineActivities.filter((a) => a.id !== id),
      }));
      showToast('Routine activity removed', 'info');
    },
    [showToast]
  );

  const toggleRoutineActivityToday = useCallback((id: string) => {
    const today = getTodayISO();
    setData((prev) => ({
      ...prev,
      routineActivities: prev.routineActivities.map((a) => {
        if (a.id !== id) return a;
        const exists = a.completedDates.includes(today);
        return {
          ...a,
          completedDates: exists
            ? a.completedDates.filter((d) => d !== today)
            : [...a.completedDates, today],
        };
      }),
    }));
  }, []);

  const moveRoutineActivity = useCallback((id: string, direction: 'up' | 'down') => {
    setData((prev) => {
      const target = prev.routineActivities.find((a) => a.id === id);
      if (!target) return prev;
      const group = prev.routineActivities
        .filter((a) => a.period === target.period)
        .sort((a, b) => a.order - b.order);
      const index = group.findIndex((a) => a.id === id);
      const swapIndex = direction === 'up' ? index - 1 : index + 1;
      if (swapIndex < 0 || swapIndex >= group.length) return prev;

      const reordered = [...group];
      const [moved] = reordered.splice(index, 1);
      reordered.splice(swapIndex, 0, moved);

      const orderMap = new Map<string, number>();
      reordered.forEach((item, idx) => orderMap.set(item.id, idx));

      return {
        ...prev,
        routineActivities: prev.routineActivities.map((a) =>
          orderMap.has(a.id) ? { ...a, order: orderMap.get(a.id)! } : a
        ),
      };
    });
  }, []);

  // Goals
  const addGoal = useCallback(
    (input: {
      title: string;
      description: string;
      category: GoalCategory;
      targetDate: string;
      progress: number;
    }) => {
      const clamped = Math.max(0, Math.min(100, input.progress));
      const newGoal: Goal = {
        id: generateId(),
        title: input.title.trim(),
        description: input.description.trim(),
        category: input.category,
        targetDate: input.targetDate,
        progress: clamped,
        completed: clamped >= 100,
        createdAt: getTodayISO(),
      };
      setData((prev) => ({ ...prev, goals: [newGoal, ...prev.goals] }));
      showToast('Goal created');
    },
    [showToast]
  );

  const updateGoal = useCallback(
    (id: string, updates: Partial<Omit<Goal, 'id' | 'createdAt'>>) => {
      setData((prev) => ({
        ...prev,
        goals: prev.goals.map((g) => {
          if (g.id !== id) return g;
          const nextProgress =
            typeof updates.progress === 'number'
              ? Math.max(0, Math.min(100, updates.progress))
              : g.progress;
          const nextCompleted =
            typeof updates.completed === 'boolean'
              ? updates.completed
              : nextProgress >= 100;
          return {
            ...g,
            ...updates,
            progress: nextCompleted && nextProgress < 100 && updates.completed ? 100 : nextProgress,
            completed: nextCompleted,
          };
        }),
      }));
    },
    []
  );

  const deleteGoal = useCallback(
    (id: string) => {
      setData((prev) => ({
        ...prev,
        goals: prev.goals.filter((g) => g.id !== id),
      }));
      showToast('Goal deleted', 'info');
    },
    [showToast]
  );

  // Data Management
  const loadSampleData = useCallback(() => {
    const sample = createSampleData();
    setData((prev) => ({
      ...prev,
      tasks: [...prev.tasks.filter((i) => !i.isSample), ...sample.tasks],
      subjects: [...prev.subjects.filter((i) => !i.isSample), ...sample.subjects],
      studySessions: [
        ...prev.studySessions.filter((i) => !i.isSample),
        ...sample.studySessions,
      ],
      habits: [...prev.habits.filter((i) => !i.isSample), ...sample.habits],
      routineActivities: [
        ...prev.routineActivities.filter((i) => !i.isSample),
        ...sample.routineActivities,
      ],
      goals: [...prev.goals.filter((i) => !i.isSample), ...sample.goals],
    }));
    showToast('Sample demo data loaded');
  }, [showToast]);

  const removeSampleData = useCallback(() => {
    setData((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((i) => !i.isSample),
      subjects: prev.subjects.filter((i) => !i.isSample),
      studySessions: prev.studySessions.filter((i) => !i.isSample),
      habits: prev.habits.filter((i) => !i.isSample),
      routineActivities: prev.routineActivities.filter((i) => !i.isSample),
      goals: prev.goals.filter((i) => !i.isSample),
    }));
    showToast('Sample demo data removed', 'info');
  }, [showToast]);

  const importJSONData = useCallback(
    (jsonText: string) => {
      const parsed = JSON.parse(jsonText);
      const sanitized = sanitizeAppData(parsed);
      setData(sanitized);
      showToast('Data imported successfully');
    },
    [showToast]
  );

  const resetAllData = useCallback(() => {
    setData((prev) => ({
      ...createEmptyData(),
      settings: {
        ...createEmptyData().settings,
        theme: prev.settings.theme,
      },
    }));
    showToast('All application data has been reset', 'info');
  }, [showToast]);

  return (
    <AppContext.Provider
      value={{
        data,
        toasts,
        hasSampleData,
        showToast,
        dismissToast,
        updateDisplayName,
        setTheme,
        addTask,
        updateTask,
        toggleTask,
        deleteTask,
        addSubject,
        updateSubject,
        deleteSubject,
        addStudySession,
        updateStudySession,
        toggleStudySession,
        deleteStudySession,
        addHabit,
        updateHabit,
        deleteHabit,
        incrementHabitForDate,
        toggleHabitForDate,
        addRoutineActivity,
        updateRoutineActivity,
        deleteRoutineActivity,
        toggleRoutineActivityToday,
        moveRoutineActivity,
        addGoal,
        updateGoal,
        deleteGoal,
        loadSampleData,
        removeSampleData,
        importJSONData,
        resetAllData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}

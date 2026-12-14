import { AppData } from '../types/productivity';
import { addDaysISO, generateId, getTodayISO } from './dateUtils';

export const STORAGE_KEY = 'student_productivity_data_v1';
export const DATA_VERSION = 1;

export function createEmptyData(): AppData {
  return {
    version: DATA_VERSION,
    settings: {
      displayName: 'Student',
      theme: 'light',
    },
    tasks: [],
    subjects: [],
    studySessions: [],
    habits: [],
    routineActivities: [],
    goals: [],
  };
}

export function createSampleData(): Omit<AppData, 'version' | 'settings'> {
  const today = getTodayISO();
  const yesterday = addDaysISO(today, -1);
  const twoDaysAgo = addDaysISO(today, -2);
  const threeDaysAgo = addDaysISO(today, -3);
  const tomorrow = addDaysISO(today, 1);
  const nextWeek = addDaysISO(today, 7);

  const subjMathId = generateId();
  const subjCSId = generateId();
  const subjLitId = generateId();

  return {
    subjects: [
      {
        id: subjCSId,
        name: 'Computer Science',
        code: 'CS 201',
        color: '#0071E3',
        weeklyTargetHours: 8,
        isSample: true,
      },
      {
        id: subjMathId,
        name: 'Linear Algebra',
        code: 'MATH 240',
        color: '#16A34A',
        weeklyTargetHours: 6,
        isSample: true,
      },
      {
        id: subjLitId,
        name: 'Modern Literature',
        code: 'ENG 115',
        color: '#D97706',
        weeklyTargetHours: 4,
        isSample: true,
      },
    ],
    tasks: [
      {
        id: generateId(),
        title: 'Finish Data Structures Problem Set 4',
        description: 'Implement binary search tree balancing and write unit tests.',
        priority: 'High',
        dueDate: tomorrow,
        category: 'Coursework',
        completed: false,
        completedAt: null,
        createdAt: yesterday,
        isSample: true,
      },
      {
        id: generateId(),
        title: 'Review Eigenvalues Lecture Notes',
        description: 'Work through practice problems 1 to 10 in Chapter 5.',
        priority: 'Medium',
        dueDate: today,
        category: 'Exams',
        completed: true,
        completedAt: today,
        createdAt: twoDaysAgo,
        isSample: true,
      },
      {
        id: generateId(),
        title: 'Outline Literary Analysis Essay',
        description: 'Draft thesis statement and gather 3 primary source quotes.',
        priority: 'Medium',
        dueDate: addDaysISO(today, 3),
        category: 'Writing',
        completed: false,
        completedAt: null,
        createdAt: yesterday,
        isSample: true,
      },
      {
        id: generateId(),
        title: 'Organize Semester Study Folder',
        description: 'Archive completed handouts and label digital notes.',
        priority: 'Low',
        dueDate: nextWeek,
        category: 'Personal',
        completed: true,
        completedAt: yesterday,
        createdAt: threeDaysAgo,
        isSample: true,
      },
    ],
    studySessions: [
      {
        id: generateId(),
        subjectId: subjCSId,
        title: 'Algorithms & Trees Practice',
        date: today,
        startTime: '09:30',
        durationMinutes: 50,
        completed: true,
        completedAt: today,
        notes: 'Completed tree traversal exercises.',
        isSample: true,
      },
      {
        id: generateId(),
        subjectId: subjMathId,
        title: 'Eigenvalues Problem Review',
        date: today,
        startTime: '14:00',
        durationMinutes: 45,
        completed: false,
        completedAt: null,
        notes: 'Focus on diagonalization proofs.',
        isSample: true,
      },
      {
        id: generateId(),
        subjectId: subjLitId,
        title: 'Close Reading Chapter 3–4',
        date: yesterday,
        startTime: '16:00',
        durationMinutes: 40,
        completed: true,
        completedAt: yesterday,
        isSample: true,
      },
      {
        id: generateId(),
        subjectId: subjCSId,
        title: 'Recursion & Dynamic Programming',
        date: twoDaysAgo,
        startTime: '10:00',
        durationMinutes: 60,
        completed: true,
        completedAt: twoDaysAgo,
        isSample: true,
      },
    ],
    habits: [
      {
        id: generateId(),
        title: 'Active Recall Flashcards',
        dailyTarget: 1,
        completions: {
          [threeDaysAgo]: 1,
          [twoDaysAgo]: 1,
          [yesterday]: 1,
          [today]: 1,
        },
        createdAt: threeDaysAgo,
        isSample: true,
      },
      {
        id: generateId(),
        title: 'Read 20 Pages Offline',
        dailyTarget: 1,
        completions: {
          [twoDaysAgo]: 1,
          [yesterday]: 1,
        },
        createdAt: threeDaysAgo,
        isSample: true,
      },
      {
        id: generateId(),
        title: 'Hydration Check-ins',
        dailyTarget: 3,
        completions: {
          [yesterday]: 3,
          [today]: 2,
        },
        createdAt: twoDaysAgo,
        isSample: true,
      },
    ],
    routineActivities: [
      {
        id: generateId(),
        period: 'morning',
        title: 'Review today’s top 3 priorities',
        timeHint: '08:00',
        order: 0,
        completedDates: [today],
        isSample: true,
      },
      {
        id: generateId(),
        period: 'morning',
        title: '25-minute deep focus warm-up',
        timeHint: '08:30',
        order: 1,
        completedDates: [],
        isSample: true,
      },
      {
        id: generateId(),
        period: 'afternoon',
        title: 'Summarize lecture notes into key concepts',
        timeHint: '15:30',
        order: 0,
        completedDates: [],
        isSample: true,
      },
      {
        id: generateId(),
        period: 'evening',
        title: 'Pack study materials & plan tomorrow',
        timeHint: '20:30',
        order: 0,
        completedDates: [],
        isSample: true,
      },
    ],
    goals: [
      {
        id: generateId(),
        title: 'Maintain 3.8+ GPA This Semester',
        description: 'Stay ahead on weekly assignments and attend office hours.',
        category: 'Academic',
        targetDate: addDaysISO(today, 60),
        progress: 65,
        completed: false,
        createdAt: threeDaysAgo,
        isSample: true,
      },
      {
        id: generateId(),
        title: 'Build Consistent Morning Study Habit',
        description: 'Complete morning routine 5 days a week.',
        category: 'Personal',
        targetDate: addDaysISO(today, 21),
        progress: 40,
        completed: false,
        createdAt: twoDaysAgo,
        isSample: true,
      },
    ],
  };
}

export function loadAppData(): AppData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createEmptyData();
    const parsed = JSON.parse(raw);
    return sanitizeAppData(parsed);
  } catch {
    return createEmptyData();
  }
}

export function saveAppData(data: AppData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Handle storage quota gracefully without crashing
  }
}

export function sanitizeAppData(input: unknown): AppData {
  const empty = createEmptyData();
  if (!input || typeof input !== 'object') {
    throw new Error('Invalid backup file format.');
  }
  const obj = input as Record<string, unknown>;

  if (
    !Array.isArray(obj.tasks) ||
    !Array.isArray(obj.subjects) ||
    !Array.isArray(obj.studySessions) ||
    !Array.isArray(obj.habits) ||
    !Array.isArray(obj.routineActivities) ||
    !Array.isArray(obj.goals)
  ) {
    throw new Error('Backup JSON is missing required productivity sections.');
  }

  const rawSettings = (obj.settings && typeof obj.settings === 'object' ? obj.settings : {}) as Record<string, unknown>;

  return {
    version: typeof obj.version === 'number' ? obj.version : DATA_VERSION,
    settings: {
      displayName:
        typeof rawSettings.displayName === 'string' && rawSettings.displayName.trim()
          ? rawSettings.displayName.trim().slice(0, 60)
          : empty.settings.displayName,
      theme: rawSettings.theme === 'dark' ? 'dark' : 'light',
    },
    tasks: obj.tasks.filter((t): t is AppData['tasks'][number] => Boolean(t && typeof t === 'object' && typeof (t as { title?: unknown }).title === 'string')),
    subjects: obj.subjects.filter((s): s is AppData['subjects'][number] => Boolean(s && typeof s === 'object' && typeof (s as { name?: unknown }).name === 'string')),
    studySessions: obj.studySessions.filter((s): s is AppData['studySessions'][number] => Boolean(s && typeof s === 'object' && typeof (s as { subjectId?: unknown }).subjectId === 'string')),
    habits: obj.habits.filter((h): h is AppData['habits'][number] => Boolean(h && typeof h === 'object' && typeof (h as { title?: unknown }).title === 'string')),
    routineActivities: obj.routineActivities.filter((r): r is AppData['routineActivities'][number] => Boolean(r && typeof r === 'object' && typeof (r as { title?: unknown }).title === 'string')),
    goals: obj.goals.filter((g): g is AppData['goals'][number] => Boolean(g && typeof g === 'object' && typeof (g as { title?: unknown }).title === 'string')),
  };
}

export function exportAppDataJSON(data: AppData): string {
  return JSON.stringify(data, null, 2);
}

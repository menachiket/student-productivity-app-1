export type NavSection =
  | 'dashboard'
  | 'tasks'
  | 'planner'
  | 'habits'
  | 'routine'
  | 'goals'
  | 'analytics'
  | 'settings';

export type Priority = 'Low' | 'Medium' | 'High';

export interface Task {
  id: string;
  title: string;
  description: string;
  priority: Priority;
  dueDate: string; // YYYY-MM-DD or ''
  category: string;
  completed: boolean;
  completedAt: string | null; // ISO timestamp or YYYY-MM-DD
  createdAt: string;
  isSample?: boolean;
}

export interface Subject {
  id: string;
  name: string;
  code: string;
  color: string; // subtle hex accent
  weeklyTargetHours: number;
  isSample?: boolean;
}

export interface StudySession {
  id: string;
  subjectId: string;
  title: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  durationMinutes: number;
  completed: boolean;
  completedAt: string | null;
  notes?: string;
  isSample?: boolean;
}

export interface Habit {
  id: string;
  title: string;
  dailyTarget: number; // e.g., 1 time/day, 2 times/day
  completions: Record<string, number>; // { 'YYYY-MM-DD': count }
  createdAt: string;
  isSample?: boolean;
}

export type RoutinePeriod = 'morning' | 'afternoon' | 'evening';

export interface RoutineActivity {
  id: string;
  period: RoutinePeriod;
  title: string;
  timeHint: string; // e.g. '07:30'
  order: number;
  completedDates: string[]; // array of 'YYYY-MM-DD'
  isSample?: boolean;
}

export type GoalCategory = 'Academic' | 'Personal';

export interface Goal {
  id: string;
  title: string;
  description: string;
  category: GoalCategory;
  targetDate: string; // YYYY-MM-DD
  progress: number; // 0 to 100
  completed: boolean;
  createdAt: string;
  isSample?: boolean;
}

export type ThemeMode = 'light' | 'dark';

export interface AppSettings {
  displayName: string;
  theme: ThemeMode;
}

export interface AppData {
  version: number;
  settings: AppSettings;
  tasks: Task[];
  subjects: Subject[];
  studySessions: StudySession[];
  habits: Habit[];
  routineActivities: RoutineActivity[];
  goals: Goal[];
}

export interface ToastMessage {
  id: string;
  text: string;
  tone: 'success' | 'info' | 'error';
}

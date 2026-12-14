export function toLocalDateISO(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getTodayISO(): string {
  return toLocalDateISO(new Date());
}

export function addDaysISO(dateISO: string, offsetDays: number): string {
  const [y, m, d] = dateISO.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  date.setDate(date.getDate() + offsetDays);
  return toLocalDateISO(date);
}

/**
 * Returns 7 YYYY-MM-DD dates for the current week (Mon - Sun)
 */
export function getCurrentWeekDates(referenceDate: Date = new Date()): string[] {
  const dayOfWeek = referenceDate.getDay(); // 0 = Sun, 1 = Mon, ...
  const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  const monday = new Date(referenceDate);
  monday.setDate(referenceDate.getDate() + diffToMonday);
  const dates: string[] = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    dates.push(toLocalDateISO(d));
  }
  return dates;
}

export function getLast7DaysISO(): string[] {
  const today = getTodayISO();
  const days: string[] = [];
  for (let i = 6; i >= 0; i--) {
    days.push(addDaysISO(today, -i));
  }
  return days;
}

export function formatFullDate(date: Date = new Date()): string {
  return date.toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatShortDate(dateISO: string): string {
  if (!dateISO) return 'No date';
  const [y, m, d] = dateISO.split('-').map(Number);
  if (!y || !m || !d) return dateISO;
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  });
}

export function formatWeekdayShort(dateISO: string): string {
  const [y, m, d] = dateISO.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString(undefined, { weekday: 'short' });
}

export function formatMinutesToHours(minutes: number): string {
  if (minutes <= 0) return '0m';
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

export function getGreeting(date: Date = new Date()): string {
  const hour = date.getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export function calculateHabitStreak(
  completions: Record<string, number>,
  dailyTarget: number,
  todayISO: string = getTodayISO()
): number {
  let streak = 0;
  const todayCount = completions[todayISO] || 0;
  // Start from today if completed today, otherwise check from yesterday so an ongoing streak isn't zeroed before end of day
  let cursor = todayCount >= dailyTarget ? todayISO : addDaysISO(todayISO, -1);

  while ((completions[cursor] || 0) >= dailyTarget) {
    streak += 1;
    cursor = addDaysISO(cursor, -1);
    if (streak > 3650) break;
  }

  return streak;
}

export function generateId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
}

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Check,
  Pause,
  Pencil,
  Play,
  Plus,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { StudySession, Subject } from '../types/productivity';
import {
  formatMinutesToHours,
  formatShortDate,
  getCurrentWeekDates,
  getTodayISO,
} from '../utils/dateUtils';
import { EmptyState } from '../components/EmptyState';
import { ConfirmModal } from '../components/ConfirmModal';

const SUBJECT_COLORS = [
  '#0071E3',
  '#16A34A',
  '#D97706',
  '#7C3AED',
  '#DC2626',
  '#0D9488',
];

export const StudyPlannerView: React.FC = () => {
  const {
    data,
    addSubject,
    updateSubject,
    deleteSubject,
    addStudySession,
    updateStudySession,
    toggleStudySession,
    deleteStudySession,
    showToast,
  } = useApp();

  const today = getTodayISO();
  const weekDates = useMemo(() => getCurrentWeekDates(), []);

  // Study Timer State
  const [presetMinutes, setPresetMinutes] = useState<number>(25);
  const [secondsLeft, setSecondsLeft] = useState<number>(25 * 60);
  const [timerRunning, setTimerRunning] = useState(false);
  const [timerSubjectId, setTimerSubjectId] = useState<string>('');
  const [timerNote, setTimerNote] = useState('');
  const endTimeRef = useRef<number | null>(null);

  // Sync default subject for timer
  useEffect(() => {
    if (!timerSubjectId && data.subjects.length > 0) {
      setTimerSubjectId(data.subjects[0].id);
    } else if (
      timerSubjectId &&
      data.subjects.length > 0 &&
      !data.subjects.some((s) => s.id === timerSubjectId)
    ) {
      setTimerSubjectId(data.subjects[0].id);
    }
  }, [data.subjects, timerSubjectId]);

  useEffect(() => {
    if (!timerRunning) return;
    endTimeRef.current = Date.now() + secondsLeft * 1000;

    const interval = window.setInterval(() => {
      if (!endTimeRef.current) return;
      const remaining = Math.max(0, Math.round((endTimeRef.current - Date.now()) / 1000));
      setSecondsLeft(remaining);
      if (remaining <= 0) {
        setTimerRunning(false);
        endTimeRef.current = null;
        showToast('Study timer finished — ready to log your session!');
      }
    }, 500);

    return () => window.clearInterval(interval);
  }, [timerRunning]); // intentionally only re-subscribe when running toggles

  const handleSelectPreset = (mins: number) => {
    setTimerRunning(false);
    endTimeRef.current = null;
    setPresetMinutes(mins);
    setSecondsLeft(mins * 60);
  };

  const handleResetTimer = () => {
    setTimerRunning(false);
    endTimeRef.current = null;
    setSecondsLeft(presetMinutes * 60);
  };

  const elapsedSeconds = presetMinutes * 60 - secondsLeft;
  const elapsedMinutes = Math.max(1, Math.round(elapsedSeconds / 60));

  const handleLogTimerSession = () => {
    if (elapsedSeconds < 30 && secondsLeft > 0) {
      showToast('Run the timer for at least 30 seconds before logging', 'info');
      return;
    }
    const targetSubjectId = timerSubjectId || data.subjects[0]?.id;
    if (!targetSubjectId) {
      showToast('Please add a subject first to log a study session', 'error');
      return;
    }
    const now = new Date();
    const startHHMM = `${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes()
    ).padStart(2, '0')}`;

    addStudySession({
      subjectId: targetSubjectId,
      title: timerNote.trim() || 'Focused Study Timer Session',
      date: today,
      startTime: startHHMM,
      durationMinutes: secondsLeft === 0 ? presetMinutes : elapsedMinutes,
      completed: true,
      completedAt: today,
    });
    setTimerNote('');
    handleResetTimer();
  };

  // Subject Modal State
  const [subjectModalOpen, setSubjectModalOpen] = useState(false);
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null);
  const [subjName, setSubjName] = useState('');
  const [subjCode, setSubjCode] = useState('');
  const [subjColor, setSubjColor] = useState(SUBJECT_COLORS[0]);
  const [subjTarget, setSubjTarget] = useState('5');
  const [subjError, setSubjError] = useState('');

  // Session Modal State
  const [sessionModalOpen, setSessionModalOpen] = useState(false);
  const [editingSession, setEditingSession] = useState<StudySession | null>(null);
  const [sessSubjectId, setSessSubjectId] = useState('');
  const [sessTitle, setSessTitle] = useState('');
  const [sessDate, setSessDate] = useState(today);
  const [sessStart, setSessStart] = useState('09:00');
  const [sessDuration, setSessDuration] = useState('45');
  const [sessNotes, setSessNotes] = useState('');
  const [sessError, setSessError] = useState('');

  const [deleteTarget, setDeleteTarget] = useState<
    { type: 'subject'; item: Subject } | { type: 'session'; item: StudySession } | null
  >(null);

  const openCreateSubject = () => {
    setEditingSubject(null);
    setSubjName('');
    setSubjCode('');
    setSubjColor(SUBJECT_COLORS[data.subjects.length % SUBJECT_COLORS.length]);
    setSubjTarget('5');
    setSubjError('');
    setSubjectModalOpen(true);
  };

  const openEditSubject = (subject: Subject) => {
    setEditingSubject(subject);
    setSubjName(subject.name);
    setSubjCode(subject.code);
    setSubjColor(subject.color);
    setSubjTarget(String(subject.weeklyTargetHours));
    setSubjError('');
    setSubjectModalOpen(true);
  };

  const handleSaveSubject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subjName.trim()) {
      setSubjError('Subject name is required.');
      return;
    }
    const hrs = Number(subjTarget);
    if (!Number.isFinite(hrs) || hrs <= 0 || hrs > 80) {
      setSubjError('Weekly target hours must be between 1 and 80.');
      return;
    }
    if (editingSubject) {
      updateSubject(editingSubject.id, {
        name: subjName.trim(),
        code: subjCode.trim(),
        color: subjColor,
        weeklyTargetHours: hrs,
      });
    } else {
      addSubject({
        name: subjName.trim(),
        code: subjCode.trim(),
        color: subjColor,
        weeklyTargetHours: hrs,
      });
    }
    setSubjectModalOpen(false);
  };

  const openCreateSession = () => {
    if (data.subjects.length === 0) {
      openCreateSubject();
      return;
    }
    setEditingSession(null);
    setSessSubjectId(data.subjects[0].id);
    setSessTitle('');
    setSessDate(today);
    setSessStart('14:00');
    setSessDuration('45');
    setSessNotes('');
    setSessError('');
    setSessionModalOpen(true);
  };

  const openEditSession = (session: StudySession) => {
    setEditingSession(session);
    setSessSubjectId(session.subjectId);
    setSessTitle(session.title);
    setSessDate(session.date);
    setSessStart(session.startTime);
    setSessDuration(String(session.durationMinutes));
    setSessNotes(session.notes || '');
    setSessError('');
    setSessionModalOpen(true);
  };

  const handleSaveSession = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sessSubjectId) {
      setSessError('Please select a subject.');
      return;
    }
    if (!sessTitle.trim()) {
      setSessError('Please enter a session topic or title.');
      return;
    }
    if (!sessDate) {
      setSessError('Please select a date.');
      return;
    }
    const mins = Number(sessDuration);
    if (!Number.isFinite(mins) || mins < 5 || mins > 480) {
      setSessError('Duration must be between 5 and 480 minutes.');
      return;
    }

    if (editingSession) {
      updateStudySession(editingSession.id, {
        subjectId: sessSubjectId,
        title: sessTitle.trim(),
        date: sessDate,
        startTime: sessStart || '09:00',
        durationMinutes: mins,
        notes: sessNotes.trim(),
      });
    } else {
      addStudySession({
        subjectId: sessSubjectId,
        title: sessTitle.trim(),
        date: sessDate,
        startTime: sessStart || '09:00',
        durationMinutes: mins,
        completed: false,
        completedAt: null,
        notes: sessNotes.trim(),
      });
    }
    setSessionModalOpen(false);
  };

  // Summaries
  const summaries = useMemo(() => {
    const todayCompletedMins = data.studySessions
      .filter((s) => s.date === today && s.completed)
      .reduce((sum, s) => sum + s.durationMinutes, 0);

    const weekSet = new Set(weekDates);
    const weekCompletedMins = data.studySessions
      .filter((s) => weekSet.has(s.date) && s.completed)
      .reduce((sum, s) => sum + s.durationMinutes, 0);

    const subjectWeekMins = new Map<string, number>();
    data.studySessions
      .filter((s) => weekSet.has(s.date) && s.completed)
      .forEach((s) => {
        subjectWeekMins.set(
          s.subjectId,
          (subjectWeekMins.get(s.subjectId) || 0) + s.durationMinutes
        );
      });

    return { todayCompletedMins, weekCompletedMins, subjectWeekMins };
  }, [data.studySessions, today, weekDates]);

  const subjectLookup = useMemo(() => {
    const map = new Map<string, Subject>();
    data.subjects.forEach((s) => map.set(s.id, s));
    return map;
  }, [data.subjects]);

  const sortedSessions = useMemo(() => {
    return [...data.studySessions].sort((a, b) => {
      if (a.date !== b.date) return b.date.localeCompare(a.date);
      return a.startTime.localeCompare(b.startTime);
    });
  }, [data.studySessions]);

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');

  return (
    <div className="space-y-8">
      {/* Top Row: Study Timer + Daily/Weekly Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Focus Study Timer */}
        <section className="lg:col-span-7 rounded-2xl bg-white dark:bg-[#16181D] border border-black/6 dark:border-white/8 p-6 flex flex-col justify-between">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                Study Timer
              </h2>
              <p className="text-xs text-[#6E6E73] dark:text-[#98989D]">
                Run a focus block and save it straight to your study log
              </p>
            </div>
            <div className="flex items-center gap-1 p-1 rounded-xl bg-[#F5F5F7] dark:bg-[#1E2028]">
              {[15, 25, 45, 60].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => handleSelectPreset(m)}
                  className={`min-h-[34px] px-2.5 rounded-lg text-xs font-medium tabular-nums transition-colors ${
                    presetMinutes === m
                      ? 'bg-white dark:bg-[#2B2E38] text-[#1D1D1F] dark:text-[#F5F5F7] shadow-xs'
                      : 'text-[#6E6E73] dark:text-[#98989D]'
                  }`}
                >
                  {m}m
                </button>
              ))}
            </div>
          </div>

          <div className="my-6 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="font-mono text-5xl sm:text-6xl font-semibold tracking-tight tabular-nums text-[#1D1D1F] dark:text-[#F5F5F7]">
              {mm}:{ss}
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setTimerRunning((r) => !r)}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#0071E3] hover:bg-[#0062C4] text-white text-sm font-medium inline-flex items-center gap-2 transition-colors"
              >
                {timerRunning ? (
                  <>
                    <Pause className="w-4 h-4" />
                    <span>Pause</span>
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4" />
                    <span>Start</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleResetTimer}
                aria-label="Reset timer"
                className="min-h-[44px] px-4 py-2.5 rounded-xl border border-black/10 dark:border-white/12 text-sm font-medium text-[#1D1D1F] dark:text-[#F5F5F7] hover:bg-neutral-50 dark:hover:bg-[#1E2028] inline-flex items-center gap-2 transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Reset</span>
              </button>
            </div>
          </div>

          <div className="pt-4 border-t border-black/6 dark:border-white/8 grid grid-cols-1 sm:grid-cols-12 gap-3">
            <select
              value={timerSubjectId}
              onChange={(e) => setTimerSubjectId(e.target.value)}
              aria-label="Study timer subject"
              className="sm:col-span-4 min-h-[42px] rounded-xl border border-black/8 dark:border-white/10 bg-[#F5F5F7] dark:bg-[#1E2028] px-3 text-sm text-[#1D1D1F] dark:text-[#F5F5F7]"
            >
              {data.subjects.length === 0 ? (
                <option value="">Add a subject first</option>
              ) : (
                data.subjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))
              )}
            </select>
            <input
              type="text"
              value={timerNote}
              onChange={(e) => setTimerNote(e.target.value)}
              placeholder="What are you studying?"
              aria-label="Timer session topic"
              className="sm:col-span-5 min-h-[42px] rounded-xl border border-black/8 dark:border-white/10 bg-[#F5F5F7] dark:bg-[#1E2028] px-3.5 text-sm text-[#1D1D1F] dark:text-[#F5F5F7] placeholder:text-[#8E8E93]"
            />
            <button
              type="button"
              onClick={handleLogTimerSession}
              className="sm:col-span-3 min-h-[42px] px-3.5 rounded-xl bg-[#1D1D1F] dark:bg-white text-white dark:text-[#1D1D1F] text-xs font-medium hover:opacity-90 transition-opacity whitespace-nowrap"
            >
              Log Session
            </button>
          </div>
        </section>

        {/* Daily & Weekly Study Summary */}
        <section className="lg:col-span-5 rounded-2xl bg-white dark:bg-[#16181D] border border-black/6 dark:border-white/8 p-6 flex flex-col justify-between space-y-5">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
              Study Summary
            </h2>
            <p className="text-xs text-[#6E6E73] dark:text-[#98989D]">
              Recorded from completed study sessions
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 py-2 border-y border-black/6 dark:border-white/8">
            <div>
              <p className="text-xs text-[#6E6E73] dark:text-[#98989D]">Today</p>
              <p className="mt-1 font-display text-2xl font-semibold tabular-nums text-[#1D1D1F] dark:text-[#F5F5F7]">
                {formatMinutesToHours(summaries.todayCompletedMins)}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#6E6E73] dark:text-[#98989D]">This Week</p>
              <p className="mt-1 font-display text-2xl font-semibold tabular-nums text-[#1D1D1F] dark:text-[#F5F5F7]">
                {formatMinutesToHours(summaries.weekCompletedMins)}
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#6E6E73] dark:text-[#98989D]">
                Subjects ({data.subjects.length})
              </span>
              <button
                type="button"
                onClick={openCreateSubject}
                className="text-xs font-medium text-[#0071E3] dark:text-[#2997FF] hover:underline inline-flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add subject</span>
              </button>
            </div>

            {data.subjects.length === 0 ? (
              <p className="text-xs text-[#6E6E73] dark:text-[#98989D]">
                Add your courses to track weekly study hours per subject.
              </p>
            ) : (
              <ul className="space-y-2.5 max-h-40 overflow-y-auto pr-1">
                {data.subjects.map((subject) => {
                  const mins = summaries.subjectWeekMins.get(subject.id) || 0;
                  const targetMins = subject.weeklyTargetHours * 60;
                  const pct = Math.min(100, Math.round((mins / targetMins) * 100));
                  return (
                    <li key={subject.id} className="space-y-1">
                      <div className="flex items-center justify-between text-xs gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className="w-2.5 h-2.5 rounded-full shrink-0"
                            style={{ backgroundColor: subject.color }}
                          />
                          <span className="font-medium text-[#1D1D1F] dark:text-[#F5F5F7] truncate">
                            {subject.name}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="tabular-nums text-[#6E6E73] dark:text-[#98989D]">
                            {formatMinutesToHours(mins)} / {subject.weeklyTargetHours}h
                          </span>
                          <button
                            type="button"
                            onClick={() => openEditSubject(subject)}
                            aria-label={`Edit ${subject.name}`}
                            className="p-1 text-[#6E6E73] hover:text-[#1D1D1F] dark:hover:text-white"
                          >
                            <Pencil className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setDeleteTarget({ type: 'subject', item: subject })
                            }
                            aria-label={`Delete ${subject.name}`}
                            className="p-1 text-[#6E6E73] hover:text-red-600"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                      <div className="h-1.5 rounded-full bg-[#F5F5F7] dark:bg-[#1E2028] overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-300"
                          style={{
                            width: `${pct}%`,
                            backgroundColor: subject.color,
                          }}
                        />
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </section>
      </div>

      {/* Scheduled & Completed Study Sessions */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
              Study Sessions
            </h2>
            <p className="text-xs text-[#6E6E73] dark:text-[#98989D]">
              Plan upcoming study blocks and mark sessions completed when done
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={openCreateSubject}
              className="min-h-[44px] px-4 py-2.5 rounded-xl border border-black/10 dark:border-white/12 bg-white dark:bg-[#16181D] text-sm font-medium text-[#1D1D1F] dark:text-[#F5F5F7] hover:bg-neutral-50 dark:hover:bg-[#1E2028] transition-colors whitespace-nowrap"
            >
              Add Subject
            </button>
            <button
              type="button"
              onClick={openCreateSession}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#0071E3] hover:bg-[#0062C4] text-white text-sm font-medium inline-flex items-center gap-2 transition-colors whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>Schedule Session</span>
            </button>
          </div>
        </div>

        {sortedSessions.length === 0 ? (
          <EmptyState
            icon={BookOpen}
            title="No study sessions yet"
            description="Create a study subject and schedule focused sessions with start times and durations."
            actionLabel={
              data.subjects.length === 0 ? 'Add First Subject' : 'Schedule First Session'
            }
            onAction={
              data.subjects.length === 0 ? openCreateSubject : openCreateSession
            }
          />
        ) : (
          <div className="rounded-2xl bg-white dark:bg-[#16181D] border border-black/6 dark:border-white/8 overflow-hidden">
            <ul className="divide-y divide-black/6 dark:divide-white/8">
              {sortedSessions.map((session) => {
                const subj = subjectLookup.get(session.subjectId);
                return (
                  <li
                    key={session.id}
                    className="px-5 py-4 flex items-center justify-between gap-4"
                  >
                    <div className="flex items-start gap-3.5 min-w-0 flex-1">
                      <button
                        type="button"
                        onClick={() => toggleStudySession(session.id)}
                        aria-label={`Toggle ${session.title} completion`}
                        className={`mt-0.5 w-5 h-5 rounded-full border flex items-center justify-center shrink-0 transition-colors ${
                          session.completed
                            ? 'bg-emerald-600 border-emerald-600 text-white'
                            : 'border-black/25 dark:border-white/25 hover:border-[#0071E3]'
                        }`}
                      >
                        {session.completed && <Check className="w-3 h-3 stroke-[2.5]" />}
                      </button>

                      <div className="min-w-0 flex-1">
                        <p
                          className={`text-sm font-medium ${
                            session.completed
                              ? 'line-through text-[#8E8E93]'
                              : 'text-[#1D1D1F] dark:text-[#F5F5F7]'
                          }`}
                        >
                          {session.title}
                        </p>
                        <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[#6E6E73] dark:text-[#98989D]">
                          <span className="inline-flex items-center gap-1.5 font-medium text-[#1D1D1F] dark:text-[#E5E5EA]">
                            <span
                              className="w-2 h-2 rounded-full"
                              style={{ backgroundColor: subj?.color || '#0071E3' }}
                            />
                            {subj?.name || 'Subject'}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">
                            {formatShortDate(session.date)} at {session.startTime}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums font-mono">
                            {session.durationMinutes} min
                          </span>
                          {session.completed && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                                Recorded
                              </span>
                            </>
                          )}
                        </div>
                        {session.notes && (
                          <p className="mt-1 text-xs text-[#6E6E73] dark:text-[#98989D]">
                            {session.notes}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => openEditSession(session)}
                        aria-label={`Edit ${session.title}`}
                        className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-[#6E6E73] hover:text-[#1D1D1F] dark:hover:text-white"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setDeleteTarget({ type: 'session', item: session })
                        }
                        aria-label={`Delete ${session.title}`}
                        className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-[#6E6E73] hover:text-red-600"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </section>

      {/* Subject Modal */}
      {subjectModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 backdrop-blur-sm sm:p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setSubjectModalOpen(false)}
        >
          <div
            className="w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl bg-white dark:bg-[#16181D] border border-black/8 dark:border-white/10 p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 border-b border-black/6 dark:border-white/8">
              <h3 className="text-lg font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                {editingSubject ? 'Edit Subject' : 'Add Study Subject'}
              </h3>
              <button
                type="button"
                onClick={() => setSubjectModalOpen(false)}
                className="min-h-[40px] min-w-[40px] flex items-center justify-center text-[#6E6E73]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveSubject} className="mt-5 space-y-4">
              {subjError && (
                <div className="rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/50 px-3.5 py-2.5 text-sm text-red-700 dark:text-red-300">
                  {subjError}
                </div>
              )}
              <div>
                <label className="block text-xs font-medium text-[#6E6E73] dark:text-[#98989D] mb-1.5">
                  Subject Name *
                </label>
                <input
                  type="text"
                  value={subjName}
                  onChange={(e) => setSubjName(e.target.value)}
                  placeholder="e.g., Organic Chemistry"
                  autoFocus
                  className="w-full min-h-[44px] rounded-xl border border-black/10 dark:border-white/12 bg-[#F5F5F7] dark:bg-[#1E2028] px-3.5 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#6E6E73] dark:text-[#98989D] mb-1.5">
                    Course Code
                  </label>
                  <input
                    type="text"
                    value={subjCode}
                    onChange={(e) => setSubjCode(e.target.value)}
                    placeholder="e.g., CHEM 210"
                    className="w-full min-h-[44px] rounded-xl border border-black/10 dark:border-white/12 bg-[#F5F5F7] dark:bg-[#1E2028] px-3.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#6E6E73] dark:text-[#98989D] mb-1.5">
                    Weekly Goal (hrs) *
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={80}
                    value={subjTarget}
                    onChange={(e) => setSubjTarget(e.target.value)}
                    className="w-full min-h-[44px] rounded-xl border border-black/10 dark:border-white/12 bg-[#F5F5F7] dark:bg-[#1E2028] px-3.5 text-sm tabular-nums"
                  />
                </div>
              </div>
              <div>
                <span className="block text-xs font-medium text-[#6E6E73] dark:text-[#98989D] mb-2">
                  Accent Color
                </span>
                <div className="flex items-center gap-2.5">
                  {SUBJECT_COLORS.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setSubjColor(c)}
                      aria-label={`Choose color ${c}`}
                      className={`w-8 h-8 rounded-full transition-transform ${
                        subjColor === c ? 'ring-2 ring-offset-2 ring-[#0071E3] scale-105' : ''
                      }`}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
              </div>
              <div className="pt-3 flex justify-end gap-3 border-t border-black/6 dark:border-white/8">
                <button
                  type="button"
                  onClick={() => setSubjectModalOpen(false)}
                  className="min-h-[44px] px-4 py-2 rounded-xl border border-black/10 dark:border-white/12 text-sm font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="min-h-[44px] px-5 py-2 rounded-xl bg-[#0071E3] text-white text-sm font-medium hover:bg-[#0062C4]"
                >
                  {editingSubject ? 'Save' : 'Add Subject'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Study Session Modal */}
      {sessionModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 backdrop-blur-sm sm:p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setSessionModalOpen(false)}
        >
          <div
            className="w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl bg-white dark:bg-[#16181D] border border-black/8 dark:border-white/10 p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 border-b border-black/6 dark:border-white/8">
              <h3 className="text-lg font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                {editingSession ? 'Edit Study Session' : 'Schedule Study Session'}
              </h3>
              <button
                type="button"
                onClick={() => setSessionModalOpen(false)}
                className="min-h-[40px] min-w-[40px] flex items-center justify-center text-[#6E6E73]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveSession} className="mt-5 space-y-4">
              {sessError && (
                <div className="rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/50 px-3.5 py-2.5 text-sm text-red-700 dark:text-red-300">
                  {sessError}
                </div>
              )}
              <div>
                <label className="block text-xs font-medium text-[#6E6E73] dark:text-[#98989D] mb-1.5">
                  Subject *
                </label>
                <select
                  value={sessSubjectId}
                  onChange={(e) => setSessSubjectId(e.target.value)}
                  className="w-full min-h-[44px] rounded-xl border border-black/10 dark:border-white/12 bg-[#F5F5F7] dark:bg-[#1E2028] px-3.5 text-sm"
                >
                  {data.subjects.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#6E6E73] dark:text-[#98989D] mb-1.5">
                  Session Topic *
                </label>
                <input
                  type="text"
                  value={sessTitle}
                  onChange={(e) => setSessTitle(e.target.value)}
                  placeholder="e.g., Chapter 4 Practice Problems"
                  className="w-full min-h-[44px] rounded-xl border border-black/10 dark:border-white/12 bg-[#F5F5F7] dark:bg-[#1E2028] px-3.5 text-sm"
                />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-3 sm:col-span-1">
                  <label className="block text-xs font-medium text-[#6E6E73] dark:text-[#98989D] mb-1.5">
                    Date *
                  </label>
                  <input
                    type="date"
                    value={sessDate}
                    onChange={(e) => setSessDate(e.target.value)}
                    className="w-full min-h-[44px] rounded-xl border border-black/10 dark:border-white/12 bg-[#F5F5F7] dark:bg-[#1E2028] px-3 text-sm"
                  />
                </div>
                <div className="col-span-1">
                  <label className="block text-xs font-medium text-[#6E6E73] dark:text-[#98989D] mb-1.5">
                    Start Time
                  </label>
                  <input
                    type="time"
                    value={sessStart}
                    onChange={(e) => setSessStart(e.target.value)}
                    className="w-full min-h-[44px] rounded-xl border border-black/10 dark:border-white/12 bg-[#F5F5F7] dark:bg-[#1E2028] px-3 text-sm"
                  />
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <label className="block text-xs font-medium text-[#6E6E73] dark:text-[#98989D] mb-1.5">
                    Minutes *
                  </label>
                  <input
                    type="number"
                    min={5}
                    max={480}
                    value={sessDuration}
                    onChange={(e) => setSessDuration(e.target.value)}
                    className="w-full min-h-[44px] rounded-xl border border-black/10 dark:border-white/12 bg-[#F5F5F7] dark:bg-[#1E2028] px-3 text-sm tabular-nums"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#6E6E73] dark:text-[#98989D] mb-1.5">
                  Notes
                </label>
                <input
                  type="text"
                  value={sessNotes}
                  onChange={(e) => setSessNotes(e.target.value)}
                  placeholder="Optional goals or page numbers"
                  className="w-full min-h-[44px] rounded-xl border border-black/10 dark:border-white/12 bg-[#F5F5F7] dark:bg-[#1E2028] px-3.5 text-sm"
                />
              </div>
              <div className="pt-3 flex justify-end gap-3 border-t border-black/6 dark:border-white/8">
                <button
                  type="button"
                  onClick={() => setSessionModalOpen(false)}
                  className="min-h-[44px] px-4 py-2 rounded-xl border border-black/10 dark:border-white/12 text-sm font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="min-h-[44px] px-5 py-2 rounded-xl bg-[#0071E3] text-white text-sm font-medium hover:bg-[#0062C4]"
                >
                  {editingSession ? 'Save Changes' : 'Save Session'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={!!deleteTarget}
        title={deleteTarget?.type === 'subject' ? 'Delete Subject' : 'Delete Study Session'}
        message={
          deleteTarget?.type === 'subject'
            ? `Delete "${deleteTarget.item.name}" and all study sessions linked to it?`
            : deleteTarget
            ? `Delete study session "${deleteTarget.item.title}"?`
            : ''
        }
        confirmLabel="Delete"
        destructive
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (!deleteTarget) return;
          if (deleteTarget.type === 'subject') {
            deleteSubject(deleteTarget.item.id);
          } else {
            deleteStudySession(deleteTarget.item.id);
          }
          setDeleteTarget(null);
        }}
      />
    </div>
  );
};

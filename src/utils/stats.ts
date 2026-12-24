import type { Settings, Stats } from "../types/meditation";

export function localDateKey(d = new Date()) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function yesterdayKey() {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return localDateKey(d);
}

export function formatMMSS(totalSeconds: number) {
  const s = Math.max(0, Math.floor(totalSeconds));
  const mm = Math.floor(s / 60).toString().padStart(2, "0");
  const ss = (s % 60).toString().padStart(2, "0");
  return `${mm}:${ss}`;
}

export const EMPTY_STATS: Stats = {
  date: localDateKey(),
  sessionsToday: 0,
  minutesToday: 0,
  breathCyclesToday: 0,
  totalSessions: 0,
  streak: 0,
  lastSessionDate: null,
  completedLessons: [],
  challengesDone: [],
};

export const DEFAULT_SETTINGS: Settings = {
  vibrationEnabled: true,
  themeMode: "system",
  activeSessionId: "10",
  profile: null,
};

/** Resets daily counters when the day changed, and drops a broken streak. */
export function rolloverStats(s: Stats): Stats {
  const today = localDateKey();
  let next = s;
  if (s.date !== today) {
    next = { ...next, date: today, sessionsToday: 0, minutesToday: 0, breathCyclesToday: 0, challengesDone: [] };
  }
  if (next.streak !== 0 && next.lastSessionDate && next.lastSessionDate !== today && next.lastSessionDate !== yesterdayKey()) {
    next = { ...next, streak: 0 };
  }
  return next;
}

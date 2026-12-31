import { MAX_HISTORY_DAYS } from "../constants/data";
import type { DayHistoryMap, HistoryEntry, Settings, Stats } from "../types/meditation";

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

/** Milliseconds until just after the next local midnight (for zero-polling rollover). */
export function getMsUntilNextMidnight(now = new Date()) {
  const next = new Date(now);
  next.setHours(24, 0, 1, 0);
  return Math.max(1000, next.getTime() - now.getTime());
}

export function formatMMSS(totalSeconds: number) {
  const s = Math.max(0, Math.floor(totalSeconds));
  const mm = Math.floor(s / 60).toString().padStart(2, "0");
  const ss = (s % 60).toString().padStart(2, "0");
  return `${mm}:${ss}`;
}

export function pruneHistory(history: DayHistoryMap, maxDays = MAX_HISTORY_DAYS): DayHistoryMap {
  const keys = Object.keys(history);
  if (keys.length <= maxDays) return history;

  // ISO YYYY-MM-DD sorts lexicographically in chronological order.
  keys.sort();
  const pruned: DayHistoryMap = {};
  const start = keys.length - maxDays;
  for (let i = start; i < keys.length; i++) {
    const k = keys[i];
    pruned[k] = history[k];
  }
  return pruned;
}

export function addToHistory(
  history: DayHistoryMap,
  dateKey: string,
  delta: Partial<HistoryEntry>
): DayHistoryMap {
  const current = history[dateKey] ?? { minutes: 0, sessions: 0, breathCycles: 0 };
  const next: DayHistoryMap = {
    ...history,
    [dateKey]: {
      minutes: current.minutes + (delta.minutes ?? 0),
      sessions: current.sessions + (delta.sessions ?? 0),
      breathCycles: current.breathCycles + (delta.breathCycles ?? 0),
    },
  };
  return pruneHistory(next);
}

const WEEKDAYS = ["S", "M", "T", "W", "T", "F", "S"] as const;

export type DaySummary = {
  key: string;
  label: string;
  dayNumber: number;
  minutes: number;
  sessions: number;
  breathCycles: number;
  isToday: boolean;
  isFuture: boolean;
};

const FULL_MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
] as const;

const SHORT_WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;
const SHORT_MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
] as const;

export function formatMonthTitle(year: number, month: number) {
  return `${FULL_MONTHS[month]} ${year}`;
}

export function formatFriendlyDate(dateKey: string) {
  const [y, m, d] = dateKey.split("-").map(Number);
  if (!y || !m || !d) return dateKey;
  const date = new Date(y, m - 1, d);
  return `${SHORT_WEEKDAYS[date.getDay()]}, ${SHORT_MONTHS[date.getMonth()]} ${d}`;
}

/**
 * Returns the exact set of YYYY-MM-DD keys belonging to the current active streak
 * in O(streak) time, so calendar cells can check membership in O(1).
 */
export function getActiveStreakKeys(
  streak: number,
  lastSessionDate: string | null
): Set<string> {
  const keys = new Set<string>();
  if (streak <= 0 || !lastSessionDate) return keys;

  const [y, m, d] = lastSessionDate.split("-").map(Number);
  if (!y || !m || !d) return keys;

  const cursor = new Date(y, m - 1, d);
  for (let i = 0; i < streak; i++) {
    keys.add(localDateKey(cursor));
    cursor.setDate(cursor.getDate() - 1);
  }
  return keys;
}

/** Returns a single day's summary from history in O(1). */
export function getDaySummary(history: DayHistoryMap, date: Date): DaySummary {
  const todayKey = localDateKey();
  const key = localDateKey(date);
  const entry = history[key];
  return {
    key,
    label: WEEKDAYS[date.getDay()],
    dayNumber: date.getDate(),
    minutes: entry?.minutes ?? 0,
    sessions: entry?.sessions ?? 0,
    breathCycles: entry?.breathCycles ?? 0,
    isToday: key === todayKey,
    isFuture: key > todayKey,
  };
}

/** Returns the last `count` local days in chronological order in O(count) time. */
export function getRecentDays(history: DayHistoryMap, count = 7): DaySummary[] {
  const today = new Date();
  const result: DaySummary[] = [];
  for (let offset = count - 1; offset >= 0; offset--) {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - offset);
    result.push(getDaySummary(history, d));
  }
  return result;
}

/**
 * Returns a month calendar matrix (leading `null` cells + DaySummary cells)
 * aligned to Sunday–Saturday in O(daysInMonth) time.
 */
export function getMonthGrid(
  history: DayHistoryMap,
  year: number,
  month: number
): (DaySummary | null)[] {
  const firstDay = new Date(year, month, 1);
  const startWeekday = firstDay.getDay(); // 0 = Sun
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells: (DaySummary | null)[] = [];
  for (let i = 0; i < startWeekday; i++) {
    cells.push(null);
  }
  for (let day = 1; day <= daysInMonth; day++) {
    cells.push(getDaySummary(history, new Date(year, month, day)));
  }
  return cells;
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
  history: {},
};

export const DEFAULT_SETTINGS: Settings = {
  vibrationEnabled: true,
  themeMode: "system",
  activeSessionId: "10",
  breathPatternId: "simple",
  hasEntered: false,
  profile: null,
  assessment: null,
};

/**
 * Resets daily counters when the local date changed and drops a broken streak.
 * Returns the exact same object reference when nothing changed so React skips re-renders.
 */
export function rolloverStats(s: Stats): Stats {
  const today = localDateKey();
  let next = s;
  if (s.date !== today) {
    next = {
      ...next,
      date: today,
      sessionsToday: 0,
      minutesToday: 0,
      breathCyclesToday: 0,
      challengesDone: [],
    };
  }
  if (
    next.streak !== 0 &&
    next.lastSessionDate &&
    next.lastSessionDate !== today &&
    next.lastSessionDate !== yesterdayKey()
  ) {
    next = { ...next, streak: 0 };
  }
  return next;
}

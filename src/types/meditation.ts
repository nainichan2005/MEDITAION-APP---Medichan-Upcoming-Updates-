import type { AssessmentAnswers } from "../constants/assessment";
import type { ThemeMode } from "../constants/colors";
import type { Profile } from "../utils/challenges";

export type DailySession = { id: string; minutes: number };
export type TimerStatus = "idle" | "running" | "paused" | "done";

export type BreathPatternId = "calm" | "box" | "478" | "simple";

export type BreathPhaseSpec = {
  key: "in" | "holdIn" | "out" | "holdOut";
  label: string;
  durationMs: number;
  targetScale: number;
};

export type BreathPattern = {
  id: BreathPatternId;
  name: string;
  subtitle: string;
  phases: readonly BreathPhaseSpec[];
  targetCycles: number;
};

export type HistoryEntry = {
  minutes: number;
  sessions: number;
  breathCycles: number;
};

/** Bounded map keyed by local YYYY-MM-DD for O(1) read/write and capped storage. */
export type DayHistoryMap = Record<string, HistoryEntry>;

export type Stats = {
  date: string; // local YYYY-MM-DD the daily counters belong to
  sessionsToday: number;
  minutesToday: number;
  breathCyclesToday: number;
  totalSessions: number;
  streak: number;
  lastSessionDate: string | null;
  completedLessons: string[];
  challengesDone: string[]; // stable challenge IDs ticked today
  history: DayHistoryMap;
};

export type Settings = {
  vibrationEnabled: boolean;
  themeMode: ThemeMode;
  activeSessionId: string;
  breathPatternId: BreathPatternId;
  hasEntered: boolean; // persists guest/login entry across app launches
  profile: Profile | null; // null until onboarding answers are saved
  assessment: AssessmentAnswers | null; // 25-question reflection answers
};

export type Lesson = { id: string; title: string; minutes: number };
export type Course = { id: string; title: string; lessons: Lesson[] };
export type CourseWithMeta = Course & { totalMinutes: number };

import type { ThemeMode } from "../constants/colors";
import type { Profile } from "../utils/challenges";

export type DailySession = { id: string; minutes: number };
export type TimerStatus = "idle" | "running" | "paused" | "done";

export type Stats = {
  date: string; // local YYYY-MM-DD the daily counters belong to
  sessionsToday: number;
  minutesToday: number;
  breathCyclesToday: number;
  totalSessions: number;
  streak: number;
  lastSessionDate: string | null;
  completedLessons: string[];
  challengesDone: string[]; // manual challenges ticked today
};

export type Settings = {
  vibrationEnabled: boolean;
  themeMode: ThemeMode;
  activeSessionId: string;
  profile: Profile | null; // null until the questions are answered
};

export type Lesson = { id: string; title: string; minutes: number };
export type Course = { id: string; title: string; lessons: Lesson[] };

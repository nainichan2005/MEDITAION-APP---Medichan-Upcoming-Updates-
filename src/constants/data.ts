import type { BreathPattern, Course, CourseWithMeta, DailySession, Lesson } from "../types/meditation";

export const DAILY_SESSIONS: readonly DailySession[] = [
  { id: "2", minutes: 2 },
  { id: "5", minutes: 5 },
  { id: "10", minutes: 10 },
  { id: "15", minutes: 15 },
  { id: "20", minutes: 20 },
];

export const SESSION_BY_ID: ReadonlyMap<string, DailySession> = new Map(
  DAILY_SESSIONS.map((s) => [s.id, s])
);

export const COURSES: readonly Course[] = [
  {
    id: "basics",
    title: "Breath Basics",
    lessons: [
      { id: "basics-1", title: "Finding your breath", minutes: 3 },
      { id: "basics-2", title: "Counting breaths", minutes: 3 },
      { id: "basics-3", title: "Deep belly breathing", minutes: 3 },
    ],
  },
  {
    id: "focus",
    title: "Focus & Calm",
    lessons: [
      { id: "focus-1", title: "Anchoring attention", minutes: 4 },
      { id: "focus-2", title: "Noticing distractions", minutes: 4 },
      { id: "focus-3", title: "Returning gently", minutes: 4 },
      { id: "focus-4", title: "Body scan", minutes: 3 },
      { id: "focus-5", title: "Sound awareness", minutes: 3 },
    ],
  },
  {
    id: "letgo",
    title: "Letting Go",
    lessons: [
      { id: "letgo-1", title: "Observing thoughts", minutes: 4 },
      { id: "letgo-2", title: "Releasing tension", minutes: 4 },
      { id: "letgo-3", title: "Softening", minutes: 3 },
      { id: "letgo-4", title: "Rest", minutes: 3 },
    ],
  },
];

// Precomputed once at module load so course cards avoid repeated reduce/flatMap per render.
export const COURSES_WITH_META: readonly CourseWithMeta[] = COURSES.map((course) => ({
  ...course,
  totalMinutes: course.lessons.reduce((sum, l) => sum + l.minutes, 0),
}));

export const ALL_LESSONS: readonly Lesson[] = COURSES.flatMap((c) => c.lessons);
export const TOTAL_LESSONS = ALL_LESSONS.length;

export const BREATH_PATTERNS: readonly BreathPattern[] = [
  {
    id: "simple",
    name: "Equal",
    subtitle: "4s in · 4s out",
    targetCycles: 5,
    phases: [
      { key: "in", label: "Breathe in…", durationMs: 4000, targetScale: 1.55 },
      { key: "out", label: "Breathe out…", durationMs: 4000, targetScale: 1 },
    ],
  },
  {
    id: "calm",
    name: "Calm",
    subtitle: "4s in · 6s out",
    targetCycles: 5,
    phases: [
      { key: "in", label: "Breathe in…", durationMs: 4000, targetScale: 1.55 },
      { key: "out", label: "Slow exhale…", durationMs: 6000, targetScale: 1 },
    ],
  },
  {
    id: "box",
    name: "Box",
    subtitle: "4 · 4 · 4 · 4",
    targetCycles: 4,
    phases: [
      { key: "in", label: "Breathe in…", durationMs: 4000, targetScale: 1.55 },
      { key: "holdIn", label: "Hold gently…", durationMs: 4000, targetScale: 1.55 },
      { key: "out", label: "Breathe out…", durationMs: 4000, targetScale: 1 },
      { key: "holdOut", label: "Hold empty…", durationMs: 4000, targetScale: 1 },
    ],
  },
  {
    id: "478",
    name: "4-7-8",
    subtitle: "4s in · 7s hold · 8s out",
    targetCycles: 4,
    phases: [
      { key: "in", label: "Breathe in…", durationMs: 4000, targetScale: 1.55 },
      { key: "holdIn", label: "Hold gently…", durationMs: 7000, targetScale: 1.55 },
      { key: "out", label: "Slow exhale…", durationMs: 8000, targetScale: 1 },
    ],
  },
];

export const BREATH_PATTERN_BY_ID: ReadonlyMap<BreathPattern["id"], BreathPattern> = new Map(
  BREATH_PATTERNS.map((p) => [p.id, p])
);

export const BREATH_TARGET_CYCLES = 5;
export const MEDITATE_GOAL_MINUTES = 10;
export const MAX_HISTORY_DAYS = 90;

export const STORAGE_KEYS = {
  legacy: "medichan:v1",
  stats: "medichan:stats:v2",
  settings: "medichan:settings:v2",
} as const;

import type { Course, DailySession } from "../types/meditation";

export const DAILY_SESSIONS: DailySession[] = [
  { id: "2", minutes: 2 },
  { id: "5", minutes: 5 },
  { id: "10", minutes: 10 },
  { id: "15", minutes: 15 },
  { id: "20", minutes: 20 },
];

export const COURSES: Course[] = [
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

export const BREATH_TARGET_CYCLES = 5;
export const BREATH_PHASE_MS = 4000;
export const MEDITATE_GOAL_MINUTES = 10;
export const STORAGE_KEY = "medichan:v1";

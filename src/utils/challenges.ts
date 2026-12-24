import type { Stats } from "../types/meditation";

export const STATES = ["Monkey mind", "Restlessness", "Mindfulness"] as const;
export const GOALS = [
  "Achieve mindfulness", "Stress control", "Self-awareness", "Better focus",
  "Emotional balance", "Anxiety relief", "Better sleep", "Spiritual growth",
] as const;
export const TIMES = ["2–5 minutes", "10–15 minutes", "20+ minutes"] as const;

export type Profile = {
  state: (typeof STATES)[number];
  goal: (typeof GOALS)[number];
  time: (typeof TIMES)[number];
  count: number; // 1 to 10
};

export type Challenge = {
  id: string;
  title: string;
  progress: number; // 0 to 1
  kind: "breath" | "timer" | "manual";
};

const STATE_INFO: Record<Profile["state"], { note: string; task: string }> = {
  "Monkey mind": {
    note: "Your attention is jumping between thoughts, so start by giving it one simple thing to hold.",
    task: "Write down the thoughts that keep returning",
  },
  Restlessness: {
    note: "You have energy that wants to move, so begin with the body and the breath before sitting still.",
    task: "Stretch or walk slowly for 3 minutes",
  },
  Mindfulness: {
    note: "You already notice the present moment, so the aim is to deepen it and carry it into daily life.",
    task: "Do one daily activity with full attention",
  },
};

const GOAL_TASKS: Record<Profile["goal"], [string, string, string]> = {
  "Achieve mindfulness": ["Notice 5 things you can see", "Eat one meal without a screen", "Pause for one breath before using your phone"],
  "Stress control": ["Relax your shoulders and jaw 3 times", "Name one stress you can act on", "Take a 5-minute break outdoors or by a window"],
  "Self-awareness": ["Check in and name your mood 3 times", "Write one thing that triggered you", "Note one thing you did well"],
  "Better focus": ["Work on one task for 15 minutes", "Silence notifications for 30 minutes", "Write your top task before starting"],
  "Emotional balance": ["Name a feeling without judging it", "Pause before replying when upset", "Write 3 things you are grateful for"],
  "Anxiety relief": ["Name 5 things you see and 4 you can touch", "Write one worry and a small next step", "Talk to someone you trust"],
  "Better sleep": ["Put screens away 30 minutes before bed", "Go to bed at your planned time", "Relax each muscle group while lying down"],
  "Spiritual growth": ["Sit quietly and reflect on your purpose", "Do one kind act without being asked", "Read a few lines that inspire you"],
};

const COMMON_TASKS = ["Drink a glass of water slowly", "Listen to the sounds around you for 1 minute", "Smile at or thank someone", "Spend 5 minutes without your phone"];

const MINUTES: Record<Profile["time"], number> = { "2–5 minutes": 5, "10–15 minutes": 10, "20+ minutes": 20 };
export const BREATH_CYCLES = 5;

export function analyse(p: Profile) {
  return `${STATE_INFO[p.state].note} Your goal is ${p.goal.toLowerCase()}, with ${p.time} a day. You chose ${p.count} daily ${p.count === 1 ? "challenge" : "challenges"}.`;
}

/** Most personal challenges come first, so a small count still fits the answers. */
export function buildChallenges(p: Profile, stats: Stats): Challenge[] {
  const minutes = MINUTES[p.time];
  const manual = (title: string): Challenge => ({
    id: title,
    title,
    kind: "manual",
    progress: stats.challengesDone.includes(title) ? 1 : 0,
  });
  const [first, ...rest] = GOAL_TASKS[p.goal];
  return [
    manual(first),
    { id: "minutes", title: `Meditate for ${minutes} minutes`, kind: "timer" as const, progress: stats.minutesToday / minutes },
    { id: "breath", title: `Breathe ${BREATH_CYCLES} cycles`, kind: "breath" as const, progress: stats.breathCyclesToday / BREATH_CYCLES },
    manual(STATE_INFO[p.state].task),
    ...rest.map(manual),
    { id: "session", title: "Finish a session", kind: "timer" as const, progress: stats.sessionsToday },
    ...COMMON_TASKS.map(manual),
  ].slice(0, p.count);
}

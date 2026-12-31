import type { Stats } from "../types/meditation";

export const STATES = ["Monkey mind", "Restlessness", "Mindfulness"] as const;
export const GOALS = [
  "Achieve mindfulness",
  "Stress control",
  "Self-awareness",
  "Better focus",
  "Emotional balance",
  "Anxiety relief",
  "Better sleep",
  "Spiritual growth",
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
  progress: number; // 0 to 1 (clamped)
  kind: "breath" | "timer" | "manual";
};

type TaskDef = { id: string; title: string };

const STATE_INFO: Record<Profile["state"], { note: string; task: TaskDef }> = {
  "Monkey mind": {
    note: "Your attention is jumping between thoughts, so start by giving it one simple thing to hold.",
    task: { id: "state-monkey-mind", title: "Write down the thoughts that keep returning" },
  },
  Restlessness: {
    note: "You have energy that wants to move, so begin with the body and the breath before sitting still.",
    task: { id: "state-restlessness", title: "Stretch or walk slowly for 3 minutes" },
  },
  Mindfulness: {
    note: "You already notice the present moment, so the aim is to deepen it and carry it into daily life.",
    task: { id: "state-mindfulness", title: "Do one daily activity with full attention" },
  },
};

const GOAL_TASKS: Record<Profile["goal"], [TaskDef, TaskDef, TaskDef]> = {
  "Achieve mindfulness": [
    { id: "goal-mindfulness-1", title: "Notice 5 things you can see" },
    { id: "goal-mindfulness-2", title: "Eat one meal without a screen" },
    { id: "goal-mindfulness-3", title: "Pause for one breath before using your phone" },
  ],
  "Stress control": [
    { id: "goal-stress-1", title: "Relax your shoulders and jaw 3 times" },
    { id: "goal-stress-2", title: "Name one stress you can act on" },
    { id: "goal-stress-3", title: "Take a 5-minute break outdoors or by a window" },
  ],
  "Self-awareness": [
    { id: "goal-awareness-1", title: "Check in and name your mood 3 times" },
    { id: "goal-awareness-2", title: "Write one thing that triggered you" },
    { id: "goal-awareness-3", title: "Note one thing you did well" },
  ],
  "Better focus": [
    { id: "goal-focus-1", title: "Work on one task for 15 minutes" },
    { id: "goal-focus-2", title: "Silence notifications for 30 minutes" },
    { id: "goal-focus-3", title: "Write your top task before starting" },
  ],
  "Emotional balance": [
    { id: "goal-balance-1", title: "Name a feeling without judging it" },
    { id: "goal-balance-2", title: "Pause before replying when upset" },
    { id: "goal-balance-3", title: "Write 3 things you are grateful for" },
  ],
  "Anxiety relief": [
    { id: "goal-anxiety-1", title: "Name 5 things you see and 4 you can touch" },
    { id: "goal-anxiety-2", title: "Write one worry and a small next step" },
    { id: "goal-anxiety-3", title: "Talk to someone you trust" },
  ],
  "Better sleep": [
    { id: "goal-sleep-1", title: "Put screens away 30 minutes before bed" },
    { id: "goal-sleep-2", title: "Go to bed at your planned time" },
    { id: "goal-sleep-3", title: "Relax each muscle group while lying down" },
  ],
  "Spiritual growth": [
    { id: "goal-spiritual-1", title: "Sit quietly and reflect on your purpose" },
    { id: "goal-spiritual-2", title: "Do one kind act without being asked" },
    { id: "goal-spiritual-3", title: "Read a few lines that inspire you" },
  ],
};

const COMMON_TASKS: readonly TaskDef[] = [
  { id: "common-water", title: "Drink a glass of water slowly" },
  { id: "common-listen", title: "Listen to the sounds around you for 1 minute" },
  { id: "common-kindness", title: "Smile at or thank someone" },
  { id: "common-unplug", title: "Spend 5 minutes without your phone" },
];

// Maps legacy title-based challenge IDs (from medichan:v1) to stable slug IDs in O(1).
const LEGACY_CHALLENGE_ID_MAP: ReadonlyMap<string, string> = (() => {
  const map = new Map<string, string>();
  for (const info of Object.values(STATE_INFO)) map.set(info.task.title, info.task.id);
  for (const list of Object.values(GOAL_TASKS)) {
    for (const task of list) map.set(task.title, task.id);
  }
  for (const task of COMMON_TASKS) map.set(task.title, task.id);
  return map;
})();

export function migrateChallengeIds(ids: readonly string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const rawId of ids) {
    const id = LEGACY_CHALLENGE_ID_MAP.get(rawId) ?? rawId;
    if (!seen.has(id)) {
      seen.add(id);
      out.push(id);
    }
  }
  return out;
}

const MINUTES: Record<Profile["time"], number> = {
  "2–5 minutes": 5,
  "10–15 minutes": 10,
  "20+ minutes": 20,
};

export const BREATH_CYCLES = 5;

export const DEFAULT_PROFILE: Profile = {
  state: "Mindfulness",
  goal: "Achieve mindfulness",
  time: "10–15 minutes",
  count: 5,
};

export function analyse(p: Profile) {
  return `${STATE_INFO[p.state].note} Your goal is ${p.goal.toLowerCase()}, with ${p.time} a day. You chose ${p.count} daily ${p.count === 1 ? "challenge" : "challenges"}.`;
}

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

/**
 * Most personal challenges come first so a small count still fits the answers.
 * Accepts an optional prebuilt Set for O(1) completion checks.
 */
export function buildChallenges(
  p: Profile,
  stats: Stats,
  doneSet: ReadonlySet<string> = new Set(stats.challengesDone)
): Challenge[] {
  const minutes = MINUTES[p.time];
  const manual = (task: TaskDef): Challenge => ({
    id: task.id,
    title: task.title,
    kind: "manual",
    progress: doneSet.has(task.id) ? 1 : 0,
  });

  const [first, ...rest] = GOAL_TASKS[p.goal];
  return [
    manual(first),
    {
      id: "minutes",
      title: `Meditate for ${minutes} minutes`,
      kind: "timer" as const,
      progress: clamp01(stats.minutesToday / minutes),
    },
    {
      id: "breath",
      title: `Breathe ${BREATH_CYCLES} cycles`,
      kind: "breath" as const,
      progress: clamp01(stats.breathCyclesToday / BREATH_CYCLES),
    },
    manual(STATE_INFO[p.state].task),
    ...rest.map(manual),
    {
      id: "session",
      title: "Finish a session",
      kind: "timer" as const,
      progress: clamp01(stats.sessionsToday),
    },
    ...COMMON_TASKS.map(manual),
  ].slice(0, p.count);
}

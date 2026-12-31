export type AssessmentSectionId = "present" | "thoughts" | "problems";

export type QuestionKind = "single" | "multi" | "scale" | "text";

export type AssessmentQuestion = {
  id: keyof AssessmentAnswers;
  number: number;
  section: AssessmentSectionId;
  emoji: string;
  title: string;
  kind: QuestionKind;
  options?: readonly string[];
  exclusiveOption?: string;
  minLabel?: string;
  maxLabel?: string;
  placeholder?: string;
};

export const ASSESSMENT_SECTIONS: readonly {
  id: AssessmentSectionId;
  title: string;
  emoji: string;
  range: string;
}[] = [
  { id: "present", title: "Section 1: Your Present", emoji: "🧘", range: "Questions 1–13" },
  { id: "thoughts", title: "Section 2: Your Thoughts", emoji: "💭", range: "Questions 14–19" },
  { id: "problems", title: "Section 3: Your Problems", emoji: "🌧️", range: "Questions 20–25" },
];

export const OPTION_EMOJIS: Readonly<Record<string, string>> = {
  // Frequency & agreement
  "Almost always": "🔴",
  Often: "🟠",
  Sometimes: "🟡",
  Rarely: "🟢",
  "Almost never": "✨",
  "Strongly agree": "🔴",
  Agree: "🟠",
  Neutral: "🟡",
  Disagree: "🟢",
  "Strongly disagree": "✨",

  // Q1: What brings you here
  "Getting to know myself on a deeper level": "🪞",
  "Finding calm and easing anxiety": "🌿",
  "Sharpening my focus and getting more done": "🎯",
  "Moving forward and healing from the past": "🕊️",
  "Creating healthier, happier relationships": "💞",
  "Reigniting my drive and sense of purpose": "🔥",

  // Q3: Age group
  "18–24": "🌱",
  "25–34": "🚀",
  "35–44": "⚡",
  "45–54": "🌳",
  "55–64": "🧭",
  "65+": "🌅",

  // Q15: Last energized
  "Very recently": "⚡",
  "A few weeks ago": "🙂",
  "Within the past year": "🌤️",
  "1–2 years ago": "🌥️",
  "Over 3 years ago": "🌧️",
  "I don't think I ever have": "🌑",

  // Q17: Morning first
  "Reach for my phone": "📱",
  "Make a cup of coffee": "☕",
  "Freshen up and shower": "🚿",
  "Move my body or exercise": "🏃",
  "Plan out the day ahead": "📝",
  "Something else": "✨",

  // Q19: Journey goal
  "Feeling better overall, mentally and emotionally": "💛",
  "Building stronger connections with others": "🤝",
  "Gaining steadier control over my thoughts and emotions": "⚖️",
  "Boosting my daily energy and drive": "⚡",
  "Healing and letting go of old weight": "🍃",
  "Setting clear boundaries and building trust": "🛡️",
  "Feeling confident enough to reach personal goals": "🏆",

  // Q20: Everyday habits
  "Drinking alcohol": "🍷",
  "Running late": "⏰",
  "Second-guessing myself": "🤔",
  "Too much social media": "📲",
  "Unhealthy eating patterns": "🍔",
  "Cutting into my sleep": "🌙",
  Smoking: "🚬",
  "Nail biting": "😬",
  "Binge-watching": "📺",

  // Q21: Sleep challenges
  "Waking up still exhausted": "🥱",
  "Waking up in the middle of the night": "🌃",
  "Taking a long time to fall asleep": "🐑",
  "Keeping an irregular sleep schedule": "🔄",
  "Experiencing insomnia": "😵",
  "None — I generally sleep well": "😴",

  // Q22: Heavy pressures
  "Tension at home or in a relationship": "🏠",
  "Unwanted weight gain": "⚖️",
  "Money worries": "💸",
  "A health concern": "🩺",
  "Pressure or burnout from work": "💼",
  "Grief or a personal loss": "💔",

  // Q23: CBT familiarity
  "It's completely new to me": "🌱",
  "I've heard of it": "👀",
  "I've practiced it before": "📘",
  "I know it inside and out": "🎓",

  // Q24: Therapist referred
  Yes: "👍",
  No: "🙌",

  // Q25: Daily commitment
  "Light — 5 minutes a day": "🌱",
  "Steady — 10 minutes a day": "🌿",
  "Focused — 15 minutes a day": "🌳",
  "Deep — 20 minutes a day": "🏔️",
};

export const FREQ_OPTIONS = [
  "Almost always",
  "Often",
  "Sometimes",
  "Rarely",
  "Almost never",
] as const;

export const AGREE_OPTIONS = [
  "Strongly agree",
  "Agree",
  "Neutral",
  "Disagree",
  "Strongly disagree",
] as const;

export type AssessmentAnswers = {
  bringingYouHere?: string;
  name?: string;
  ageGroup?: string;
  drainedAfterRest?: string;
  dwellingOnPast?: string;
  attentionDrift?: number;
  moodShifts?: string;
  perfectionism?: string;
  feelingsIntoWords?: string;
  decisionHard?: string;
  fearOfSelf?: string;
  responsibilitiesOverwhelm?: string;
  stressIntensity?: number;
  setAsideNeeds?: string;
  lastEnergized?: string;
  forgivingToFriend?: string;
  morningFirst?: string;
  procrastination?: number;
  journeyGoal?: string;
  habitsToLeave?: string[];
  sleepChallenges?: string[];
  heavyPressures?: string[];
  cbtFamiliarity?: string;
  therapistReferred?: string;
  dailyCommitment?: string;
};

export const ASSESSMENT_QUESTIONS: readonly AssessmentQuestion[] = [
  // Section 1: Your Present (Questions 1–13)
  {
    id: "bringingYouHere",
    number: 1,
    section: "present",
    emoji: "🌿",
    title: "What brings you here today?",
    kind: "single",
    options: [
      "Getting to know myself on a deeper level",
      "Finding calm and easing anxiety",
      "Sharpening my focus and getting more done",
      "Moving forward and healing from the past",
      "Creating healthier, happier relationships",
      "Reigniting my drive and sense of purpose",
    ],
  },
  {
    id: "name",
    number: 2,
    section: "present",
    emoji: "👋",
    title: "What name would you like us to use?",
    kind: "text",
    placeholder: "Enter your first name or nickname",
  },
  {
    id: "ageGroup",
    number: 3,
    section: "present",
    emoji: "🎂",
    title: "Which age group do you fall into?",
    kind: "single",
    options: ["18–24", "25–34", "35–44", "45–54", "55–64", "65+"],
  },
  {
    id: "drainedAfterRest",
    number: 4,
    section: "present",
    emoji: "🔋",
    title: "How frequently do you still feel drained even after getting some rest?",
    kind: "single",
    options: FREQ_OPTIONS,
  },
  {
    id: "dwellingOnPast",
    number: 5,
    section: "present",
    emoji: "🕰️",
    title: "How often do you catch yourself dwelling on things that have already happened?",
    kind: "single",
    options: FREQ_OPTIONS,
  },
  {
    id: "attentionDrift",
    number: 6,
    section: "present",
    emoji: "🦋",
    title: "How quickly does your attention drift away from what you're doing?",
    kind: "scale",
    minLabel: "Very hard to distract",
    maxLabel: "Distracted almost instantly",
  },
  {
    id: "moodShifts",
    number: 7,
    section: "present",
    emoji: "🎭",
    title: "How frequently do you notice sudden shifts in your mood?",
    kind: "single",
    options: FREQ_OPTIONS,
  },
  {
    id: "perfectionism",
    number: 8,
    section: "present",
    emoji: "📐",
    title: 'How much do you agree with this statement: "Anything short of perfection counts as a failure"?',
    kind: "single",
    options: AGREE_OPTIONS,
  },
  {
    id: "feelingsIntoWords",
    number: 9,
    section: "present",
    emoji: "💬",
    title: "How often do you struggle to put your feelings into words or share them with others?",
    kind: "single",
    options: FREQ_OPTIONS,
  },
  {
    id: "decisionHard",
    number: 10,
    section: "present",
    emoji: "🧭",
    title: "How often do you find it hard to commit to a decision?",
    kind: "single",
    options: FREQ_OPTIONS,
  },
  {
    id: "fearOfSelf",
    number: 11,
    section: "present",
    emoji: "🪞",
    title: "How often does fear of yourself hold you back from chasing the goals that matter to you?",
    kind: "single",
    options: FREQ_OPTIONS,
  },
  {
    id: "responsibilitiesOverwhelm",
    number: 12,
    section: "present",
    emoji: "📚",
    title: "How often does your list of responsibilities feel like too much to handle?",
    kind: "single",
    options: FREQ_OPTIONS,
  },
  {
    id: "stressIntensity",
    number: 13,
    section: "present",
    emoji: "🌊",
    title: "On a typical day, how intense does your stress or anxiety feel?",
    kind: "scale",
    minLabel: "Calm and steady",
    maxLabel: "Constantly on edge",
  },

  // Section 2: Your Thoughts (Questions 14–19)
  {
    id: "setAsideNeeds",
    number: 14,
    section: "thoughts",
    emoji: "🫶",
    title: "How often do you set aside your own needs just to look after someone else's?",
    kind: "single",
    options: FREQ_OPTIONS,
  },
  {
    id: "lastEnergized",
    number: 15,
    section: "thoughts",
    emoji: "⚡",
    title: "Think back—when did you last feel genuinely energized and excited about what you were doing?",
    kind: "single",
    options: [
      "Very recently",
      "A few weeks ago",
      "Within the past year",
      "1–2 years ago",
      "Over 3 years ago",
      "I don't think I ever have",
    ],
  },
  {
    id: "forgivingToFriend",
    number: 16,
    section: "thoughts",
    emoji: "🤝",
    title: "If a close friend were in your exact shoes, would you be far more forgiving toward them than you are toward yourself?",
    kind: "single",
    options: FREQ_OPTIONS,
  },
  {
    id: "morningFirst",
    number: 17,
    section: "thoughts",
    emoji: "🌅",
    title: "What is the very first thing you tend to do after waking up?",
    kind: "single",
    options: [
      "Reach for my phone",
      "Make a cup of coffee",
      "Freshen up and shower",
      "Move my body or exercise",
      "Plan out the day ahead",
      "Something else",
    ],
  },
  {
    id: "procrastination",
    number: 18,
    section: "thoughts",
    emoji: "⏳",
    title: "How strongly do you tend to push tasks off until later?",
    kind: "scale",
    minLabel: "I tackle things right away",
    maxLabel: "I put almost everything off",
  },
  {
    id: "journeyGoal",
    number: 19,
    section: "thoughts",
    emoji: "🌟",
    title: "Looking ahead, what matters most to you from this journey?",
    kind: "single",
    options: [
      "Feeling better overall, mentally and emotionally",
      "Building stronger connections with others",
      "Gaining steadier control over my thoughts and emotions",
      "Boosting my daily energy and drive",
      "Healing and letting go of old weight",
      "Setting clear boundaries and building trust",
      "Feeling confident enough to reach personal goals",
      "Something else",
    ],
  },

  // Section 3: Your Problems (Questions 20–25)
  {
    id: "habitsToLeave",
    number: 20,
    section: "problems",
    emoji: "🔄",
    title: "Which everyday habits would you most like to leave behind?",
    kind: "multi",
    options: [
      "Drinking alcohol",
      "Running late",
      "Second-guessing myself",
      "Too much social media",
      "Unhealthy eating patterns",
      "Cutting into my sleep",
      "Smoking",
      "Nail biting",
      "Binge-watching",
      "Something else",
    ],
  },
  {
    id: "sleepChallenges",
    number: 21,
    section: "problems",
    emoji: "😴",
    title: "Which sleep challenges have been getting in your way?",
    kind: "multi",
    exclusiveOption: "None — I generally sleep well",
    options: [
      "Waking up still exhausted",
      "Waking up in the middle of the night",
      "Taking a long time to fall asleep",
      "Keeping an irregular sleep schedule",
      "Experiencing insomnia",
      "None — I generally sleep well",
    ],
  },
  {
    id: "heavyPressures",
    number: 22,
    section: "problems",
    emoji: "🌧️",
    title: "Have any of the following weighed heavily on you lately?",
    kind: "multi",
    options: [
      "Tension at home or in a relationship",
      "Unwanted weight gain",
      "Money worries",
      "A health concern",
      "Pressure or burnout from work",
      "Grief or a personal loss",
    ],
  },
  {
    id: "cbtFamiliarity",
    number: 23,
    section: "problems",
    emoji: "🧠",
    title: "How familiar are you with Cognitive Behavioral Therapy (CBT)?",
    kind: "single",
    options: [
      "It's completely new to me",
      "I've heard of it",
      "I've practiced it before",
      "I know it inside and out",
    ],
  },
  {
    id: "therapistReferred",
    number: 24,
    section: "problems",
    emoji: "🩺",
    title: "Were you referred here by a therapist or counselor?",
    kind: "single",
    options: ["Yes", "No"],
  },
  {
    id: "dailyCommitment",
    number: 25,
    section: "problems",
    emoji: "⏱️",
    title: "How much time would you like to commit each day?",
    kind: "single",
    options: [
      "Light — 5 minutes a day",
      "Steady — 10 minutes a day",
      "Focused — 15 minutes a day",
      "Deep — 20 minutes a day",
    ],
  },
];

export const TOTAL_QUESTIONS = ASSESSMENT_QUESTIONS.length;

// O(1) lookup tables for converting answers into 0–100 numeric scores.
// Strain table: higher = more frequent/intense difficulty.
const FREQ_STRAIN: Readonly<Record<string, number>> = {
  "Almost always": 95,
  Often: 75,
  Sometimes: 50,
  Rarely: 25,
  "Almost never": 8,
};

const AGREE_STRAIN: Readonly<Record<string, number>> = {
  "Strongly agree": 95,
  Agree: 75,
  Neutral: 50,
  Disagree: 25,
  "Strongly disagree": 8,
};

const ENERGIZED_STRAIN: Readonly<Record<string, number>> = {
  "Very recently": 10,
  "A few weeks ago": 28,
  "Within the past year": 50,
  "1–2 years ago": 70,
  "Over 3 years ago": 85,
  "I don't think I ever have": 95,
};

const MORNING_WELLNESS: Readonly<Record<string, number>> = {
  "Reach for my phone": 35,
  "Make a cup of coffee": 65,
  "Freshen up and shower": 80,
  "Move my body or exercise": 95,
  "Plan out the day ahead": 92,
  "Something else": 65,
};

const COMMITMENT_MINUTES: Readonly<Record<string, number>> = {
  "Light — 5 minutes a day": 5,
  "Steady — 10 minutes a day": 10,
  "Focused — 15 minutes a day": 15,
  "Deep — 20 minutes a day": 20,
};

const clamp100 = (n: number) => Math.round(Math.max(0, Math.min(100, n)));
const invert = (score: number) => clamp100(100 - score);
const scaleToStrain = (v?: number) =>
  typeof v === "number" ? clamp100(v * 10) : 50;

const avg = (values: number[]) =>
  values.length > 0
    ? Math.round(values.reduce((sum, n) => sum + n, 0) / values.length)
    : 50;

export type RadarMetricKey =
  | "Anxiety_Score"
  | "Depression_Score"
  | "Stress_Level"
  | "Self_Esteem_Score"
  | "Life_Satisfaction_Score"
  | "Loneliness_Score"
  | "Sleep_score";

export type RadarMetric = {
  key: RadarMetricKey;
  label: string;
  shortLabel: string;
  score: number; // 0 to 100
  polarity: "strain" | "positive"; // strain: lower is calmer; positive: higher is better
  detail: string;
};

export type AssessmentAnalysis = {
  metrics: RadarMetric[];
  scores: Record<RadarMetricKey, number>;
  recommendedMinutes: number;
  sleepIssueCount: number;
  habitCount: number;
  pressureCount: number;
  primaryInsight: string;
};

export function metricTone(
  metric: RadarMetric
): "good" | "moderate" | "alert" {
  const wellness = metric.polarity === "positive" ? metric.score : 100 - metric.score;
  if (wellness >= 65) return "good";
  if (wellness >= 40) return "moderate";
  return "alert";
}

/**
 * Computes the 7-axis mental wellness radar metrics from the 25 questions in O(1) time.
 * Exact keys: Anxiety_Score, Depression_Score, Stress_Level, Self_Esteem_Score,
 * Life_Satisfaction_Score, Loneliness_Score, Sleep_score.
 */
export function computeAssessmentAnalysis(a: AssessmentAnswers): AssessmentAnalysis {
  const habits = a.habitsToLeave ?? [];
  const sleepList = a.sleepChallenges ?? [];
  const pressures = a.heavyPressures ?? [];

  const sleepIssueCount = sleepList.includes("None — I generally sleep well")
    ? 0
    : sleepList.length;
  const habitCount = habits.length;
  const pressureCount = pressures.length;

  const hasRelationshipTension = pressures.includes(
    "Tension at home or in a relationship"
  );
  const hasGrief = pressures.includes("Grief or a personal loss");
  const cutsSleep = habits.includes("Cutting into my sleep");

  // --- Strain metrics (0 = low, 100 = high) ---
  const Anxiety_Score = avg([
    scaleToStrain(a.stressIntensity),
    scaleToStrain(a.attentionDrift),
    FREQ_STRAIN[a.fearOfSelf ?? ""] ?? 50,
    FREQ_STRAIN[a.dwellingOnPast ?? ""] ?? 50,
  ]);

  const Depression_Score = avg([
    ENERGIZED_STRAIN[a.lastEnergized ?? ""] ?? 50,
    FREQ_STRAIN[a.drainedAfterRest ?? ""] ?? 50,
    FREQ_STRAIN[a.moodShifts ?? ""] ?? 50,
    scaleToStrain(a.procrastination),
  ]);

  const Stress_Level = avg([
    scaleToStrain(a.stressIntensity),
    FREQ_STRAIN[a.responsibilitiesOverwhelm ?? ""] ?? 50,
    clamp100(pressureCount * 18),
  ]);

  const Loneliness_Score = avg([
    FREQ_STRAIN[a.feelingsIntoWords ?? ""] ?? 50,
    FREQ_STRAIN[a.setAsideNeeds ?? ""] ?? 50,
    hasRelationshipTension || hasGrief
      ? clamp100(55 + (hasRelationshipTension ? 20 : 0) + (hasGrief ? 20 : 0))
      : 22,
  ]);

  // --- Positive metrics (0 = low, 100 = strong) ---
  const Self_Esteem_Score = avg([
    invert(AGREE_STRAIN[a.perfectionism ?? ""] ?? 50),
    invert(FREQ_STRAIN[a.forgivingToFriend ?? ""] ?? 50),
    invert(FREQ_STRAIN[a.fearOfSelf ?? ""] ?? 50),
    invert(FREQ_STRAIN[a.decisionHard ?? ""] ?? 50),
  ]);

  const Life_Satisfaction_Score = avg([
    invert(ENERGIZED_STRAIN[a.lastEnergized ?? ""] ?? 50),
    MORNING_WELLNESS[a.morningFirst ?? ""] ?? 65,
    clamp100(100 - habitCount * 10),
    clamp100(100 - pressureCount * 14),
  ]);

  const sleepBase = sleepIssueCount === 0 ? 95 : Math.max(10, 92 - sleepIssueCount * 17);
  const Sleep_score = avg([
    sleepBase,
    invert(FREQ_STRAIN[a.drainedAfterRest ?? ""] ?? 50),
    cutsSleep ? 30 : 85,
  ]);

  const metrics: RadarMetric[] = [
    {
      key: "Anxiety_Score",
      label: "Anxiety Score",
      shortLabel: "Anxiety",
      score: Anxiety_Score,
      polarity: "strain",
      detail: "Stress edge, restlessness, fear & dwelling",
    },
    {
      key: "Depression_Score",
      label: "Depression Score",
      shortLabel: "Depression",
      score: Depression_Score,
      polarity: "strain",
      detail: "Low energy, mood shifts & delay habits",
    },
    {
      key: "Stress_Level",
      label: "Stress Level",
      shortLabel: "Stress",
      score: Stress_Level,
      polarity: "strain",
      detail: "Daily stress, overwhelm & active pressures",
    },
    {
      key: "Self_Esteem_Score",
      label: "Self-Esteem Score",
      shortLabel: "Self-Esteem",
      score: Self_Esteem_Score,
      polarity: "positive",
      detail: "Self-kindness, confidence & clarity",
    },
    {
      key: "Life_Satisfaction_Score",
      label: "Life Satisfaction Score",
      shortLabel: "Life Sat.",
      score: Life_Satisfaction_Score,
      polarity: "positive",
      detail: "Vitality, morning routine & life load",
    },
    {
      key: "Loneliness_Score",
      label: "Loneliness Score",
      shortLabel: "Loneliness",
      score: Loneliness_Score,
      polarity: "strain",
      detail: "Expression, boundaries & connection weight",
    },
    {
      key: "Sleep_score",
      label: "Sleep Score",
      shortLabel: "Sleep",
      score: Sleep_score,
      polarity: "positive",
      detail:
        sleepIssueCount === 0
          ? "No sleep challenges reported"
          : `${sleepIssueCount} sleep challenge${sleepIssueCount === 1 ? "" : "s"}`,
    },
  ];

  // Identify highest-need metric based on wellness gap.
  const lowestWellness = [...metrics].sort((x, y) => {
    const wx = x.polarity === "positive" ? x.score : 100 - x.score;
    const wy = y.polarity === "positive" ? y.score : 100 - y.score;
    return wx - wy;
  })[0];

  const primaryInsight =
    lowestWellness.polarity === "strain"
      ? `Your highest strain signal is ${lowestWellness.label} (${lowestWellness.score}/100). Short daily breathing & grounding sessions can help bring this down.`
      : `Your biggest growth opportunity is ${lowestWellness.label} (${lowestWellness.score}/100). Gentle daily consistency helps strengthen this area.`;

  return {
    metrics,
    scores: {
      Anxiety_Score,
      Depression_Score,
      Stress_Level,
      Self_Esteem_Score,
      Life_Satisfaction_Score,
      Loneliness_Score,
      Sleep_score,
    },
    recommendedMinutes: COMMITMENT_MINUTES[a.dailyCommitment ?? ""] ?? 10,
    sleepIssueCount,
    habitCount,
    pressureCount,
    primaryInsight,
  };
}

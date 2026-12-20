import {
  View,
  Text,
  Pressable,
  ScrollView,
  Switch,
  Modal,
  Alert,
  Animated,
  Easing,
  Vibration,
  StatusBar,
} from "react-native";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { theme } from "../constants/theme";

/* -------------------------------------------------------------------------- */
/*                                   Types                                    */
/* -------------------------------------------------------------------------- */

type DailySession = { id: string; minutes: number };
type TimerStatus = "idle" | "running" | "paused" | "done";

type Stats = {
  date: string; // local YYYY-MM-DD the daily counters belong to
  sessionsToday: number;
  minutesToday: number;
  breathCyclesToday: number;
  totalSessions: number;
  streak: number;
  lastSessionDate: string | null;
  completedLessons: string[];
};

type Settings = {
  vibrationEnabled: boolean;
  activeSessionId: string;
};

type Lesson = { id: string; title: string; minutes: number };
type Course = { id: string; title: string; lessons: Lesson[] };

/* -------------------------------------------------------------------------- */
/*                                   Data                                     */
/* -------------------------------------------------------------------------- */

const DAILY_SESSIONS: DailySession[] = [
  { id: "2", minutes: 2 },
  { id: "5", minutes: 5 },
  { id: "10", minutes: 10 },
  { id: "15", minutes: 15 },
  { id: "20", minutes: 20 },
];

const COURSES: Course[] = [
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

const BREATH_TARGET_CYCLES = 5;
const BREATH_PHASE_MS = 4000;
const MEDITATE_GOAL_MINUTES = 10;
const STORAGE_KEY = "medichan:v1";

/* -------------------------------------------------------------------------- */
/*                                  Helpers                                   */
/* -------------------------------------------------------------------------- */

function localDateKey(d = new Date()) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function yesterdayKey() {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return localDateKey(d);
}

function formatMMSS(totalSeconds: number) {
  const s = Math.max(0, Math.floor(totalSeconds));
  const mm = Math.floor(s / 60).toString().padStart(2, "0");
  const ss = (s % 60).toString().padStart(2, "0");
  return `${mm}:${ss}`;
}

const EMPTY_STATS: Stats = {
  date: localDateKey(),
  sessionsToday: 0,
  minutesToday: 0,
  breathCyclesToday: 0,
  totalSessions: 0,
  streak: 0,
  lastSessionDate: null,
  completedLessons: [],
};

const DEFAULT_SETTINGS: Settings = {
  vibrationEnabled: true,
  activeSessionId: "10",
};

/** Resets daily counters when the day changed, and drops a broken streak. */
function rolloverStats(s: Stats): Stats {
  const today = localDateKey();
  let next = s;
  if (s.date !== today) {
    next = { ...next, date: today, sessionsToday: 0, minutesToday: 0, breathCyclesToday: 0 };
  }
  if (next.lastSessionDate && next.lastSessionDate !== today && next.lastSessionDate !== yesterdayKey()) {
    next = { ...next, streak: 0 };
  }
  return next;
}

/* -------------------------------------------------------------------------- */
/*                                Timer hook                                  */
/* -------------------------------------------------------------------------- */

function useCountdown(durationSeconds: number, onComplete: () => void) {
  const [remaining, setRemaining] = useState(durationSeconds);
  const [status, setStatus] = useState<TimerStatus>("idle");
  const endAtRef = useRef(0);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  // Uses an end timestamp so the time stays accurate even if the app is backgrounded.
  useEffect(() => {
    if (status !== "running") return;
    const id = setInterval(() => {
      const rem = Math.max(0, Math.ceil((endAtRef.current - Date.now()) / 1000));
      setRemaining(rem);
      if (rem === 0) {
        clearInterval(id);
        setStatus("done");
        onCompleteRef.current();
      }
    }, 250);
    return () => clearInterval(id);
  }, [status]);

  const start = () => {
    const from = status === "done" ? durationSeconds : remaining;
    endAtRef.current = Date.now() + from * 1000;
    setRemaining(from);
    setStatus("running");
  };
  const pause = () => setStatus("paused");
  const reset = () => {
    setRemaining(durationSeconds);
    setStatus("idle");
  };
  const setDuration = (minutes: number) => {
    setRemaining(minutes * 60);
    setStatus("idle");
  };

  return {
    status,
    remaining,
    display: formatMMSS(remaining),
    progress: durationSeconds > 0 ? 1 - remaining / durationSeconds : 0,
    start,
    pause,
    reset,
    setDuration,
  };
}

/* -------------------------------------------------------------------------- */
/*                                 Small UI                                   */
/* -------------------------------------------------------------------------- */

function SectionTitle({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <View style={{ marginBottom: theme.spacing.sm }}>
      <Text style={{ color: theme.colors.text, fontSize: 16, fontWeight: "600" }}>{title}</Text>
      {subtitle ? (
        <Text style={{ color: theme.colors.muted, marginTop: 4, fontSize: 12 }}>{subtitle}</Text>
      ) : null}
    </View>
  );
}

function PillButton({
  label,
  active,
  disabled,
  onPress,
}: {
  label: string;
  active?: boolean;
  disabled?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        {
          paddingVertical: 10,
          paddingHorizontal: 12,
          borderRadius: 999,
          backgroundColor: active ? "rgba(124,219,255,0.16)" : "rgba(255,255,255,0.06)",
          borderWidth: 1,
          borderColor: active ? "rgba(124,219,255,0.55)" : theme.colors.border,
          opacity: disabled && !active ? 0.4 : 1,
          transform: [{ scale: pressed ? 0.98 : 1 }],
        },
      ]}
    >
      <Text
        style={{
          color: active ? theme.colors.accent : theme.colors.text,
          fontWeight: "600",
          fontSize: 12,
          letterSpacing: 0.2,
        }}
      >
        {label}
      </Text>
    </Pressable>
  );
}

function Panel({ children }: { children: React.ReactNode }) {
  return (
    <View
      style={{
        backgroundColor: theme.colors.panel,
        borderRadius: theme.radius,
        borderWidth: 1,
        borderColor: theme.colors.border,
        padding: theme.spacing.md,
        marginBottom: theme.spacing.lg,
      }}
    >
      {children}
    </View>
  );
}

function ProgressBar({ value, color = "rgba(124,219,255,0.65)" }: { value: number; color?: string }) {
  const pct = Math.round(Math.min(1, Math.max(0, value)) * 100);
  return (
    <View style={{ height: 10, borderRadius: 999, backgroundColor: "rgba(255,255,255,0.06)", overflow: "hidden" }}>
      <View style={{ height: 10, width: `${pct}%`, borderRadius: 999, backgroundColor: color }} />
    </View>
  );
}

function StatBox({ label, value }: { label: string; value: string | number }) {
  return (
    <View
      style={{
        flex: 1,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: theme.colors.border,
        backgroundColor: "rgba(255,255,255,0.03)",
        padding: theme.spacing.sm,
        alignItems: "center",
      }}
    >
      <Text style={{ color: theme.colors.text, fontSize: 20, fontWeight: "800" }}>{value}</Text>
      <Text style={{ color: theme.colors.muted, fontSize: 11, marginTop: 4 }}>{label}</Text>
    </View>
  );
}

/* -------------------------------------------------------------------------- */
/*                            Breathing guide modal                           */
/* -------------------------------------------------------------------------- */

function BreathingModal({
  visible,
  onClose,
}: {
  visible: boolean;
  onClose: (completedCycles: number) => void;
}) {
  const scale = useRef(new Animated.Value(1)).current;
  const cyclesRef = useRef(0);
  const [cycles, setCycles] = useState(0);
  const [phase, setPhase] = useState<"in" | "out">("in");

  useEffect(() => {
    if (!visible) return;
    let cancelled = false;
    cyclesRef.current = 0;
    setCycles(0);
    scale.setValue(1);

    const run = () => {
      if (cancelled) return;
      setPhase("in");
      Animated.timing(scale, {
        toValue: 1.6,
        duration: BREATH_PHASE_MS,
        easing: Easing.inOut(Easing.ease),
        useNativeDriver: true,
      }).start(({ finished }) => {
        if (!finished || cancelled) return;
        setPhase("out");
        Animated.timing(scale, {
          toValue: 1,
          duration: BREATH_PHASE_MS,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }).start(({ finished: done }) => {
          if (!done || cancelled) return;
          cyclesRef.current += 1;
          setCycles(cyclesRef.current);
          if (cyclesRef.current >= BREATH_TARGET_CYCLES) {
            onClose(cyclesRef.current);
            return;
          }
          run();
        });
      });
    };

    run();
    return () => {
      cancelled = true;
      scale.stopAnimation();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  return (
    <Modal visible={visible} animationType="fade" onRequestClose={() => onClose(cyclesRef.current)}>
      <View style={{ flex: 1, backgroundColor: theme.colors.bg, alignItems: "center", justifyContent: "center" }}>
        <Text style={{ color: theme.colors.muted, fontSize: 13, marginBottom: 56 }}>
          Cycle {Math.min(cycles + 1, BREATH_TARGET_CYCLES)} of {BREATH_TARGET_CYCLES}
        </Text>

        <Animated.View
          style={{
            width: 120,
            height: 120,
            borderRadius: 60,
            backgroundColor: "rgba(124,219,255,0.25)",
            borderWidth: 2,
            borderColor: "rgba(124,219,255,0.6)",
            transform: [{ scale }],
          }}
        />

        <Text style={{ color: theme.colors.text, fontSize: 24, fontWeight: "800", marginTop: 72 }}>
          {phase === "in" ? "Breathe in…" : "Breathe out…"}
        </Text>

        <Pressable
          onPress={() => onClose(cyclesRef.current)}
          style={{
            marginTop: 48,
            paddingVertical: 12,
            paddingHorizontal: 28,
            borderRadius: 12,
            borderWidth: 1,
            borderColor: theme.colors.border,
          }}
        >
          <Text style={{ color: theme.colors.text, fontWeight: "700" }}>End</Text>
        </Pressable>
      </View>
    </Modal>
  );
}

/* -------------------------------------------------------------------------- */
/*                               Course modal                                 */
/* -------------------------------------------------------------------------- */

function CourseModal({
  course,
  completed,
  onToggle,
  onClose,
}: {
  course: Course | null;
  completed: string[];
  onToggle: (lessonId: string) => void;
  onClose: () => void;
}) {
  return (
    <Modal visible={!!course} animationType="slide" onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: theme.colors.bg, paddingTop: 48, paddingHorizontal: theme.spacing.lg }}>
        <Text style={{ color: theme.colors.text, fontSize: 22, fontWeight: "800" }}>{course?.title}</Text>
        <Text style={{ color: theme.colors.muted, marginTop: 6, marginBottom: 20, fontSize: 13 }}>
          Tap a lesson to mark it complete.
        </Text>

        <ScrollView>
          {course?.lessons.map((l, i) => {
            const done = completed.includes(l.id);
            return (
              <Pressable
                key={l.id}
                onPress={() => onToggle(l.id)}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                  borderRadius: 12,
                  borderWidth: 1,
                  borderColor: done ? "rgba(124,219,255,0.55)" : theme.colors.border,
                  backgroundColor: done ? "rgba(124,219,255,0.10)" : "rgba(255,255,255,0.03)",
                  padding: theme.spacing.sm,
                  marginBottom: 12,
                }}
              >
                <View style={{ flex: 1 }}>
                  <Text style={{ color: theme.colors.text, fontWeight: "700" }}>
                    {i + 1}. {l.title}
                  </Text>
                  <Text style={{ color: theme.colors.muted, fontSize: 12, marginTop: 4 }}>{l.minutes} min</Text>
                </View>
                <Text style={{ color: done ? theme.colors.accent : theme.colors.muted, fontWeight: "800" }}>
                  {done ? "Done ✓" : "Mark done"}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <Pressable
          onPress={onClose}
          style={{
            marginVertical: 20,
            paddingVertical: 14,
            borderRadius: 12,
            borderWidth: 1,
            borderColor: theme.colors.border,
          }}
        >
          <Text style={{ textAlign: "center", color: theme.colors.text, fontWeight: "700" }}>Close</Text>
        </Pressable>
      </View>
    </Modal>
  );
}

/* -------------------------------------------------------------------------- */
/*                                  Screen                                    */
/* -------------------------------------------------------------------------- */

export default function HomeScreen() {
  const [hydrated, setHydrated] = useState(false);
  const [stats, setStats] = useState<Stats>(EMPTY_STATS);
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [breathingOpen, setBreathingOpen] = useState(false);
  const [openCourse, setOpenCourse] = useState<Course | null>(null);

  const activeSession = useMemo(
    () => DAILY_SESSIONS.find((s) => s.id === settings.activeSessionId) ?? DAILY_SESSIONS[2],
    [settings.activeSessionId]
  );

  /* ---- load saved data once ---- */
  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) {
          const saved = JSON.parse(raw) as { stats?: Stats; settings?: Settings };
          if (saved.stats) setStats(rolloverStats({ ...EMPTY_STATS, ...saved.stats }));
          if (saved.settings) setSettings({ ...DEFAULT_SETTINGS, ...saved.settings });
        }
      } catch {
        // ignore corrupted storage; start fresh
      } finally {
        setHydrated(true);
      }
    })();
  }, []);

  /* ---- save on every change (after the initial load) ---- */
  useEffect(() => {
    if (!hydrated) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({ stats, settings })).catch(() => {});
  }, [stats, settings, hydrated]);

  /* ---- timer ---- */
  const handleComplete = useCallback(() => {
    const minutes = activeSession.minutes;
    if (settings.vibrationEnabled) Vibration.vibrate([0, 400, 200, 400]);

    setStats((prev) => {
      const s = rolloverStats(prev);
      const today = localDateKey();
      let streak = s.streak;
      if (s.lastSessionDate !== today) {
        streak = s.lastSessionDate === yesterdayKey() ? s.streak + 1 : 1;
      }
      return {
        ...s,
        sessionsToday: s.sessionsToday + 1,
        minutesToday: s.minutesToday + minutes,
        totalSessions: s.totalSessions + 1,
        streak,
        lastSessionDate: today,
      };
    });

    Alert.alert("Session complete 🌿", `Nice work — you sat for ${minutes} minutes.`);
  }, [activeSession.minutes, settings.vibrationEnabled]);

  const timer = useCountdown(activeSession.minutes * 60, handleComplete);
  const timerLocked = timer.status === "running" || timer.status === "paused";

  const onSelectSession = (s: DailySession) => {
    if (timerLocked) return;
    setSettings((prev) => ({ ...prev, activeSessionId: s.id }));
    timer.setDuration(s.minutes); // sets the duration only; the user presses Start
  };

  // keep timer display in sync once saved session loads from storage
  useEffect(() => {
    if (hydrated && timer.status === "idle") timer.setDuration(activeSession.minutes);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated]);

  const onPrimaryPress = () => {
    if (timer.status === "running") timer.pause();
    else timer.start();
  };
  const primaryLabel =
    timer.status === "running" ? "Pause" : timer.status === "paused" ? "Resume" : timer.status === "done" ? "Start again" : "Start";

  /* ---- breathing ---- */
  const onBreathingClose = (cycles: number) => {
    setBreathingOpen(false);
    if (cycles > 0) {
      setStats((prev) => {
        const s = rolloverStats(prev);
        return { ...s, breathCyclesToday: s.breathCyclesToday + cycles };
      });
    }
  };

  /* ---- courses ---- */
  const toggleLesson = (lessonId: string) => {
    setStats((prev) => ({
      ...prev,
      completedLessons: prev.completedLessons.includes(lessonId)
        ? prev.completedLessons.filter((id) => id !== lessonId)
        : [...prev.completedLessons, lessonId],
    }));
  };

  /* ---- settings ---- */
  const resetProgress = () => {
    Alert.alert("Reset all progress?", "This clears your streak, stats and completed lessons.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Reset",
        style: "destructive",
        onPress: () => setStats({ ...EMPTY_STATS, date: localDateKey() }),
      },
    ]);
  };

  /* ---- challenges (driven by real stats) ---- */
  const challenges = [
    {
      t: `Breathe ${BREATH_TARGET_CYCLES} cycles`,
      p: stats.breathCyclesToday / BREATH_TARGET_CYCLES,
      action: { label: "Start", onPress: () => setBreathingOpen(true) },
    },
    {
      t: `Sit ${MEDITATE_GOAL_MINUTES} minutes without scrolling`,
      p: stats.minutesToday / MEDITATE_GOAL_MINUTES,
    },
    { t: "Finish a session", p: stats.sessionsToday / 1 },
  ];

  const progressFor = (course: Course) =>
    course.lessons.filter((l) => stats.completedLessons.includes(l.id)).length / course.lessons.length;

  /* ---------------------------------------------------------------------- */

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.bg }}>
      <StatusBar barStyle="light-content" />

      <View style={{ paddingHorizontal: theme.spacing.lg, paddingTop: 28, paddingBottom: theme.spacing.md }}>
        <Text style={{ color: theme.colors.text, fontSize: 22, fontWeight: "800" }}>medichan</Text>
        <Text style={{ color: theme.colors.muted, marginTop: 6, fontSize: 13 }}>
          Minimal, calm sessions — breathe, focus, reset.
        </Text>
      </View>

      <ScrollView contentContainerStyle={{ paddingHorizontal: theme.spacing.lg, paddingBottom: 28 }}>
        {/* Stats */}
        <View style={{ flexDirection: "row", gap: 10, marginBottom: theme.spacing.lg } as any}>
          <StatBox label="Day streak" value={stats.streak} />
          <StatBox label="Min today" value={stats.minutesToday} />
          <StatBox label="Total sessions" value={stats.totalSessions} />
        </View>

        {/* Daily Session */}
        <Panel>
          <SectionTitle
            title="Daily Session"
            subtitle={timerLocked ? "Reset the timer to change duration" : "Choose your duration"}
          />
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 } as any}>
            {DAILY_SESSIONS.map((s) => (
              <PillButton
                key={s.id}
                label={`${s.minutes} min`}
                active={s.id === settings.activeSessionId}
                disabled={timerLocked}
                onPress={() => onSelectSession(s)}
              />
            ))}
          </View>
        </Panel>

        {/* Timer */}
        <Panel>
          <SectionTitle title="Timer" subtitle="Duration is set from Daily Session" />

          <View style={{ alignItems: "center", marginVertical: theme.spacing.md }}>
            <Text style={{ color: theme.colors.text, fontSize: 44, fontWeight: "900", letterSpacing: 1 }}>
              {timer.display}
            </Text>
            <Text style={{ color: theme.colors.muted, marginTop: 6, fontSize: 12 }}>
              {timer.status === "running"
                ? "Stay with your breath"
                : timer.status === "paused"
                ? "Paused"
                : timer.status === "done"
                ? "Session complete"
                : `Set to ${activeSession.minutes} minutes`}
            </Text>
          </View>

          <View style={{ marginBottom: theme.spacing.md }}>
            <ProgressBar value={timer.progress} />
          </View>

          <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
            <Pressable
              onPress={timer.reset}
              style={({ pressed }) => [
                {
                  flex: 1,
                  marginRight: 10,
                  borderRadius: 12,
                  paddingVertical: 12,
                  borderWidth: 1,
                  borderColor: theme.colors.border,
                  backgroundColor: "rgba(255,255,255,0.04)",
                  opacity: pressed ? 0.9 : 1,
                },
              ]}
            >
              <Text style={{ textAlign: "center", color: theme.colors.text, fontWeight: "700" }}>Reset</Text>
            </Pressable>

            <Pressable
              onPress={onPrimaryPress}
              style={({ pressed }) => [
                {
                  flex: 1,
                  borderRadius: 12,
                  paddingVertical: 12,
                  borderWidth: 1,
                  borderColor: "rgba(124,219,255,0.55)",
                  backgroundColor: pressed ? "rgba(124,219,255,0.24)" : "rgba(124,219,255,0.16)",
                },
              ]}
            >
              <Text style={{ textAlign: "center", color: theme.colors.accent, fontWeight: "700" }}>
                {primaryLabel}
              </Text>
            </Pressable>
          </View>
        </Panel>

        {/* Challenges */}
        <Panel>
          <SectionTitle title="Challenges" subtitle="Small wins, daily" />
          <View style={{ gap: 12 } as any}>
            {challenges.map((c, idx) => {
              const pct = Math.round(Math.min(1, c.p) * 100);
              return (
                <View
                  key={idx}
                  style={{
                    borderRadius: 12,
                    borderWidth: 1,
                    borderColor: theme.colors.border,
                    backgroundColor: "rgba(255,255,255,0.03)",
                    padding: theme.spacing.sm,
                  }}
                >
                  <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                    <Text style={{ color: theme.colors.text, fontWeight: "700", fontSize: 13, flex: 1 }}>{c.t}</Text>
                    {c.action && pct < 100 ? (
                      <Pressable onPress={c.action.onPress} hitSlop={8}>
                        <Text style={{ color: theme.colors.accent, fontWeight: "800", fontSize: 12 }}>
                          {c.action.label}
                        </Text>
                      </Pressable>
                    ) : null}
                  </View>
                  <View style={{ marginTop: 10 }}>
                    <ProgressBar value={c.p} />
                  </View>
                  <Text style={{ color: theme.colors.muted, marginTop: 8, fontSize: 12 }}>
                    {pct >= 100 ? "Complete ✓" : `${pct}% complete`}
                  </Text>
                </View>
              );
            })}
          </View>
        </Panel>

        {/* Course */}
        <Panel>
          <SectionTitle title="Course" subtitle="Learn step-by-step" />
          <View style={{ gap: 12 } as any}>
            {COURSES.map((c) => {
              const total = c.lessons.reduce((sum, l) => sum + l.minutes, 0);
              const done = c.lessons.filter((l) => stats.completedLessons.includes(l.id)).length;
              return (
                <Pressable
                  key={c.id}
                  onPress={() => setOpenCourse(c)}
                  style={({ pressed }) => ({
                    borderRadius: 12,
                    borderWidth: 1,
                    borderColor: theme.colors.border,
                    backgroundColor: "rgba(255,255,255,0.03)",
                    padding: theme.spacing.sm,
                    opacity: pressed ? 0.9 : 1,
                  })}
                >
                  <Text style={{ color: theme.colors.text, fontWeight: "800", fontSize: 14 }}>{c.title}</Text>
                  <Text style={{ color: theme.colors.muted, marginTop: 6, fontSize: 12 }}>
                    {c.lessons.length} lessons · {total} min · {done}/{c.lessons.length} done
                  </Text>
                  <View style={{ marginTop: 10 }}>
                    <ProgressBar value={progressFor(c)} />
                  </View>
                </Pressable>
              );
            })}
          </View>
        </Panel>

        {/* Settings */}
        <Panel>
          <SectionTitle title="Settings" subtitle="Keep it simple" />
          <View style={{ gap: 12 } as any}>
            <SettingRow
              label="Vibrate when finished"
              value={settings.vibrationEnabled}
              onChange={(v) => setSettings((prev) => ({ ...prev, vibrationEnabled: v }))}
            />
            <Pressable
              onPress={resetProgress}
              style={{
                borderRadius: 12,
                borderWidth: 1,
                borderColor: theme.colors.border,
                backgroundColor: "rgba(255,255,255,0.03)",
                padding: theme.spacing.sm,
              }}
            >
              <Text style={{ color: theme.colors.muted, fontWeight: "700" }}>Reset progress</Text>
            </Pressable>
          </View>
        </Panel>

        <Text style={{ color: theme.colors.muted, textAlign: "center", marginTop: 6, fontSize: 12 }}>
          medichan
        </Text>
      </ScrollView>

      <BreathingModal visible={breathingOpen} onClose={onBreathingClose} />
      <CourseModal
        course={openCourse}
        completed={stats.completedLessons}
        onToggle={toggleLesson}
        onClose={() => setOpenCourse(null)}
      />
    </View>
  );
}

function SettingRow({
  label,
  value,
  onChange,
}: {
  label: string;
  value: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <View
      style={{
        borderRadius: 12,
        borderWidth: 1,
        borderColor: theme.colors.border,
        backgroundColor: "rgba(255,255,255,0.03)",
        padding: theme.spacing.sm,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
      }}
    >
      <Text style={{ color: theme.colors.text, fontWeight: "700" }}>{label}</Text>
      <Switch value={value} onValueChange={onChange} />
    </View>
  );
}
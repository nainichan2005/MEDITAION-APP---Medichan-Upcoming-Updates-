import { View, ScrollView, Vibration, StatusBar, AppState, Animated, useColorScheme } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ThemeContext, dark, light } from "../constants/colors";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { theme } from "../constants/theme";
import Header from "../components/Header";
import TabBar, { type Tab } from "../components/TabBar";
import StatsRow from "../components/StatsRow";
import DailySessionSection from "../components/DailySessionSection";
import TimerSection from "../components/TimerSection";
import ChallengesSection from "../components/ChallengesSection";
import CourseSection from "../components/CourseSection";
import SettingsSection from "../components/SettingsSection";
import BreathingModal from "../components/BreathingModal";
import Dialog, { type DialogContent } from "../components/Dialog";
import { scheduleFinishNotification } from "../utils/notifications";
import { DAILY_SESSIONS, STORAGE_KEY } from "../constants/data";
import { useCountdown } from "../hooks/useCountdown";
import { DEFAULT_SETTINGS, EMPTY_STATS, localDateKey, rolloverStats, yesterdayKey } from "../utils/stats";
import type { DailySession, Settings, Stats } from "../types/meditation";

export default function HomeScreen() {
  const [tab, setTab] = useState<Tab>("Home");
  const systemScheme = useColorScheme();
  const fade = useRef(new Animated.Value(1)).current;
  const [hydrated, setHydrated] = useState(false);
  const canSaveRef = useRef(true); // false if saved data could not be loaded
  const [stats, setStats] = useState<Stats>(EMPTY_STATS);
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [breathingOpen, setBreathingOpen] = useState(false);
  const [dialog, setDialog] = useState<DialogContent | null>(null);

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
        // keep the stored data untouched instead of saving empty defaults over it
        canSaveRef.current = false;
        setDialog({ title: "Couldn't load your progress", message: "Changes won't be saved for now. Restart the app to try again." });
      } finally {
        setHydrated(true);
      }
    })();
  }, []);

  /* ---- save on every change (after the initial load) ---- */
  useEffect(() => {
    if (!hydrated || !canSaveRef.current) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({ stats, settings })).catch(() => {});
  }, [stats, settings, hydrated]);

  /* ---- refresh daily stats when the date changes ---- */
  useEffect(() => {
    const refresh = () => setStats(rolloverStats);
    const id = setInterval(refresh, 60_000);
    const sub = AppState.addEventListener("change", (state) => {
      if (state === "active") refresh();
    });
    return () => {
      clearInterval(id);
      sub.remove();
    };
  }, []);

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

    setDialog({ title: "Session complete 🌿", message: `Nice work — you sat for ${minutes} minutes.` });
  }, [activeSession.minutes, settings.vibrationEnabled]);

  const timer = useCountdown(activeSession.minutes * 60, handleComplete);
  const timerLocked = timer.status === "running" || timer.status === "paused";

  // a phone notification covers the finish while the app is in the background
  useEffect(() => {
    if (timer.status !== "running") return;
    return scheduleFinishNotification(timer.remaining, activeSession.minutes, settings.vibrationEnabled);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timer.status, settings.vibrationEnabled]);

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

  /* ---- challenges ---- */
  const toggleChallenge = (id: string) => {
    setStats((prev) => {
      const s = rolloverStats(prev);
      return {
        ...s,
        challengesDone: s.challengesDone.includes(id)
          ? s.challengesDone.filter((x) => x !== id)
          : [...s.challengesDone, id],
      };
    });
  };

  /* ---- settings ---- */
  const resetProgress = () => {
    setDialog({
      title: "Reset all progress?",
      message: "This clears your streak, stats and completed lessons.",
      confirmLabel: "Reset",
      onConfirm: () => {
        canSaveRef.current = true; // the user chose to start over
        timer.reset(); // a running session must not count after the reset
        setStats({ ...EMPTY_STATS, date: localDateKey() });
      },
    });
  };

  /* ---------------------------------------------------------------------- */

  // gentle fade when the person switches tabs
  useLayoutEffect(() => {
    fade.setValue(0);
    Animated.timing(fade, { toValue: 1, duration: 180, useNativeDriver: true }).start();
  }, [tab, fade]);

  const isDark = settings.themeMode === "system" ? systemScheme !== "light" : settings.themeMode === "dark";
  const colors = isDark ? dark : light;
  const setThemeMode = (themeMode: Settings["themeMode"]) => setSettings((prev) => ({ ...prev, themeMode }));

  if (!hydrated) return <View style={{ flex: 1, backgroundColor: colors.bg }} />;

  return (
    <ThemeContext.Provider value={colors}>
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />

      {/* Challenges uses the whole screen */}
      {tab !== "Challenges" && (
        <Header isDark={isDark} onToggleTheme={() => setThemeMode(isDark ? "light" : "dark")} />
      )}

      <ScrollView
        key={tab}
        style={{ flex: 1 }}
        contentContainerStyle={{ flexGrow: 1, paddingHorizontal: theme.spacing.lg, paddingTop: tab === "Challenges" ? theme.spacing.sm : 0, paddingBottom: tab === "Challenges" ? theme.spacing.sm : 28 }}>
        <Animated.View style={{ flexGrow: 1, opacity: fade }}>
        {tab === "Home" && (
          <>
            <DailySessionSection
              activeSessionId={settings.activeSessionId}
              locked={timerLocked}
              onSelect={onSelectSession}
            />

            <TimerSection timer={timer} minutes={activeSession.minutes} />

            <View style={{ marginTop: "auto" }}>
              <StatsRow stats={stats} />
            </View>
          </>
        )}

        {tab === "Challenges" && (
          <ChallengesSection
            profile={settings.profile}
            stats={stats}
            onSaveProfile={(profile) => setSettings((prev) => ({ ...prev, profile }))}
            onToggle={toggleChallenge}
            onStartBreathing={() => setBreathingOpen(true)}
            onOpenTimer={() => setTab("Home")}
          />
        )}

        {tab === "Courses" && (
          <CourseSection completedLessons={stats.completedLessons} onToggle={toggleLesson} />
        )}

        {tab === "Settings" && (
          <SettingsSection
            vibrationEnabled={settings.vibrationEnabled}
            onToggleVibration={(v) => setSettings((prev) => ({ ...prev, vibrationEnabled: v }))}
            onReset={resetProgress}
            themeMode={settings.themeMode}
            onThemeChange={setThemeMode}
          />
        )}
        </Animated.View>
      </ScrollView>

      <TabBar active={tab} onChange={setTab} />

      <BreathingModal visible={breathingOpen} onClose={onBreathingClose} />
      <Dialog content={breathingOpen ? null : dialog} onClose={() => setDialog(null)} />
    </SafeAreaView>
    </ThemeContext.Provider>
  );
}

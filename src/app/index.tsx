import { memo, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  Alert,
  Animated,
  Easing,
  ScrollView,
  StatusBar,
  StyleSheet,
  Vibration,
  View,
  useColorScheme,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import AssessmentModal from "../components/AssessmentModal";
import BreathingModal from "../components/BreathingModal";
import ChallengesSection from "../components/ChallengesSection";
import CourseSection from "../components/CourseSection";
import DailySessionSection from "../components/DailySessionSection";
import Header from "../components/Header";
import LoginScreen from "../components/LoginScreen";
import SettingsSection from "../components/SettingsSection";
import StatsRow from "../components/StatsRow";
import StatusSection from "../components/StatusSection";
import TabBar, { type Tab } from "../components/TabBar";
import TimerSection from "../components/TimerSection";
import { ThemeContext, dark, light } from "../constants/colors";
import { DAILY_SESSIONS, SESSION_BY_ID } from "../constants/data";
import { theme } from "../constants/theme";
import { useCountdown } from "../hooks/useCountdown";
import { useMeditationState } from "../hooks/useMeditationState";
import type { DailySession, Stats } from "../types/meditation";

/**
 * Isolated HomeTab owns `useCountdown` so timer ticks never re-render
 * Header, TabBar, Challenges, Courses, Settings, or BreathingModal.
 */
const HomeTab = memo(function HomeTab({
  activeSessionId,
  customMinutes,
  vibrationEnabled,
  stats,
  resetSignal,
  onSelectSession,
  onCompleteSession,
  onLockedChange,
}: {
  activeSessionId: string;
  customMinutes: number | null;
  vibrationEnabled: boolean;
  stats: Stats;
  resetSignal: number;
  onSelectSession: (session: DailySession) => void;
  onCompleteSession: (minutes: number) => void;
  onLockedChange: (locked: boolean) => void;
}) {
  const session = SESSION_BY_ID.get(activeSessionId) ?? DAILY_SESSIONS[2];
  const minutes = customMinutes ?? session.minutes;

  const handleComplete = useCallback(() => {
    if (vibrationEnabled) Vibration.vibrate([0, 400, 200, 400]);
    onCompleteSession(minutes);
    Alert.alert("Session complete 🌿", `Nice work — you sat for ${minutes} minutes.`);
  }, [minutes, vibrationEnabled, onCompleteSession]);

  const timer = useCountdown(minutes * 60, handleComplete);
  const { reset: resetTimer, setDuration: setTimerDuration, status: timerStatus } = timer;
  const timerLocked = timerStatus === "running" || timerStatus === "paused";
  const lastResetRef = useRef(resetSignal);

  useEffect(() => {
    onLockedChange(timerLocked);
  }, [timerLocked, onLockedChange]);

  // Sync timer duration when hydrated session or lesson quick-start minutes change.
  useEffect(() => {
    if (timerStatus === "idle") {
      setTimerDuration(minutes);
    }
    // Only re-sync when the desired minutes value changes while idle.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [minutes, setTimerDuration]);

  // Reset running/paused timer when user resets all progress from Settings.
  useEffect(() => {
    if (resetSignal !== lastResetRef.current) {
      lastResetRef.current = resetSignal;
      resetTimer();
    }
  }, [resetSignal, resetTimer]);

  const handleSelect = useCallback(
    (s: DailySession) => {
      if (timerLocked) return;
      onSelectSession(s);
      setTimerDuration(s.minutes);
    },
    [timerLocked, onSelectSession, setTimerDuration]
  );

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
      <DailySessionSection
        activeSessionId={customMinutes === null ? activeSessionId : ""}
        locked={timerLocked}
        onSelect={handleSelect}
      />

      <TimerSection timer={timer} minutes={minutes} />

      <View style={styles.statsAnchor}>
        <StatsRow stats={stats} />
      </View>
    </ScrollView>
  );
});

export default function HomeScreen() {
  const [tab, setTab] = useState<Tab>("Home");
  const [breathingOpen, setBreathingOpen] = useState(false);
  const [firstCheckInOpen, setFirstCheckInOpen] = useState(false);
  const [pendingName, setPendingName] = useState<string | undefined>(undefined);
  const [timerLocked, setTimerLocked] = useState(false);
  const [customMinutes, setCustomMinutes] = useState<number | null>(null);
  const [resetSignal, setResetSignal] = useState(0);

  const systemScheme = useColorScheme();
  const fade = useRef(new Animated.Value(1)).current;
  const tabShift = useRef(new Animated.Value(0)).current;

  const {
    hydrated,
    stats,
    settings,
    recordSession,
    recordBreathCycles,
    toggleLesson,
    toggleChallenge,
    resetAllStats,
    setActiveSessionId,
    setThemeMode,
    setVibrationEnabled,
    setBreathPatternId,
    setAssessment,
    markEntered,
    logout,
  } = useMeditationState();

  // Smooth fade + gentle upward lift on tab switches without unmounting scroll views.
  useLayoutEffect(() => {
    fade.setValue(0.25);
    tabShift.setValue(8);
    Animated.parallel([
      Animated.timing(fade, {
        toValue: 1,
        duration: 210,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(tabShift, {
        toValue: 0,
        duration: 210,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  }, [tab, fade, tabShift]);

  const handleSelectSession = useCallback(
    (s: DailySession) => {
      setCustomMinutes(null);
      setActiveSessionId(s.id);
    },
    [setActiveSessionId]
  );

  const handlePracticeLesson = useCallback(
    (minutes: number) => {
      if (timerLocked) {
        Alert.alert(
          "Timer is active",
          "Finish or reset your current session on Home before changing the duration.",
          [
            { text: "Stay here", style: "cancel" },
            { text: "Go to timer", onPress: () => setTab("Home") },
          ]
        );
        return;
      }
      setCustomMinutes(minutes);
      setTab("Home");
    },
    [timerLocked]
  );

  const handleBreathingClose = useCallback(
    (cycles: number) => {
      setBreathingOpen(false);
      recordBreathCycles(cycles);
    },
    [recordBreathCycles]
  );

  const handleStartBreathing = useCallback(() => setBreathingOpen(true), []);
  const handleOpenTimer = useCallback(() => setTab("Home"), []);
  const handleOpenChallenges = useCallback(() => setTab("Challenges"), []);

  const handleLogout = useCallback(() => {
    Alert.alert("Log out?", "Your progress stays saved on this device.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Log out",
        onPress: () => {
          setBreathingOpen(false);
          setFirstCheckInOpen(false);
          setTab("Home");
          logout();
        },
      },
    ]);
  }, [logout]);

  const handleResetProgress = useCallback(() => {
    Alert.alert("Reset all progress?", "This clears your streak, stats and completed lessons.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Reset",
        style: "destructive",
        onPress: () => {
          setResetSignal((n) => n + 1);
          resetAllStats();
        },
      },
    ]);
  }, [resetAllStats]);

  const isDark =
    settings.themeMode === "system" ? systemScheme !== "light" : settings.themeMode === "dark";
  const colors = isDark ? dark : light;
  const toggleTheme = useCallback(
    () => setThemeMode(isDark ? "light" : "dark"),
    [isDark, setThemeMode]
  );

  const handleContinueAfterAuth = useCallback(
    (signedUpName?: string) => {
      setPendingName(signedUpName);
      markEntered();
      // Always open the 25-question reflection right after login, signup, or guest entry.
      setFirstCheckInOpen(true);
    },
    [markEntered]
  );

  const handleFirstCheckInSave = useCallback(
    (answers: NonNullable<typeof settings.assessment>) => {
      setAssessment(answers);
      setFirstCheckInOpen(false);
      setTab("Status"); // Jump straight to their new analysis graph.
    },
    [setAssessment]
  );

  const handleFirstCheckInSkip = useCallback(() => {
    setFirstCheckInOpen(false);
  }, []);

  if (!hydrated) {
    return <View style={[styles.root, { backgroundColor: colors.bg }]} />;
  }

  if (!settings.hasEntered) {
    return (
      <ThemeContext.Provider value={colors}>
        <SafeAreaView style={[styles.root, { backgroundColor: colors.bg }]}>
          <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />
          <LoginScreen onContinue={handleContinueAfterAuth} />
        </SafeAreaView>
      </ThemeContext.Provider>
    );
  }

  return (
    <ThemeContext.Provider value={colors}>
      <SafeAreaView style={[styles.root, { backgroundColor: colors.bg }]}>
        <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />

        {tab !== "Status" && tab !== "Challenges" ? (
          <Header isDark={isDark} onToggleTheme={toggleTheme} />
        ) : null}

        {/* Keep tabs mounted to preserve scroll position across switches. */}
        <Animated.View
          style={[
            styles.tabContainer,
            { opacity: fade, transform: [{ translateY: tabShift }] },
          ]}
        >
          <View style={[styles.tabPane, tab !== "Home" && styles.hidden]}>
            <HomeTab
              activeSessionId={settings.activeSessionId}
              customMinutes={customMinutes}
              vibrationEnabled={settings.vibrationEnabled}
              stats={stats}
              resetSignal={resetSignal}
              onSelectSession={handleSelectSession}
              onCompleteSession={recordSession}
              onLockedChange={setTimerLocked}
            />
          </View>

          <View style={[styles.tabPane, tab !== "Status" && styles.hidden]}>
            <ScrollView style={styles.scroll} contentContainerStyle={styles.challengesContent}>
              <StatusSection
                profile={settings.profile}
                stats={stats}
                assessment={settings.assessment}
                onSaveAssessment={setAssessment}
                onApplyMinutes={handlePracticeLesson}
                onOpenChallenges={handleOpenChallenges}
                onOpenTimer={handleOpenTimer}
                onStartBreathing={handleStartBreathing}
              />
            </ScrollView>
          </View>

          <View style={[styles.tabPane, tab !== "Challenges" && styles.hidden]}>
            <ScrollView style={styles.scroll} contentContainerStyle={styles.challengesContent}>
              <ChallengesSection
                profile={settings.profile}
                stats={stats}
                onToggle={toggleChallenge}
                onStartBreathing={handleStartBreathing}
                onOpenTimer={handleOpenTimer}
              />
            </ScrollView>
          </View>

          <View style={[styles.tabPane, tab !== "Courses" && styles.hidden]}>
            <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
              <CourseSection
                completedLessons={stats.completedLessons}
                onToggle={toggleLesson}
                onPracticeLesson={handlePracticeLesson}
              />
            </ScrollView>
          </View>

          <View style={[styles.tabPane, tab !== "Settings" && styles.hidden]}>
            <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
              <SettingsSection
                vibrationEnabled={settings.vibrationEnabled}
                onToggleVibration={setVibrationEnabled}
                onLogout={handleLogout}
                onReset={handleResetProgress}
                themeMode={settings.themeMode}
                onThemeChange={setThemeMode}
                breathPatternId={settings.breathPatternId}
                onBreathPatternChange={setBreathPatternId}
              />
            </ScrollView>
          </View>
        </Animated.View>

        <TabBar active={tab} onChange={setTab} />

        {/* Mount modals only when open to avoid holding idle animated nodes in memory. */}
        {breathingOpen ? (
          <BreathingModal
            visible={breathingOpen}
            patternId={settings.breathPatternId}
            onSelectPattern={setBreathPatternId}
            onClose={handleBreathingClose}
          />
        ) : null}

        {firstCheckInOpen ? (
          <AssessmentModal
            visible={firstCheckInOpen}
            initialAnswers={
              pendingName
                ? { ...(settings.assessment ?? {}), name: settings.assessment?.name || pendingName }
                : settings.assessment
            }
            cancelLabel="Skip for now"
            onSave={handleFirstCheckInSave}
            onClose={handleFirstCheckInSkip}
          />
        ) : null}
      </SafeAreaView>
    </ThemeContext.Provider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  tabContainer: {
    flex: 1,
  },
  tabPane: {
    flex: 1,
  },
  hidden: {
    display: "none",
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: theme.spacing.lg,
    paddingBottom: 24,
  },
  challengesContent: {
    flexGrow: 1,
    paddingHorizontal: theme.spacing.lg,
    paddingTop: theme.spacing.sm,
    paddingBottom: theme.spacing.sm,
  },
  statsAnchor: {
    marginTop: "auto",
  },
});

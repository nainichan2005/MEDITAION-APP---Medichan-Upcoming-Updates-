import { useCallback, useEffect, useRef, useState } from "react";
import { Alert, AppState } from "react-native";
import type { AssessmentAnswers } from "../constants/assessment";
import type { BreathPatternId, Settings, Stats } from "../types/meditation";
import type { Profile } from "../utils/challenges";
import {
  DEFAULT_SETTINGS,
  EMPTY_STATS,
  addToHistory,
  getMsUntilNextMidnight,
  localDateKey,
  rolloverStats,
  yesterdayKey,
} from "../utils/stats";
import {
  clearLegacyStorage,
  loadPersistedState,
  persistSettings,
  persistStats,
} from "../utils/storage";

const SAVE_DEBOUNCE_MS = 350;

export function useMeditationState() {
  const [hydrated, setHydrated] = useState(false);
  const [stats, setStats] = useState<Stats>(EMPTY_STATS);
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);

  const canSaveRef = useRef(true);
  const statsTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const settingsTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const prevStatsRef = useRef<Stats | null>(null);
  const prevSettingsRef = useRef<Settings | null>(null);
  const latestStatsRef = useRef<Stats>(stats);
  const latestSettingsRef = useRef<Settings>(settings);
  latestStatsRef.current = stats;
  latestSettingsRef.current = settings;

  /* ---- Initial load + legacy migration ---- */
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const loaded = await loadPersistedState();
        if (!active) return;
        prevStatsRef.current = loaded.stats;
        prevSettingsRef.current = loaded.settings;
        setStats(loaded.stats);
        setSettings(loaded.settings);
      } catch {
        if (!active) return;
        canSaveRef.current = false;
        Alert.alert(
          "Couldn't load your progress",
          "Changes won't be saved for now. Restart the app to try again."
        );
      } finally {
        if (active) setHydrated(true);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  /* ---- Debounced split-key persistence for stats ---- */
  useEffect(() => {
    if (!hydrated || !canSaveRef.current) return;
    if (prevStatsRef.current === stats) return;
    prevStatsRef.current = stats;

    if (statsTimerRef.current) clearTimeout(statsTimerRef.current);
    statsTimerRef.current = setTimeout(() => {
      persistStats(stats)
        .then(() => clearLegacyStorage().catch(() => {}))
        .catch(() => {});
    }, SAVE_DEBOUNCE_MS);
  }, [stats, hydrated]);

  /* ---- Debounced split-key persistence for settings ---- */
  useEffect(() => {
    if (!hydrated || !canSaveRef.current) return;
    if (prevSettingsRef.current === settings) return;
    prevSettingsRef.current = settings;

    if (settingsTimerRef.current) clearTimeout(settingsTimerRef.current);
    settingsTimerRef.current = setTimeout(() => {
      persistSettings(settings).catch(() => {});
    }, SAVE_DEBOUNCE_MS);
  }, [settings, hydrated]);

  /* ---- Flush pending debounced writes immediately when app leaves foreground ---- */
  useEffect(() => {
    const flushWrites = () => {
      if (!canSaveRef.current) return;
      if (statsTimerRef.current) {
        clearTimeout(statsTimerRef.current);
        statsTimerRef.current = null;
        persistStats(latestStatsRef.current)
          .then(() => clearLegacyStorage().catch(() => {}))
          .catch(() => {});
      }
      if (settingsTimerRef.current) {
        clearTimeout(settingsTimerRef.current);
        settingsTimerRef.current = null;
        persistSettings(latestSettingsRef.current).catch(() => {});
      }
    };

    const sub = AppState.addEventListener("change", (state) => {
      if (state === "background" || state === "inactive") {
        flushWrites();
      }
    });

    return () => {
      sub.remove();
      flushWrites();
    };
  }, []);

  /* ---- Zero-polling rollover: wake up once at local midnight + on foreground ---- */
  useEffect(() => {
    let midnightTimer: ReturnType<typeof setTimeout> | null = null;
    const scheduleMidnight = () => {
      if (midnightTimer) clearTimeout(midnightTimer);
      midnightTimer = setTimeout(() => {
        setStats(rolloverStats);
        scheduleMidnight();
      }, getMsUntilNextMidnight());
    };

    scheduleMidnight();
    const sub = AppState.addEventListener("change", (state) => {
      if (state === "active") {
        setStats(rolloverStats);
        scheduleMidnight();
      }
    });

    return () => {
      if (midnightTimer) clearTimeout(midnightTimer);
      sub.remove();
    };
  }, []);

  /* ---- Actions ---- */
  const recordSession = useCallback((minutes: number) => {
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
        history: addToHistory(s.history, today, { minutes, sessions: 1 }),
      };
    });
  }, []);

  const recordBreathCycles = useCallback((cycles: number) => {
    if (cycles <= 0) return;
    setStats((prev) => {
      const s = rolloverStats(prev);
      const today = localDateKey();
      return {
        ...s,
        breathCyclesToday: s.breathCyclesToday + cycles,
        history: addToHistory(s.history, today, { breathCycles: cycles }),
      };
    });
  }, []);

  const toggleLesson = useCallback((lessonId: string) => {
    setStats((prev) => {
      const exists = prev.completedLessons.includes(lessonId);
      return {
        ...prev,
        completedLessons: exists
          ? prev.completedLessons.filter((id) => id !== lessonId)
          : [...prev.completedLessons, lessonId],
      };
    });
  }, []);

  const toggleChallenge = useCallback((id: string) => {
    setStats((prev) => {
      const s = rolloverStats(prev);
      const exists = s.challengesDone.includes(id);
      return {
        ...s,
        challengesDone: exists
          ? s.challengesDone.filter((x) => x !== id)
          : [...s.challengesDone, id],
      };
    });
  }, []);

  const resetAllStats = useCallback(() => {
    canSaveRef.current = true;
    setStats({ ...EMPTY_STATS, date: localDateKey() });
  }, []);

  const setActiveSessionId = useCallback((activeSessionId: string) => {
    setSettings((prev) => ({ ...prev, activeSessionId }));
  }, []);

  const setThemeMode = useCallback((themeMode: Settings["themeMode"]) => {
    setSettings((prev) => ({ ...prev, themeMode }));
  }, []);

  const setVibrationEnabled = useCallback((vibrationEnabled: boolean) => {
    setSettings((prev) => ({ ...prev, vibrationEnabled }));
  }, []);

  const setBreathPatternId = useCallback((breathPatternId: BreathPatternId) => {
    setSettings((prev) => ({ ...prev, breathPatternId }));
  }, []);

  const setProfile = useCallback((profile: Profile | null) => {
    setSettings((prev) => ({ ...prev, profile }));
  }, []);

  const setAssessment = useCallback((assessment: AssessmentAnswers | null) => {
    setSettings((prev) => ({ ...prev, assessment }));
  }, []);

  const markEntered = useCallback(() => {
    setSettings((prev) => ({ ...prev, hasEntered: true }));
  }, []);

  const logout = useCallback(() => {
    setSettings((prev) => ({ ...prev, hasEntered: false }));
  }, []);

  return {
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
    setProfile,
    setAssessment,
    markEntered,
    logout,
  };
}

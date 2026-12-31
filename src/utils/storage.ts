import AsyncStorage from "@react-native-async-storage/async-storage";
import { STORAGE_KEYS } from "../constants/data";
import type { Settings, Stats } from "../types/meditation";
import { migrateChallengeIds } from "./challenges";
import { DEFAULT_SETTINGS, EMPTY_STATS, pruneHistory, rolloverStats } from "./stats";

export type LoadedState = {
  stats: Stats;
  settings: Settings;
};

/**
 * Loads split v2 keys (`stats`, `settings`) in one parallel multiGet.
 * Transparently migrates legacy `medichan:v1` data and old title-based challenge IDs.
 */
export async function loadPersistedState(): Promise<LoadedState> {
  const entries = await AsyncStorage.multiGet([
    STORAGE_KEYS.stats,
    STORAGE_KEYS.settings,
    STORAGE_KEYS.legacy,
  ]);
  const rawStats = entries[0]?.[1];
  const rawSettings = entries[1]?.[1];
  const rawLegacy = entries[2]?.[1];

  let parsedStats: Partial<Stats> | undefined;
  let parsedSettings: Partial<Settings> | undefined;

  if (rawStats || rawSettings) {
    if (rawStats) parsedStats = JSON.parse(rawStats) as Partial<Stats>;
    if (rawSettings) parsedSettings = JSON.parse(rawSettings) as Partial<Settings>;
  } else if (rawLegacy) {
    const legacy = JSON.parse(rawLegacy) as {
      stats?: Partial<Stats>;
      settings?: Partial<Settings>;
    };
    parsedStats = legacy.stats;
    parsedSettings = legacy.settings;
  }

  const mergedStats: Stats = {
    ...EMPTY_STATS,
    ...parsedStats,
    completedLessons: Array.isArray(parsedStats?.completedLessons)
      ? parsedStats.completedLessons
      : [],
    challengesDone: Array.isArray(parsedStats?.challengesDone)
      ? migrateChallengeIds(parsedStats.challengesDone)
      : [],
    history:
      parsedStats?.history && typeof parsedStats.history === "object"
        ? pruneHistory(parsedStats.history)
        : {},
  };

  const mergedSettings: Settings = {
    ...DEFAULT_SETTINGS,
    ...parsedSettings,
  };

  return {
    stats: rolloverStats(mergedStats),
    settings: mergedSettings,
  };
}

export async function persistStats(stats: Stats): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEYS.stats, JSON.stringify(stats));
}

export async function persistSettings(settings: Settings): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));
}

export async function clearLegacyStorage(): Promise<void> {
  await AsyncStorage.removeItem(STORAGE_KEYS.legacy);
}

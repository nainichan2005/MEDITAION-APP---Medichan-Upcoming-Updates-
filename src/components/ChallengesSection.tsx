import { useCallback, useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useColors } from "../constants/colors";
import { theme } from "../constants/theme";
import type { Stats } from "../types/meditation";
import { DEFAULT_PROFILE, buildChallenges, type Challenge, type Profile } from "../utils/challenges";
import { smoothLayout } from "../utils/motion";
import Hero from "./Hero";
import PillButton from "./PillButton";
import ProgressBar from "./ProgressBar";

const FILTERS = ["All", "To do", "Done"] as const;

export default function ChallengesSection({
  profile,
  stats,
  onToggle,
  onStartBreathing,
  onOpenTimer,
}: {
  profile: Profile | null;
  stats: Stats;
  onToggle: (id: string) => void;
  onStartBreathing: () => void;
  onOpenTimer: () => void;
}) {
  const colors = useColors();
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All");

  const activeProfile = profile ?? DEFAULT_PROFILE;
  const doneSet = useMemo(() => new Set(stats.challengesDone), [stats.challengesDone]);

  const all = useMemo(
    () => buildChallenges(activeProfile, stats, doneSet),
    [activeProfile, stats, doneSet]
  );

  const done = useMemo(
    () => all.reduce((acc, c) => (c.progress >= 1 ? acc + 1 : acc), 0),
    [all]
  );

  const shown = useMemo(
    () =>
      all.filter((c) => filter === "All" || (filter === "Done") === (c.progress >= 1)),
    [all, filter]
  );

  const handleAction = useCallback(
    (c: Challenge) => {
      if (c.kind === "breath") onStartBreathing();
      else if (c.kind === "timer") onOpenTimer();
      else {
        smoothLayout(200);
        onToggle(c.id);
      }
    },
    [onStartBreathing, onOpenTimer, onToggle]
  );

  const remaining = all.length - done;

  return (
    <View style={styles.container}>
      <Hero
        title="Challenges"
        done={done}
        total={all.length}
        note={
          remaining === 0
            ? "All done for today. Nice work."
            : `${remaining} left for today · tap a challenge to complete it`
        }
      />

      <View style={styles.filterRow}>
        {FILTERS.map((f) => (
          <PillButton
            key={f}
            label={f}
            active={f === filter}
            onPress={() => {
              smoothLayout(180);
              setFilter(f);
            }}
          />
        ))}
      </View>

      {shown.length === 0 ? (
        <Text style={[styles.emptyText, { color: colors.muted }]}>
          {filter === "Done"
            ? "Nothing finished yet. Pick one to start."
            : "Nothing left to do today."}
        </Text>
      ) : null}

      <View style={styles.listWrap}>
        {shown.map((c) => {
          const complete = c.progress >= 1;
          const hint =
            c.kind === "breath"
              ? complete
                ? "Tap to breathe again"
                : "Tap to start breathing"
              : c.kind === "timer"
              ? "Tap to open the timer"
              : complete
              ? "Tap to undo"
              : "Tap to mark done";
          return (
            <Pressable
              key={c.id}
              onPress={() => handleAction(c)}
              accessibilityRole="button"
              accessibilityState={{ checked: complete }}
              style={({ pressed }) => [
                styles.itemCard,
                {
                  borderColor: complete ? colors.accent2 : colors.border,
                  backgroundColor: colors.panel,
                },
                pressed && styles.pressed,
              ]}
            >
              <View
                style={[
                  styles.badge,
                  { borderColor: complete ? colors.accent2 : colors.accent },
                ]}
              >
                <Text
                  style={[
                    styles.badgeText,
                    { color: complete ? colors.accent2 : colors.accent },
                  ]}
                >
                  {complete ? "✓" : c.kind === "manual" ? "" : "▶"}
                </Text>
              </View>
              <View style={styles.itemBody}>
                <Text style={[styles.itemTitle, { color: colors.text }]}>{c.title}</Text>
                <Text style={[styles.itemHint, { color: colors.muted }]}>{hint}</Text>
                {c.kind !== "manual" ? (
                  <View style={styles.progressWrap}>
                    <ProgressBar value={c.progress} />
                  </View>
                ) : null}
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    gap: 12,
    paddingBottom: theme.spacing.md,
  },
  filterRow: {
    flexDirection: "row",
    gap: 10,
  },
  listWrap: {
    gap: 10,
  },
  emptyText: {
    textAlign: "center",
    marginVertical: theme.spacing.lg,
  },
  itemCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: theme.spacing.md,
    borderRadius: theme.radius.lg,
    borderWidth: 1,
  },
  pressed: {
    transform: [{ scale: 0.98 }],
    opacity: 0.9,
  },
  badge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  badgeText: {
    fontWeight: "900",
  },
  itemBody: {
    flex: 1,
  },
  itemTitle: {
    fontWeight: "700",
    fontSize: 15,
  },
  itemHint: {
    fontSize: 12,
    marginTop: 4,
  },
  progressWrap: {
    marginTop: 8,
  },
});

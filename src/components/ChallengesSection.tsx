import { useState } from "react";
import { useColors } from "../constants/colors";
import { View, Text, Pressable } from "react-native";
import { theme } from "../constants/theme";
import Hero from "./Hero";
import ChallengeFocus from "./ChallengeFocus";
import ProgressBar from "./ProgressBar";
import PillButton from "./PillButton";
import Onboarding from "./Onboarding";
import { buildChallenges, type Profile } from "../utils/challenges";
import type { Stats } from "../types/meditation";

const VIEWS = ["Focus", "List"] as const;
const FILTERS = ["All", "To do", "Done"] as const;

export default function ChallengesSection({
  profile,
  stats,
  onSaveProfile,
  onToggle,
  onStartBreathing,
  onOpenTimer,
}: {
  profile: Profile | null;
  stats: Stats;
  onSaveProfile: (profile: Profile | null) => void;
  onToggle: (id: string) => void;
  onStartBreathing: () => void;
  onOpenTimer: () => void;
}) {
  const colors = useColors();
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All");

  const [view, setView] = useState<(typeof VIEWS)[number]>("Focus");

  if (!profile) return <Onboarding onDone={onSaveProfile} />;

  const all = buildChallenges(profile, stats);
  const done = all.filter((c) => c.progress >= 1).length;
  const shown = all.filter((c) => filter === "All" || (filter === "Done") === c.progress >= 1);

  return (
    <View style={{ flexGrow: 1, gap: 12, paddingBottom: theme.spacing.sm }}>
      <Hero
        title="Today's challenges"
        done={done}
        total={all.length}
        note={done === all.length ? "All done for today. Nice work." : `${profile.goal}, ${profile.time} a day`}
      />

      <View style={{ flexDirection: "row", justifyContent: "center", gap: 10 }}>
        {VIEWS.map((v) => (
          <PillButton key={v} label={v} active={v === view} onPress={() => setView(v)} />
        ))}
      </View>

      {view === "Focus" ? (
        <ChallengeFocus
          challenges={all}
          onAction={(c) => (c.kind === "breath" ? onStartBreathing() : c.kind === "timer" ? onOpenTimer() : onToggle(c.id))}
        />
      ) : (
        <>
          <View style={{ flexDirection: "row", gap: 10 }}>
            {FILTERS.map((f) => (
              <PillButton key={f} label={f} active={f === filter} onPress={() => setFilter(f)} />
            ))}
          </View>

          {shown.length === 0 ? (
            <Text style={{ color: colors.muted, textAlign: "center", marginVertical: theme.spacing.lg }}>
              {filter === "Done" ? "Nothing finished yet. Pick one to start." : "Nothing left to do today."}
            </Text>
          ) : null}

          {shown.map((c) => {
            const complete = c.progress >= 1;
            const hint =
              c.kind === "breath"
                ? complete ? "Tap to breathe again" : "Tap to start breathing"
                : c.kind === "timer"
                ? "Tap to open the timer"
                : complete ? "Tap to undo" : "Tap to mark done";
            return (
              <Pressable
                key={c.id}
                onPress={c.kind === "breath" ? onStartBreathing : c.kind === "timer" ? onOpenTimer : () => onToggle(c.id)}
                accessibilityRole="button"
                style={({ pressed }) => ({
                  flexGrow: 1,
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 14,
                  padding: theme.spacing.md,
                  borderRadius: theme.radius,
                  borderWidth: 1,
                  borderColor: complete ? colors.accent2 : colors.border,
                  backgroundColor: colors.panel,
                  transform: [{ scale: pressed ? 0.97 : 1 }],
                })}
              >
                <View
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 18,
                    borderWidth: 2,
                    borderColor: complete ? colors.accent2 : colors.accent,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Text style={{ color: complete ? colors.accent2 : colors.accent, fontWeight: "900" }}>
                    {complete ? "✓" : c.kind === "manual" ? "" : "▶"}
                  </Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: colors.text, fontWeight: "700", fontSize: 15 }}>{c.title}</Text>
                  <Text style={{ color: colors.muted, fontSize: 12, marginTop: 4 }}>{hint}</Text>
                  {c.kind !== "manual" ? (
                    <View style={{ marginTop: 8 }}>
                      <ProgressBar value={c.progress} />
                    </View>
                  ) : null}
                </View>
              </Pressable>
            );
          })}
        </>
      )}

      <PillButton label="Change my answers" onPress={() => onSaveProfile(null)} />
    </View>
  );
}

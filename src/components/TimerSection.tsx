import { useColors } from "../constants/colors";
import { View, Text, Pressable, useWindowDimensions } from "react-native";
import { theme } from "../constants/theme";
import Panel from "./Panel";
import SectionTitle from "./SectionTitle";
import type { useCountdown } from "../hooks/useCountdown";

export default function TimerSection({ timer, minutes }: {
  timer: ReturnType<typeof useCountdown>;
  minutes: number;
}) {
  const colors = useColors();
  const { width } = useWindowDimensions();
  const size = Math.min(width - 96, 300);

  const onPrimaryPress = () => {
    if (timer.status === "running") timer.pause();
    else timer.start();
  };
  const primaryLabel =
    timer.status === "running" ? "Pause" : timer.status === "paused" ? "Resume" : timer.status === "done" ? "Start again" : "Start";

  return (
    <Panel>
      <SectionTitle title="Timer" subtitle="Duration is set from Daily Session" />

      <Pressable
        onPress={onPrimaryPress}
        accessibilityRole="button"
        accessibilityLabel={`${primaryLabel} timer, ${timer.display} left`}
        style={({ pressed }) => ({
          alignSelf: "center",
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth: 4,
          borderColor: colors.accent,
          overflow: "hidden",
          alignItems: "center",
          justifyContent: "center",
          marginVertical: theme.spacing.md,
          transform: [{ scale: pressed ? 0.96 : 1 }],
        })}
      >
        <View
          style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: `${timer.progress * 100}%`, backgroundColor: colors.accentSoft }}
        />
        <Text style={{ color: colors.text, fontSize: 56, fontWeight: "900" }}>{timer.display}</Text>
        <Text style={{ color: colors.muted, marginTop: 6, fontSize: 13 }}>
          {timer.status === "running"
            ? "Stay with your breath"
            : timer.status === "paused"
            ? "Paused"
            : timer.status === "done"
            ? "Session complete"
            : `Set to ${minutes} minutes`}
        </Text>
        <Text style={{ color: colors.accent, marginTop: 10, fontWeight: "700" }}>Tap to {primaryLabel.toLowerCase()}</Text>
      </Pressable>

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
              borderColor: colors.border,
              backgroundColor: colors.card,
              opacity: pressed ? 0.9 : 1,
            },
          ]}
        >
          <Text style={{ textAlign: "center", color: colors.text, fontWeight: "700" }}>Reset</Text>
        </Pressable>

        <Pressable
          onPress={onPrimaryPress}
          style={({ pressed }) => [
            {
              flex: 1,
              borderRadius: 12,
              paddingVertical: 12,
              borderWidth: 1,
              borderColor: colors.accent,
              backgroundColor: pressed ? colors.accentSoft : colors.accentSoft,
            },
          ]}
        >
          <Text style={{ textAlign: "center", color: colors.accent, fontWeight: "700" }}>
            {primaryLabel}
          </Text>
        </Pressable>
      </View>
    </Panel>
  );
}

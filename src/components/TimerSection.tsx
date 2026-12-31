import { useEffect, useMemo, useRef } from "react";
import { Animated, Easing, Pressable, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { useColors } from "../constants/colors";
import { theme } from "../constants/theme";
import type { useCountdown } from "../hooks/useCountdown";
import Panel from "./Panel";
import SectionTitle from "./SectionTitle";

export default function TimerSection({
  timer,
  minutes,
}: {
  timer: ReturnType<typeof useCountdown>;
  minutes: number;
}) {
  const colors = useColors();
  const { width } = useWindowDimensions();
  const size = Math.min(width - 96, 290);
  const progressAnim = useRef(new Animated.Value(timer.progress)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  // GPU-composited scaleY fill avoids triggering layout passes on every tick.
  useEffect(() => {
    Animated.timing(progressAnim, {
      toValue: timer.progress,
      duration: 300,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    }).start();
  }, [timer.progress, progressAnim]);

  // Subtle calm pulse ring while a session is actively running.
  useEffect(() => {
    if (timer.status !== "running") {
      pulseAnim.stopAnimation();
      Animated.timing(pulseAnim, {
        toValue: 1,
        duration: 240,
        useNativeDriver: true,
      }).start();
      return;
    }

    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.045,
          duration: 2400,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 2400,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [timer.status, pulseAnim]);

  const onPrimaryPress = () => {
    if (timer.status === "running") timer.pause();
    else timer.start();
  };

  const primaryLabel =
    timer.status === "running"
      ? "Pause"
      : timer.status === "paused"
      ? "Resume"
      : timer.status === "done"
      ? "Start again"
      : "Start";

  const statusText =
    timer.status === "running"
      ? "Stay with your breath"
      : timer.status === "paused"
      ? "Paused"
      : timer.status === "done"
      ? "Session complete"
      : `Set to ${minutes} minutes`;

  const ringColor = timer.status === "done" ? colors.accent2 : colors.accent;

  const circleStyle = useMemo(
    () => ({
      width: size,
      height: size,
      borderRadius: size / 2,
      borderColor: ringColor,
    }),
    [size, ringColor]
  );

  const haloStyle = useMemo(
    () => ({
      width: size + 16,
      height: size + 16,
      borderRadius: (size + 16) / 2,
      borderColor: ringColor,
      opacity: timer.status === "running" ? 0.28 : 0,
      transform: [{ scale: pulseAnim }],
    }),
    [size, ringColor, timer.status, pulseAnim]
  );

  return (
    <Panel>
      <SectionTitle title="Timer" subtitle="Duration is set from Daily Session" />

      <View style={styles.orbContainer}>
        <Animated.View pointerEvents="none" style={[styles.pulseRing, haloStyle]} />
        <Pressable
          onPress={onPrimaryPress}
          accessibilityRole="button"
          accessibilityLabel={`${primaryLabel} timer, ${timer.display} left`}
          style={({ pressed }) => [
            styles.circle,
            circleStyle,
            pressed && styles.circlePressed,
          ]}
        >
          <Animated.View
            pointerEvents="none"
            style={[
              styles.fill,
              {
                backgroundColor: colors.accentSoft,
                transform: [{ scaleY: progressAnim }],
                transformOrigin: "center bottom",
              },
            ]}
          />
          <Text style={[styles.time, { color: colors.text }]}>{timer.display}</Text>
          <Text style={[styles.status, { color: colors.muted }]}>{statusText}</Text>
          <Text style={[styles.cta, { color: ringColor }]}>
            Tap to {primaryLabel.toLowerCase()}
          </Text>
        </Pressable>
      </View>

      <View style={styles.actions}>
        <Pressable
          onPress={timer.reset}
          accessibilityRole="button"
          accessibilityLabel="Reset timer"
          style={({ pressed }) => [
            styles.actionButton,
            { borderColor: colors.border, backgroundColor: colors.card },
            pressed && styles.buttonPressed,
          ]}
        >
          <Text style={[styles.actionLabel, { color: colors.text }]}>Reset</Text>
        </Pressable>

        <Pressable
          onPress={onPrimaryPress}
          accessibilityRole="button"
          accessibilityLabel={`${primaryLabel} timer`}
          style={({ pressed }) => [
            styles.actionButton,
            {
              borderColor: ringColor,
              backgroundColor: pressed ? ringColor : colors.accentSoft,
            },
          ]}
        >
          {({ pressed }) => (
            <Text
              style={[
                styles.actionLabel,
                { color: pressed ? colors.bg : ringColor },
              ]}
            >
              {primaryLabel}
            </Text>
          )}
        </Pressable>
      </View>
    </Panel>
  );
}

const styles = StyleSheet.create({
  orbContainer: {
    alignItems: "center",
    justifyContent: "center",
    marginVertical: theme.spacing.md,
  },
  pulseRing: {
    position: "absolute",
    borderWidth: 2,
  },
  circle: {
    alignSelf: "center",
    borderWidth: 3.5,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },
  circlePressed: {
    transform: [{ scale: 0.97 }],
  },
  fill: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  time: {
    fontSize: 54,
    fontWeight: "900",
    fontVariant: ["tabular-nums"],
    letterSpacing: 1,
  },
  status: {
    marginTop: 6,
    fontSize: 13,
  },
  cta: {
    marginTop: 10,
    fontWeight: "700",
    fontSize: 13,
  },
  actions: {
    flexDirection: "row",
    gap: 10,
  },
  actionButton: {
    flex: 1,
    borderRadius: theme.radius.sm + 2,
    paddingVertical: 12,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  buttonPressed: {
    opacity: 0.78,
    transform: [{ scale: 0.98 }],
  },
  actionLabel: {
    fontWeight: "700",
    fontSize: 14,
  },
});

import { useEffect, useRef, useState } from "react";
import { Animated, Easing, Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { useColors } from "../constants/colors";
import { BREATH_PATTERN_BY_ID, BREATH_PATTERNS } from "../constants/data";
import { theme } from "../constants/theme";
import type { BreathPatternId } from "../types/meditation";
import PillButton from "./PillButton";

export default function BreathingModal({
  visible,
  patternId,
  onSelectPattern,
  onClose,
}: {
  visible: boolean;
  patternId: BreathPatternId;
  onSelectPattern: (id: BreathPatternId) => void;
  onClose: (completedCycles: number) => void;
}) {
  const colors = useColors();
  const pattern = BREATH_PATTERN_BY_ID.get(patternId) ?? BREATH_PATTERNS[0];

  const scale = useRef(new Animated.Value(1)).current;
  const haloScale = useRef(new Animated.Value(1)).current;
  const haloOpacity = useRef(new Animated.Value(0.35)).current;

  const cyclesRef = useRef(0);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  const [cycles, setCycles] = useState(0);
  const [phaseLabel, setPhaseLabel] = useState(pattern.phases[0].label);

  useEffect(() => {
    if (!visible) return;
    let cancelled = false;
    cyclesRef.current = 0;
    setCycles(0);
    scale.setValue(1);
    haloScale.setValue(1);
    haloOpacity.setValue(0.35);

    const runPhase = (phaseIndex: number) => {
      if (cancelled) return;
      const spec = pattern.phases[phaseIndex];
      setPhaseLabel(spec.label);

      const isExpanding = spec.targetScale > 1;
      Animated.parallel([
        Animated.timing(scale, {
          toValue: spec.targetScale,
          duration: spec.durationMs,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(haloScale, {
          toValue: isExpanding ? spec.targetScale * 1.18 : 1.05,
          duration: spec.durationMs,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(haloOpacity, {
          toValue: isExpanding ? 0.16 : 0.35,
          duration: spec.durationMs,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ]).start(({ finished }) => {
        if (!finished || cancelled) return;

        const nextPhase = phaseIndex + 1;
        if (nextPhase < pattern.phases.length) {
          runPhase(nextPhase);
          return;
        }

        cyclesRef.current += 1;
        setCycles(cyclesRef.current);
        if (cyclesRef.current >= pattern.targetCycles) {
          onCloseRef.current(cyclesRef.current);
          return;
        }
        runPhase(0);
      });
    };

    runPhase(0);
    return () => {
      cancelled = true;
      scale.stopAnimation();
      haloScale.stopAnimation();
      haloOpacity.stopAnimation();
    };
  }, [visible, pattern, scale, haloScale, haloOpacity]);

  return (
    <Modal
      visible={visible}
      animationType="fade"
      onRequestClose={() => onCloseRef.current(cyclesRef.current)}
    >
      <View style={[styles.container, { backgroundColor: colors.bg }]}>
        <View style={styles.patternRow}>
          {BREATH_PATTERNS.map((p) => (
            <PillButton
              key={p.id}
              label={p.name}
              active={p.id === pattern.id}
              onPress={() => onSelectPattern(p.id)}
            />
          ))}
        </View>
        <Text style={[styles.patternHint, { color: colors.muted }]}>{pattern.subtitle}</Text>

        <Text style={[styles.cycleText, { color: colors.muted }]}>
          Cycle {Math.min(cycles + 1, pattern.targetCycles)} of {pattern.targetCycles}
        </Text>

        <View style={styles.orbWrap}>
          <Animated.View
            style={[
              styles.halo,
              {
                backgroundColor: colors.accentSoft,
                opacity: haloOpacity,
                transform: [{ scale: haloScale }],
              },
            ]}
          />
          <Animated.View
            style={[
              styles.orb,
              {
                backgroundColor: colors.accentSoft,
                borderColor: colors.accent,
                transform: [{ scale }],
              },
            ]}
          />
        </View>

        <Text style={[styles.phaseText, { color: colors.text }]}>{phaseLabel}</Text>

        <Pressable
          onPress={() => onCloseRef.current(cyclesRef.current)}
          accessibilityRole="button"
          accessibilityLabel="End breathing exercise"
          style={({ pressed }) => [
            styles.endButton,
            { borderColor: colors.border, backgroundColor: colors.card },
            pressed && styles.pressed,
          ]}
        >
          <Text style={[styles.endLabel, { color: colors.text }]}>End</Text>
        </Pressable>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: theme.spacing.lg,
  },
  patternRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 8,
  },
  patternHint: {
    marginTop: 8,
    fontSize: 12,
    letterSpacing: 0.4,
  },
  cycleText: {
    fontSize: 13,
    marginTop: 28,
    marginBottom: 48,
    fontVariant: ["tabular-nums"],
  },
  orbWrap: {
    width: 140,
    height: 140,
    alignItems: "center",
    justifyContent: "center",
  },
  halo: {
    position: "absolute",
    width: 136,
    height: 136,
    borderRadius: 68,
  },
  orb: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 2,
  },
  phaseText: {
    fontSize: 26,
    fontWeight: "800",
    marginTop: 72,
    letterSpacing: 0.2,
  },
  endButton: {
    marginTop: 44,
    paddingVertical: 12,
    paddingHorizontal: 32,
    borderRadius: theme.radius.md,
    borderWidth: 1,
  },
  endLabel: {
    fontWeight: "700",
    fontSize: 14,
  },
  pressed: {
    opacity: 0.75,
    transform: [{ scale: 0.97 }],
  },
});

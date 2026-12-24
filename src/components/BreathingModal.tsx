import { useColors } from "../constants/colors";
import { useEffect, useRef, useState } from "react";
import { View, Text, Pressable, Modal, Animated, Easing } from "react-native";
import { BREATH_PHASE_MS, BREATH_TARGET_CYCLES } from "../constants/data";

export default function BreathingModal({
  visible,
  onClose,
}: {
  visible: boolean;
  onClose: (completedCycles: number) => void;
}) {
  const colors = useColors();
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
      <View style={{ flex: 1, backgroundColor: colors.bg, alignItems: "center", justifyContent: "center" }}>
        <Text style={{ color: colors.muted, fontSize: 13, marginBottom: 56 }}>
          Cycle {Math.min(cycles + 1, BREATH_TARGET_CYCLES)} of {BREATH_TARGET_CYCLES}
        </Text>

        <Animated.View
          style={{
            width: 120,
            height: 120,
            borderRadius: 60,
            backgroundColor: colors.accentSoft,
            borderWidth: 2,
            borderColor: colors.accent,
            transform: [{ scale }],
          }}
        />

        <Text style={{ color: colors.text, fontSize: 24, fontWeight: "800", marginTop: 72 }}>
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
            borderColor: colors.border,
          }}
        >
          <Text style={{ color: colors.text, fontWeight: "700" }}>End</Text>
        </Pressable>
      </View>
    </Modal>
  );
}

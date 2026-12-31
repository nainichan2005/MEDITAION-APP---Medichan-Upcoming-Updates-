import { useEffect, useRef } from "react";
import { Animated, StyleSheet, View } from "react-native";
import { useColors } from "../constants/colors";
import { theme } from "../constants/theme";

/**
 * GPU-composited progress bar using scaleX (no layout pass on progress updates).
 */
export default function ProgressBar({ value, color }: { value: number; color?: string }) {
  const colors = useColors();
  const clamped = Math.min(1, Math.max(0, Number.isFinite(value) ? value : 0));
  const anim = useRef(new Animated.Value(clamped)).current;

  useEffect(() => {
    Animated.timing(anim, {
      toValue: clamped,
      duration: 260,
      useNativeDriver: true,
    }).start();
  }, [clamped, anim]);

  const fillColor = color ?? (clamped >= 1 ? colors.accent2 : colors.accent);

  return (
    <View style={[styles.track, { backgroundColor: colors.card }]}>
      <Animated.View
        style={[
          styles.fill,
          {
            backgroundColor: fillColor,
            transform: [{ scaleX: anim }],
            transformOrigin: "left center",
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    height: 10,
    borderRadius: theme.radius.pill,
    overflow: "hidden",
    width: "100%",
  },
  fill: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    borderRadius: theme.radius.pill,
  },
});

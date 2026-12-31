import { useMemo } from "react";
import { Pressable, StyleSheet, Text } from "react-native";
import { useColors } from "../constants/colors";
import { theme } from "../constants/theme";

export default function PillButton({
  label,
  active = false,
  disabled = false,
  onPress,
}: {
  label: string;
  active?: boolean;
  disabled?: boolean;
  onPress: () => void;
}) {
  const colors = useColors();
  const dynamic = useMemo(
    () => ({
      container: {
        backgroundColor: active ? colors.accentSoft : colors.card,
        borderColor: active ? colors.accent : colors.border,
        opacity: disabled && !active ? 0.45 : 1,
      },
      text: {
        color: active ? colors.accent : colors.text,
      },
    }),
    [active, disabled, colors]
  );

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ selected: active, disabled }}
      style={({ pressed }) => [
        styles.pill,
        dynamic.container,
        pressed && !disabled && styles.pressed,
      ]}
    >
      <Text style={[styles.label, dynamic.text]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pill: {
    paddingVertical: 9,
    paddingHorizontal: 14,
    borderRadius: theme.radius.pill,
    borderWidth: 1,
  },
  pressed: {
    transform: [{ scale: 0.97 }],
    opacity: 0.85,
  },
  label: {
    fontWeight: "600",
    fontSize: 12,
    letterSpacing: 0.2,
  },
});

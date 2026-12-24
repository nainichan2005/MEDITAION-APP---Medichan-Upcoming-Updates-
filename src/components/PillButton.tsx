import { useColors } from "../constants/colors";
import { Pressable, Text } from "react-native";

export default function PillButton({
  label,
  active,
  disabled,
  onPress,
}: {
  label: string;
  active?: boolean;
  disabled?: boolean;
  onPress: () => void;
}) {
  const colors = useColors();
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        {
          paddingVertical: 10,
          paddingHorizontal: 12,
          borderRadius: 999,
          backgroundColor: active ? colors.accentSoft : colors.card,
          borderWidth: 1,
          borderColor: active ? colors.accent : colors.border,
          opacity: disabled && !active ? 0.4 : 1,
          transform: [{ scale: pressed ? 0.98 : 1 }],
        },
      ]}
    >
      <Text
        style={{
          color: active ? colors.accent : colors.text,
          fontWeight: "600",
          fontSize: 12,
          letterSpacing: 0.2,
        }}
      >
        {label}
      </Text>
    </Pressable>
  );
}

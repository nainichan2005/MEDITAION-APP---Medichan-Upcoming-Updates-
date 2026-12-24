import { useColors } from "../constants/colors";
import { View, Text, Pressable } from "react-native";
import { theme } from "../constants/theme";

export default function Header({ isDark, onToggleTheme }: { isDark: boolean; onToggleTheme: () => void }) {
  const colors = useColors();
  return (
    <View style={{ flexDirection: "row", alignItems: "center", paddingHorizontal: theme.spacing.lg, paddingVertical: theme.spacing.md }}>
      <View style={{ flex: 1 }}>
        <Text style={{ color: colors.text, fontSize: 24, fontWeight: "800" }}>medichan</Text>
        <Text style={{ color: colors.muted, marginTop: 4, fontSize: 13 }}>Minimal, calm sessions — breathe, focus, reset.</Text>
      </View>
      <Pressable
        onPress={onToggleTheme}
        hitSlop={8}
        accessibilityRole="button"
        accessibilityLabel={isDark ? "Switch to light theme" : "Switch to dark theme"}
        style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: colors.card, alignItems: "center", justifyContent: "center" }}
      >
        <Text style={{ color: colors.text, fontSize: 22 }}>{isDark ? "☀" : "☾"}</Text>
      </Pressable>
    </View>
  );
}

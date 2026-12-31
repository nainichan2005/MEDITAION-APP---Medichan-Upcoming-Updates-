import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { useColors } from "../constants/colors";
import { theme } from "../constants/theme";

export default function Header({
  isDark,
  onToggleTheme,
}: {
  isDark: boolean;
  onToggleTheme: () => void;
}) {
  const colors = useColors();
  return (
    <View style={styles.container}>
      {/* White circular backing keeps the black mark crisp in dark mode. */}
      <Image
        source={require("../../assets/images/splash-icon.png")}
        style={styles.logo}
        accessibilityLabel="Medichan logo"
      />
      <View style={styles.titleBlock}>
        <Text style={[styles.brand, { color: colors.text }]}>medichan</Text>
        <Text style={[styles.tagline, { color: colors.muted }]}>
          Minimal, calm sessions — breathe, focus, reset.
        </Text>
      </View>
      <Pressable
        onPress={onToggleTheme}
        hitSlop={8}
        accessibilityRole="button"
        accessibilityLabel={isDark ? "Switch to light theme" : "Switch to dark theme"}
        style={({ pressed }) => [
          styles.themeBtn,
          { backgroundColor: colors.card, borderColor: colors.border },
          pressed && styles.pressed,
        ]}
      >
        <Text style={[styles.themeIcon, { color: colors.text }]}>{isDark ? "☀" : "☾"}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.md,
  },
  logo: {
    width: 48,
    height: 48,
    marginRight: 10,
    borderRadius: 24,
    backgroundColor: "#FFFFFF",
  },
  titleBlock: {
    flex: 1,
  },
  brand: {
    fontSize: 22,
    fontWeight: "800",
    letterSpacing: 0.4,
  },
  tagline: {
    marginTop: 2,
    fontSize: 12,
  },
  themeBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  themeIcon: {
    fontSize: 19,
  },
  pressed: {
    opacity: 0.72,
    transform: [{ scale: 0.94 }],
  },
});

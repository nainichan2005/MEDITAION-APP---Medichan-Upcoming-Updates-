import { Pressable, StyleSheet, Text, View } from "react-native";
import { useColors, type ThemeMode } from "../constants/colors";
import { BREATH_PATTERNS } from "../constants/data";
import { theme } from "../constants/theme";
import type { BreathPatternId } from "../types/meditation";
import Panel from "./Panel";
import PillButton from "./PillButton";
import SectionTitle from "./SectionTitle";
import SettingRow from "./SettingRow";

const THEME_MODES: readonly { id: ThemeMode; label: string }[] = [
  { id: "system", label: "Match phone" },
  { id: "light", label: "Light" },
  { id: "dark", label: "Dark" },
];

export default function SettingsSection({
  vibrationEnabled,
  onToggleVibration,
  onLogout,
  onReset,
  themeMode,
  onThemeChange,
  breathPatternId,
  onBreathPatternChange,
}: {
  vibrationEnabled: boolean;
  onToggleVibration: (value: boolean) => void;
  onLogout: () => void;
  onReset: () => void;
  themeMode: ThemeMode;
  onThemeChange: (mode: ThemeMode) => void;
  breathPatternId: BreathPatternId;
  onBreathPatternChange: (id: BreathPatternId) => void;
}) {
  const colors = useColors();
  return (
    <View style={styles.container}>
      <Panel>
        <SectionTitle title="Appearance" subtitle="Choose how Medichan looks" />
        <View style={styles.pillRow}>
          {THEME_MODES.map((mode) => (
            <PillButton
              key={mode.id}
              label={mode.label}
              active={mode.id === themeMode}
              onPress={() => onThemeChange(mode.id)}
            />
          ))}
        </View>
      </Panel>

      <Panel>
        <SectionTitle title="Breathing Pace" subtitle="Default cadence for breathing exercises" />
        <View style={styles.pillRow}>
          {BREATH_PATTERNS.map((p) => (
            <PillButton
              key={p.id}
              label={`${p.name} (${p.subtitle})`}
              active={p.id === breathPatternId}
              onPress={() => onBreathPatternChange(p.id)}
            />
          ))}
        </View>
      </Panel>

      <Panel>
        <SectionTitle title="Session & Data" subtitle="Keep it simple" />
        <View style={styles.stack}>
          <SettingRow
            label="Vibrate when finished"
            value={vibrationEnabled}
            onChange={onToggleVibration}
          />
          <Pressable
            onPress={onLogout}
            accessibilityRole="button"
            accessibilityLabel="Log out"
            style={({ pressed }) => [
              styles.resetBtn,
              {
                borderColor: colors.border,
                backgroundColor: colors.card,
              },
              pressed && styles.pressed,
            ]}
          >
            <Text style={[styles.logoutText, { color: colors.text }]}>Log out</Text>
          </Pressable>
          <Pressable
            onPress={onReset}
            accessibilityRole="button"
            accessibilityLabel="Reset all progress"
            style={({ pressed }) => [
              styles.resetBtn,
              {
                borderColor: colors.border,
                backgroundColor: colors.card,
              },
              pressed && styles.pressed,
            ]}
          >
            <Text style={[styles.resetText, { color: colors.danger }]}>Reset progress</Text>
          </Pressable>
        </View>
      </Panel>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 4,
  },
  pillRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  stack: {
    gap: 12,
  },
  resetBtn: {
    borderRadius: theme.radius.sm + 2,
    borderWidth: 1,
    padding: theme.spacing.sm,
    alignItems: "center",
  },
  logoutText: {
    fontWeight: "700",
    fontSize: 14,
  },
  resetText: {
    fontWeight: "700",
    fontSize: 14,
  },
  pressed: {
    opacity: 0.72,
  },
});

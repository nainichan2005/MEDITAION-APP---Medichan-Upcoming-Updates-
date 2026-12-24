import { useColors } from "../constants/colors";
import { View, Text, Pressable } from "react-native";
import { theme } from "../constants/theme";
import Panel from "./Panel";
import SectionTitle from "./SectionTitle";
import SettingRow from "./SettingRow";
import PillButton from "./PillButton";
import type { ThemeMode } from "../constants/colors";

export default function SettingsSection({ vibrationEnabled, onToggleVibration, onReset, themeMode, onThemeChange }: {
  vibrationEnabled: boolean;
  onToggleVibration: (value: boolean) => void;
  onReset: () => void;
  themeMode: ThemeMode;
  onThemeChange: (mode: ThemeMode) => void;
}) {
  const colors = useColors();
  return (
    <Panel>
      <SectionTitle title="Settings" subtitle="Keep it simple" />
      <View style={{ gap: 12 } as any}>
        <View style={{ flexDirection: "row", gap: 10 }}>
          {(["system", "light", "dark"] as const).map((mode) => (
            <PillButton
              key={mode}
              label={{ system: "Match phone", light: "Light", dark: "Dark" }[mode]}
              active={mode === themeMode}
              onPress={() => onThemeChange(mode)}
            />
          ))}
        </View>
        <SettingRow
          label="Vibrate when finished"
          value={vibrationEnabled}
          onChange={onToggleVibration}
        />
        <Pressable
          onPress={onReset}
          style={{
            borderRadius: 12,
            borderWidth: 1,
            borderColor: colors.border,
            backgroundColor: colors.card,
            padding: theme.spacing.sm,
          }}
        >
          <Text style={{ color: colors.muted, fontWeight: "700" }}>Reset progress</Text>
        </Pressable>
      </View>
    </Panel>
  );
}

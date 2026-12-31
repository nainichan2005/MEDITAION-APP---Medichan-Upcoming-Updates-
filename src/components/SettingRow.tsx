import { StyleSheet, Switch, Text, View } from "react-native";
import { useColors } from "../constants/colors";
import { theme } from "../constants/theme";

export default function SettingRow({
  label,
  value,
  onChange,
}: {
  label: string;
  value: boolean;
  onChange: (v: boolean) => void;
}) {
  const colors = useColors();
  return (
    <View
      style={[
        styles.row,
        {
          borderColor: colors.border,
          backgroundColor: colors.card,
        },
      ]}
    >
      <Text style={[styles.label, { color: colors.text }]}>{label}</Text>
      <Switch
        trackColor={{ false: colors.border, true: colors.accent }}
        value={value}
        onValueChange={onChange}
        accessibilityLabel={label}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    borderRadius: theme.radius.sm + 2,
    borderWidth: 1,
    padding: theme.spacing.sm,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  label: {
    fontWeight: "700",
    fontSize: 14,
  },
});

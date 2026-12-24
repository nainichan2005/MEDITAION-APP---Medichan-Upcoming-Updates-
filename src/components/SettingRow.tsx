import { useColors } from "../constants/colors";
import { View, Text, Switch } from "react-native";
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
      style={{
        borderRadius: 12,
        borderWidth: 1,
        borderColor: colors.border,
        backgroundColor: colors.card,
        padding: theme.spacing.sm,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
      }}
    >
      <Text style={{ color: colors.text, fontWeight: "700" }}>{label}</Text>
      <Switch trackColor={{ false: colors.border, true: colors.accent }} value={value} onValueChange={onChange} />
    </View>
  );
}

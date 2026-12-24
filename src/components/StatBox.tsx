import { useColors } from "../constants/colors";
import { View, Text } from "react-native";
import { theme } from "../constants/theme";

export default function StatBox({ label, value }: { label: string; value: string | number }) {
  const colors = useColors();
  return (
    <View
      style={{
        flex: 1,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: colors.border,
        backgroundColor: colors.card,
        padding: theme.spacing.sm,
        alignItems: "center",
      }}
    >
      <Text style={{ color: colors.text, fontSize: 20, fontWeight: "800" }}>{value}</Text>
      <Text style={{ color: colors.muted, fontSize: 11, marginTop: 4 }}>{label}</Text>
    </View>
  );
}

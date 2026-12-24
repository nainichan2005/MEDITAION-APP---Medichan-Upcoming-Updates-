import { useColors } from "../constants/colors";
import { View, Text } from "react-native";
import { theme } from "../constants/theme";

export default function SectionTitle({ title, subtitle }: { title: string; subtitle?: string }) {
  const colors = useColors();
  return (
    <View style={{ marginBottom: theme.spacing.sm }}>
      <Text style={{ color: colors.text, fontSize: 16, fontWeight: "600" }}>{title}</Text>
      {subtitle ? (
        <Text style={{ color: colors.muted, marginTop: 4, fontSize: 12 }}>{subtitle}</Text>
      ) : null}
    </View>
  );
}

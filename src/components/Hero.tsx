import { View, Text } from "react-native";
import { theme } from "../constants/theme";
import { useColors } from "../constants/colors";
import ProgressBar from "./ProgressBar";

export default function Hero({ title, done, total, note }: { title: string; done: number; total: number; note: string }) {
  const colors = useColors();
  return (
    <View style={{ backgroundColor: colors.accentSoft, borderRadius: theme.radius, padding: theme.spacing.lg }}>
      <Text style={{ color: colors.text, fontSize: 18, fontWeight: "700" }}>{title}</Text>
      <Text style={{ color: colors.text, fontSize: 44, fontWeight: "900", marginVertical: theme.spacing.xs }}>
        {done}/{total}
      </Text>
      <ProgressBar value={total ? done / total : 0} />
      <Text style={{ color: colors.muted, marginTop: theme.spacing.sm, fontSize: 13 }}>{note}</Text>
    </View>
  );
}

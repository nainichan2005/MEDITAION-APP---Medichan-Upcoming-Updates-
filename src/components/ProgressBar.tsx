import { useColors } from "../constants/colors";
import { View } from "react-native";

export default function ProgressBar({ value, color }: { value: number; color?: string }) {
  const colors = useColors();
  const pct = Math.round(Math.min(1, Math.max(0, value)) * 100);
  return (
    <View style={{ height: 10, borderRadius: 999, backgroundColor: colors.card, overflow: "hidden" }}>
      <View style={{ height: 10, width: `${pct}%`, borderRadius: 999, backgroundColor: color ?? (value >= 1 ? colors.accent2 : colors.accent) }} />
    </View>
  );
}

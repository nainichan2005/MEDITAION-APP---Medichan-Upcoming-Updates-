import { StyleSheet, Text, View } from "react-native";
import { useColors } from "../constants/colors";
import { theme } from "../constants/theme";
import ProgressBar from "./ProgressBar";

export default function Hero({
  title,
  done,
  total,
  note,
}: {
  title: string;
  done: number;
  total: number;
  note: string;
}) {
  const colors = useColors();
  return (
    <View style={[styles.container, { backgroundColor: colors.accentSoft }]}>
      <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
      <Text style={[styles.count, { color: colors.text }]}>
        {done}/{total}
      </Text>
      <ProgressBar value={total > 0 ? done / total : 0} />
      <Text style={[styles.note, { color: colors.muted }]}>{note}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: theme.radius.lg,
    padding: theme.spacing.lg,
  },
  title: {
    fontSize: 16,
    fontWeight: "700",
  },
  count: {
    fontSize: 42,
    fontWeight: "900",
    marginVertical: theme.spacing.xs,
    fontVariant: ["tabular-nums"],
  },
  note: {
    marginTop: theme.spacing.sm,
    fontSize: 13,
  },
});

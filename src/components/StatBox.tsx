import { StyleSheet, Text, View } from "react-native";
import { useColors } from "../constants/colors";
import { theme } from "../constants/theme";

export default function StatBox({ label, value }: { label: string; value: string | number }) {
  const colors = useColors();
  return (
    <View
      style={[
        styles.box,
        {
          borderColor: colors.border,
          backgroundColor: colors.card,
        },
      ]}
    >
      <Text style={[styles.value, { color: colors.text }]}>{value}</Text>
      <Text style={[styles.label, { color: colors.muted }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    flex: 1,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    paddingVertical: theme.spacing.sm,
    paddingHorizontal: theme.spacing.xs,
    alignItems: "center",
  },
  value: {
    fontSize: 21,
    fontWeight: "800",
    fontVariant: ["tabular-nums"],
  },
  label: {
    fontSize: 11,
    marginTop: 3,
  },
});

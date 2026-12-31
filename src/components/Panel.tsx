import React, { useMemo } from "react";
import { StyleSheet, View, type ViewStyle } from "react-native";
import { useColors } from "../constants/colors";
import { theme } from "../constants/theme";

export default function Panel({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: ViewStyle;
}) {
  const colors = useColors();
  const dynamic = useMemo(
    () => ({
      backgroundColor: colors.panel,
      borderColor: colors.border,
    }),
    [colors.panel, colors.border]
  );

  return <View style={[styles.panel, dynamic, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  panel: {
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.md,
  },
});

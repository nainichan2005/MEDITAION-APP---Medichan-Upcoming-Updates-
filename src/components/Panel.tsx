import { useColors } from "../constants/colors";
import React from "react";
import { View } from "react-native";
import { theme } from "../constants/theme";

export default function Panel({ children }: { children: React.ReactNode }) {
  const colors = useColors();
  return (
    <View
      style={{
        backgroundColor: colors.panel,
        borderRadius: theme.radius,
        borderWidth: 1,
        borderColor: colors.border,
        padding: theme.spacing.md,
        marginBottom: theme.spacing.lg,
      }}
    >
      {children}
    </View>
  );
}

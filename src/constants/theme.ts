export const theme = {
  colors: {
    bg: "#0B0F17",
    panel: "#121826",
    border: "rgba(255,255,255,0.10)",
    text: "#F2F5FA",
    muted: "#8A94A6",
    accent: "#7CDBFF",
    accent2: "#8CF2B5",
    danger: "#FF8A8A",
  },
  spacing: {
    xs: 4,
    sm: 12,
    md: 16,
    lg: 20,
    xl: 28,
  },
  radius: {
    sm: 10,
    md: 14,
    lg: 16,
    pill: 999,
  },
} as const;

export type Theme = typeof theme;

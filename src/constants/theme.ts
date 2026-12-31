export const theme = {
  colors: {
    bg: "#0B0F17",
    panel: "#121826",
    border: "rgba(255,255,255,0.10)",
    text: "#F2F5FA",
    muted: "#8A94A6",
    accent: "#7CDBFF",
    accent2: "#8CF2B5",
  },
  spacing: {
    xs: 4,
    sm: 12,
    md: 16,
    lg: 20,
    xl: 28,
  },
  radius: 16,
} as const;

export type Theme = typeof theme;

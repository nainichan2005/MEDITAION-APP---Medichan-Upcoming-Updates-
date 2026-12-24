import { createContext, useContext } from "react";
import { theme } from "./theme";

export type ThemeMode = "system" | "light" | "dark";

export type Palette = Record<
  "bg" | "panel" | "card" | "border" | "text" | "muted" | "accent" | "accentSoft" | "accent2",
  string
>;

// Dark colours come straight from theme.ts, so they are defined in one place only.
export const dark: Palette = {
  ...theme.colors,
  card: "rgba(255,255,255,0.04)",
  accentSoft: "rgba(124,219,255,0.16)",
};

export const light: Palette = {
  bg: "#F4F7FB",
  panel: "#FFFFFF",
  card: "#EBF0F7",
  border: "rgba(11,15,23,0.12)",
  text: "#0B0F17",
  muted: "#556070",
  accent: "#0A6C94",
  accentSoft: "rgba(10,108,148,0.12)",
  accent2: "#0F7A4A", // success
};

export const ThemeContext = createContext<Palette>(dark);
export const useColors = () => useContext(ThemeContext);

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

// Black ink on white, after the logo.
export const light: Palette = {
  bg: "#FFFFFF",
  panel: "#FFFFFF",
  card: "#F3F3F3",
  border: "rgba(11,11,11,0.16)",
  text: "#0B0B0B",
  muted: "#5C5C5C",
  accent: "#0B0B0B",
  accentSoft: "rgba(11,11,11,0.08)",
  accent2: "#0B0B0B", // success is also shown with a tick
};

export const ThemeContext = createContext<Palette>(dark);
export const useColors = () => useContext(ThemeContext);

"use client";

import * as React from "react";

export type ThemeMode = "light" | "dark";
export type ThemePalette = "indigo" | "terracotta";

type ThemeContextValue = {
  mode: ThemeMode;
  palette: ThemePalette;
  setMode: (mode: ThemeMode) => void;
  setPalette: (palette: ThemePalette) => void;
  toggleMode: () => void;
};

const ThemeContext = React.createContext<ThemeContextValue | null>(null);

const MODE_KEY = "nestoria-theme-mode";
const PALETTE_KEY = "nestoria-theme-palette";

/**
 * Inline script injected before hydration so the correct class/attribute
 * is applied on first paint (avoids a flash of the wrong theme/palette).
 */
export const themeInitScript = `
(function () {
  try {
    var mode = localStorage.getItem("${MODE_KEY}");
    if (!mode) mode = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    var palette = localStorage.getItem("${PALETTE_KEY}") || "indigo";
    document.documentElement.classList.toggle("dark", mode === "dark");
    document.documentElement.setAttribute("data-palette", palette);
  } catch (e) {}
})();
`;

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [mode, setModeState] = React.useState<ThemeMode>("light");
  const [palette, setPaletteState] = React.useState<ThemePalette>("indigo");

  React.useEffect(() => {
    const storedMode = (localStorage.getItem(MODE_KEY) as ThemeMode | null) ?? null;
    const storedPalette = (localStorage.getItem(PALETTE_KEY) as ThemePalette | null) ?? null;
    setModeState(storedMode ?? (document.documentElement.classList.contains("dark") ? "dark" : "light"));
    setPaletteState(storedPalette ?? "indigo");
  }, []);

  const setMode = React.useCallback((next: ThemeMode) => {
    setModeState(next);
    localStorage.setItem(MODE_KEY, next);
    document.documentElement.classList.toggle("dark", next === "dark");
  }, []);

  const setPalette = React.useCallback((next: ThemePalette) => {
    setPaletteState(next);
    localStorage.setItem(PALETTE_KEY, next);
    document.documentElement.setAttribute("data-palette", next);
  }, []);

  const toggleMode = React.useCallback(() => {
    setMode(mode === "dark" ? "light" : "dark");
  }, [mode, setMode]);

  const value = React.useMemo(
    () => ({ mode, palette, setMode, setPalette, toggleMode }),
    [mode, palette, setMode, setPalette, toggleMode]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = React.useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used within a ThemeProvider");
  return ctx;
}

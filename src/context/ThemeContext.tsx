import React, { createContext, useContext, useState, useEffect } from "react";
import { ThemeColors, ThemeContextType } from "../types";
import { THEMES } from "../constants/theme";

const ThemeCtx = createContext<ThemeContextType | undefined>(undefined);

export const useTheme = (): ThemeContextType => {
  const ctx = useContext(ThemeCtx);
  if (!ctx) throw new Error("useTheme must be used within ThemeProvider");
  return ctx;
};

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isDark, setIsDark] = useState(() => {
    try {
      const s = localStorage.getItem("m365_theme");
      return s !== null ? s === "dark" : true;
    } catch {
      return true;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem("m365_theme", isDark ? "dark" : "light");
    } catch { /* ignore */ }
  }, [isDark]);

  const theme: ThemeColors = isDark ? THEMES.dark : THEMES.light;

  return (
    <ThemeCtx.Provider value={{ theme, isDark, toggle: () => setIsDark((p) => !p) }}>
      {children}
    </ThemeCtx.Provider>
  );
};

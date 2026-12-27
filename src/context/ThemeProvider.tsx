import { type ReactNode, useEffect, useState } from "react";
import type { tTheme } from "../types/types";
import { ThemeContext } from "./useThemeContext";

const getInitialTheme = (): tTheme => {
  const savedTheme = localStorage.getItem("theme") as tTheme | null;
  if (savedTheme === "dark" || savedTheme === "light") {
    return savedTheme;
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
};

// eslint-disable-next-line one-var
export const ThemeProvider = ({ children }: { children: ReactNode }) => {
  const [theme, setTheme] = useState<tTheme>(getInitialTheme);

  useEffect(() => {
    document.body.className = theme;
    localStorage.setItem("theme", theme);
  }, [theme]);

  // eslint-disable-next-line one-var
  const toggleTheme = () => {
    setTheme((prevTheme) => (prevTheme === "light" ? "dark" : "light"));
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

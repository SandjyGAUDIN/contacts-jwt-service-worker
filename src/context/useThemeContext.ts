import { createContext, useContext } from "react";
import type { iThemeContext } from "../types/types";

export const ThemeContext = createContext<iThemeContext | null>(null);

export default function useThemeContext() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("Le contexte du thème doit être fourni");
  }
  return context;
}

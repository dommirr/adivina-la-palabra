"use client";

import { useSyncExternalStore } from "react";
import { chooseTheme, currentTheme, subscribeTheme, type Theme } from "@/lib/theme";

const serverTheme = (): Theme => "light";

export function useTheme() {
  const theme = useSyncExternalStore(subscribeTheme, currentTheme, serverTheme);
  return { theme, toggle: () => chooseTheme(theme === "dark" ? "light" : "dark") };
}

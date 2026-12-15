"use client";

import { useTheme } from "@/hooks/use-theme";
import { THEME_TEXT } from "@/lib/messages";

export function ThemeToggle() {
  const { theme, toggle } = useTheme();
  const dark = theme === "dark";
  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={dark}
      aria-label={THEME_TEXT.dark}
      title={THEME_TEXT.dark}
      className="absolute right-3 top-3 flex size-11 items-center justify-center rounded-full border border-line bg-surface text-lg hover:bg-accent-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
    >
      <span aria-hidden>{dark ? "☾" : "☀"}</span>
    </button>
  );
}

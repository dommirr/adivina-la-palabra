import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { THEME_KEY, THEME_SCRIPT } from "@/lib/theme";
import { ThemeToggle } from "../theme-toggle";

function systemDark(matches: boolean) {
  vi.stubGlobal("matchMedia", () => ({ matches, addEventListener: vi.fn(), removeEventListener: vi.fn() }));
}
const toggle = () => screen.getByRole("button", { name: "Tema oscuro" });

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  window.localStorage?.clear();
  delete document.documentElement.dataset.theme;
});

describe("tema", () => {
  it("sin elección sigue al sistema", () => {
    systemDark(true);
    render(<ThemeToggle />);
    expect(toggle()).toHaveAttribute("aria-pressed", "true");
  });

  it("recuerda lo elegido y el script lo aplica al recargar", async () => {
    systemDark(false);
    render(<ThemeToggle />);
    await userEvent.click(toggle());
    expect(toggle()).toHaveAttribute("aria-pressed", "true");
    expect(window.localStorage.getItem(THEME_KEY)).toBe("dark");
    delete document.documentElement.dataset.theme;
    new Function(THEME_SCRIPT)();
    expect(document.documentElement.dataset.theme).toBe("dark");
  });

  it("funciona sin almacenamiento", async () => {
    systemDark(false);
    vi.spyOn(window, "localStorage", "get").mockImplementation(() => {
      throw new Error("bloqueado");
    });
    render(<ThemeToggle />);
    await userEvent.click(toggle());
    expect(toggle()).toHaveAttribute("aria-pressed", "true");
  });
});

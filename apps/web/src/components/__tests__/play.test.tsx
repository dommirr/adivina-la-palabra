import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { PlayView } from "@adivina/shared";
import { requestHint, sendGuess } from "@/lib/api";
import { apiError, gameView, playView, renderWithClient } from "@/test/views";
import { PlayScreen } from "../play-screen";

vi.mock("@/lib/api", () => ({ sendGuess: vi.fn(), requestHint: vi.fn() }));

function show(play: PlayView = playView()) {
  renderWithClient(<PlayScreen game={gameView({ status: "playing", play })} play={play} playerId="p1" />);
}
const input = () => screen.getByRole<HTMLInputElement>("textbox");
const press = (name: string) => userEvent.click(screen.getByRole("button", { name }));

beforeEach(() => {
  vi.mocked(sendGuess).mockReset().mockReturnValue(new Promise(() => {}));
  vi.mocked(requestHint).mockReset().mockReturnValue(new Promise(() => {}));
});

describe("tablero y campo de intento", () => {
  it("muestra la primera palabra y la actual como inicial más huecos", () => {
    show();
    expect(screen.getByText("SOL")).toBeInTheDocument();
    expect(screen.getByText("Palabra 2: empieza por P, 5 letras.")).toBeInTheDocument();
    expect(input()).toHaveAttribute("maxlength", "4");
  });

  it("solo admite letras y envía prefijo más resto una sola vez", async () => {
    show();
    await userEvent.type(input(), "l4a-ya");
    expect(input()).toHaveValue("laya");
    await press("Adivinar");
    fireEvent.submit(input().closest("form") as HTMLFormElement);
    expect(sendGuess).toHaveBeenCalledTimes(1);
    expect(sendGuess).toHaveBeenCalledWith("ABCD23", "p1", "Playa", 2);
  });

  it("un intento incompleto avisa sin enviarse", async () => {
    show();
    await userEvent.type(input(), "la");
    await press("Adivinar");
    expect(screen.getByRole("alert")).toHaveTextContent("Completa todas las letras");
    expect(sendGuess).not.toHaveBeenCalled();
  });

  it("muestra el rechazo del servidor", async () => {
    vi.mocked(sendGuess).mockRejectedValue(apiError(400, "GUESS_INVALID"));
    show();
    await userEvent.type(input(), "laya");
    await press("Adivinar");
    expect(await screen.findByRole("alert")).toHaveTextContent("No has perdido el turno");
  });

  it("fuera de turno todo está desactivado y se explica", () => {
    show(playView({ turn: "rival", canHint: false, hintBlockedReason: "not_your_turn" }));
    expect(input()).toHaveAttribute("readonly");
    expect(input()).toHaveAttribute("aria-disabled", "true");
    expect(screen.getByRole("button", { name: "Adivinar" })).toHaveAttribute("aria-disabled", "true");
    expect(screen.getByRole("button", { name: "Pedir letra" })).toHaveAttribute("aria-disabled", "true");
    expect(screen.getByText("Espera: es el turno de Luis.")).toBeInTheDocument();
  });
});

describe("foco y avisos", () => {
  it("el campo conserva el foco cuando pasa el turno", async () => {
    const client = new QueryClient();
    const screenFor = (play: PlayView, moveCount: number) => (
      <QueryClientProvider client={client}>
        <PlayScreen game={gameView({ status: "playing", play, moveCount })} play={play} playerId="p1" />
      </QueryClientProvider>
    );
    const { rerender } = render(screenFor(playView(), 2));
    await userEvent.type(input(), "la");
    await press("Adivinar");
    input().focus();
    expect(screen.getByRole("alert")).toBeInTheDocument();

    rerender(screenFor(playView({ turn: "rival", canHint: false, hintBlockedReason: "not_your_turn" }), 3));
    expect(input()).toHaveFocus();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();

    fireEvent.submit(input().closest("form") as HTMLFormElement);
    await press("Pedir letra");
    expect(sendGuess).not.toHaveBeenCalled();
    expect(requestHint).not.toHaveBeenCalled();
  });
});

describe("pedir letra", () => {
  it("la pide con la jugada vigente", async () => {
    show();
    await press("Pedir letra");
    expect(requestHint).toHaveBeenCalledWith("ABCD23", "p1", 2);
    expect(screen.getByRole("button", { name: "Pedir letra" })).toHaveAttribute("aria-disabled", "true");
  });

  it("sin letras disponibles explica el motivo", () => {
    show(playView({ canHint: false, hintBlockedReason: "last_letter" }));
    expect(screen.getByRole("button", { name: "Pedir letra" })).toHaveAccessibleDescription(
      "No se puede revelar la última letra.",
    );
  });
});

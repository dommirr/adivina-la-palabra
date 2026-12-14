import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { GameView } from "@adivina/shared";
import type { AppErrorCode } from "@/lib/messages";
import { JoinGameCard } from "../join-game-card";
import { PreparationScreen } from "../preparation-screen";

const join = vi.fn();
let hookState: { pending: boolean; errorCode: AppErrorCode | null } = { pending: false, errorCode: null };

vi.mock("@/hooks/use-join-game", () => ({
  useJoinGame: () => ({ join, reset: vi.fn(), ...hookState }),
}));

beforeEach(() => {
  join.mockReset();
  hookState = { pending: false, errorCode: null };
});

describe("JoinGameCard", () => {
  it("normaliza el código escrito en minúsculas y con guion", async () => {
    render(<JoinGameCard />);
    await userEvent.type(screen.getByLabelText("Código de la partida"), "ab-cd23");
    await userEvent.type(screen.getByLabelText("Tu apodo"), "Luis");
    await userEvent.click(screen.getByRole("button", { name: "Unirme" }));
    expect(join).toHaveBeenCalledWith({ code: "ABCD23", nickname: "Luis" });
  });

  it("rechaza un código con formato inválido", async () => {
    render(<JoinGameCard />);
    await userEvent.type(screen.getByLabelText("Código de la partida"), "xx");
    await userEvent.type(screen.getByLabelText("Tu apodo"), "Luis");
    await userEvent.click(screen.getByRole("button", { name: "Unirme" }));
    expect(join).not.toHaveBeenCalled();
    expect(screen.getByRole("alert")).toHaveTextContent("6 caracteres");
  });

  it("con código fijo no pide el código", async () => {
    render(<JoinGameCard fixedCode="ABCD23" />);
    expect(screen.queryByLabelText("Código de la partida")).not.toBeInTheDocument();
    await userEvent.type(screen.getByLabelText("Tu apodo"), "Luis");
    await userEvent.click(screen.getByRole("button", { name: "Unirme" }));
    expect(join).toHaveBeenCalledWith({ code: "ABCD23", nickname: "Luis" });
  });

  it.each([
    ["GAME_FULL", "ya está completa"],
    ["GAME_NOT_FOUND", "No encontramos la partida"],
  ] as const)("muestra un mensaje específico para %s", (errorCode, text) => {
    hookState = { pending: false, errorCode };
    render(<JoinGameCard fixedCode="ABCD23" />);
    expect(screen.getByRole("alert")).toHaveTextContent(text);
  });
});

describe("PreparationScreen", () => {
  it("muestra a los dos jugadores", () => {
    const game: GameView = {
      code: "ABCD23",
      status: "preparing",
      endReason: null,
      endedBy: null,
      players: [
        { nickname: "Ana", role: "creator" },
        { nickname: "Luis", role: "guest" },
      ],
      me: { nickname: "Luis", role: "guest" },
    };
    render(<PreparationScreen game={game} />);
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(screen.getByText("Invitado (tú)")).toBeInTheDocument();
  });
});

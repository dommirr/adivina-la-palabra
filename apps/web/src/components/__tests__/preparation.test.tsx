import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { confirmChain } from "@/lib/api";
import { apiError, gameView, renderWithClient } from "@/test/views";
import { PreparationScreen } from "../preparation-screen";

vi.mock("@/lib/api", () => ({ confirmChain: vi.fn() }));

const WORDS = ["mar", "ola", "surf", "tabla", "madera"];
const preparing = gameView({ preparation: { myChain: null, rivalConfirmed: false } });
const submit = () => userEvent.click(screen.getByRole("button", { name: "Confirmar palabras" }));

async function fill(words: string[]) {
  for (const [index, word] of words.entries()) {
    if (word) await userEvent.type(screen.getByLabelText(new RegExp(`^Palabra ${index + 1}`)), word);
  }
}

beforeEach(() => {
  vi.mocked(confirmChain).mockReset();
});

describe("formulario de cadena", () => {
  it("marca cada palabra mala junto a su campo y no envía", async () => {
    renderWithClient(<PreparationScreen game={preparing} playerId="p1" />);
    await fill(["mar", "ola", "ola", "t4bla", "m"]);
    await submit();
    expect(screen.getByLabelText("Palabra 3")).toHaveAccessibleDescription("Esta palabra ya está en tu cadena.");
    expect(screen.getByLabelText("Palabra 4")).toHaveAccessibleDescription(/Solo letras/);
    expect(screen.getByLabelText("Palabra 5")).toHaveAccessibleDescription(/al menos 2/);
    expect(confirmChain).not.toHaveBeenCalled();
  });

  it("envía las cinco palabras y muestra la carga", async () => {
    vi.mocked(confirmChain).mockReturnValue(new Promise(() => {}));
    renderWithClient(<PreparationScreen game={preparing} playerId="p1" />);
    await fill(WORDS);
    await submit();
    expect(confirmChain).toHaveBeenCalledWith("ABCD23", "p1", WORDS);
    expect(screen.getByRole("button", { name: "Un momento…" })).toBeDisabled();
  });

  it("muestra los errores que devuelve el servidor", async () => {
    vi.mocked(confirmChain).mockRejectedValue(apiError(400, "CHAIN_INVALID", [{ index: 1, reason: "duplicate" }]));
    renderWithClient(<PreparationScreen game={preparing} playerId="p1" />);
    await fill(WORDS);
    await submit();
    expect(await screen.findByText("Esta palabra ya está en tu cadena.")).toBeInTheDocument();
  });

  it("ya confirmada: solo lectura, en mayúsculas y esperando", () => {
    const game = gameView({ preparation: { myChain: WORDS, rivalConfirmed: false } });
    renderWithClient(<PreparationScreen game={game} playerId="p1" />);
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
    expect(screen.getByText("MADERA")).toBeInTheDocument();
    expect(screen.getByText("Esperando a que Luis confirme…")).toBeInTheDocument();
  });
});

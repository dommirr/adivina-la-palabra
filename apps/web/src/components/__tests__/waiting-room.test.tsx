import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { GameView } from "@adivina/shared";
import { NicknameForm } from "../nickname-form";
import { WaitingRoom } from "../waiting-room";

const game: GameView = {
  code: "ABCD23",
  status: "waiting",
  endReason: null,
  endedBy: null,
  players: [{ nickname: "Ana", role: "creator" }],
  me: { nickname: "Ana", role: "creator" },
  moveCount: 0,
  preparation: null,
  play: null,
  result: null,
};

function mockClipboard(writeText: () => Promise<void>) {
  Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
}

afterEach(() => vi.restoreAllMocks());

describe("WaitingRoom", () => {
  it("muestra el código y confirma al copiar el enlace", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    mockClipboard(writeText);
    render(<WaitingRoom game={game} origin="http://localhost:3000" />);
    expect(screen.getByText("ABCD23")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Copiar enlace" }));
    expect(writeText).toHaveBeenCalledWith("http://localhost:3000/partida/ABCD23");
    expect(await screen.findByText("¡Enlace copiado!")).toBeInTheDocument();
  });

  it("muestra el enlace para copiarlo a mano si el portapapeles falla", async () => {
    mockClipboard(vi.fn().mockRejectedValue(new Error("denegado")));
    render(<WaitingRoom game={game} origin="http://localhost:3000" />);
    await userEvent.click(screen.getByRole("button", { name: "Copiar enlace" }));
    expect(await screen.findByLabelText("Enlace de la partida")).toHaveValue(
      "http://localhost:3000/partida/ABCD23",
    );
  });
});

describe("NicknameForm", () => {
  it("no envía un apodo inválido y explica qué corregir", async () => {
    const onSubmit = vi.fn();
    render(<NicknameForm idPrefix="t" submitLabel="Crear partida" pending={false} onSubmit={onSubmit} />);
    await userEvent.type(screen.getByLabelText("Tu apodo"), "a");
    await userEvent.click(screen.getByRole("button", { name: "Crear partida" }));
    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByRole("alert")).toHaveTextContent("al menos 2 caracteres");
    expect(screen.getByLabelText("Tu apodo")).toBeInvalid();
  });

  it("envía el apodo recortado cuando es válido", async () => {
    const onSubmit = vi.fn();
    render(<NicknameForm idPrefix="t" submitLabel="Crear partida" pending={false} onSubmit={onSubmit} />);
    await userEvent.type(screen.getByLabelText("Tu apodo"), "  Ana ");
    await userEvent.click(screen.getByRole("button", { name: "Crear partida" }));
    expect(onSubmit).toHaveBeenCalledWith("Ana");
  });

  it("muestra el error de apodo repetido del servidor junto al campo", () => {
    render(<NicknameForm idPrefix="t" submitLabel="Unirme" pending={false} serverError="NICKNAME_TAKEN" onSubmit={vi.fn()} />);
    expect(screen.getByRole("alert")).toHaveTextContent("Elige otro apodo");
  });

  it("muestra el estado de carga", () => {
    render(<NicknameForm idPrefix="t" submitLabel="Unirme" pending onSubmit={vi.fn()} />);
    expect(screen.getByRole("button")).toBeDisabled();
  });
});

import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { ResultView } from "@adivina/shared";
import { declineRematch, proposeRematch } from "@/lib/api";
import { readSession, writeSession } from "@/lib/session";
import { gameView, renderWithClient, resultView } from "@/test/views";
import { ResultScreen } from "../result-screen";

const push = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));
vi.mock("@/lib/api", () => ({ proposeRematch: vi.fn(), declineRematch: vi.fn() }));

function show(result: ResultView = resultView()) {
  renderWithClient(<ResultScreen game={gameView({ status: "finished", result })} result={result} playerId="p1" />);
}
const press = (name: string) => userEvent.click(screen.getByRole("button", { name }));

beforeEach(() => {
  push.mockReset();
  vi.mocked(proposeRematch).mockReset().mockReturnValue(new Promise(() => {}));
  vi.mocked(declineRematch).mockReset();
});

describe("resultado y revancha", () => {
  it("muestra ganador y las dos cadenas en mayúsculas", () => {
    show(resultView({ winner: "rival" }));
    expect(screen.getByRole("heading", { name: "Ganó Luis" })).toBeInTheDocument();
    expect(screen.getByRole("list", { name: "Tus palabras" })).toHaveTextContent("MADERA");
    expect(screen.getByRole("list", { name: "Palabras de Luis" })).toHaveTextContent("CASTILLO");
  });

  it("propone revancha", async () => {
    show();
    await press("Proponer revancha");
    expect(proposeRematch).toHaveBeenCalledWith("ABCD23", "p1");
  });

  it("quien propuso espera respuesta", () => {
    show(resultView({ rematch: { me: true, rival: false } }));
    expect(screen.getByRole("button", { name: "Esperando respuesta…" })).toHaveAttribute("aria-disabled", "true");
  });

  it("al rechazar vuelve al inicio y limpia la sesión", async () => {
    writeSession({ code: "ABCD23", playerId: "p1" });
    vi.mocked(declineRematch).mockResolvedValue(gameView({ status: "ended" }));
    show(resultView({ rematch: { me: false, rival: true } }));
    expect(screen.getByRole("button", { name: "Aceptar" })).toBeInTheDocument();
    await press("Rechazar");
    await waitFor(() => expect(push).toHaveBeenCalledWith("/"));
    expect(readSession()).toBeNull();
  });
});

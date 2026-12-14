import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ErrorScreen } from "../error-screen";
import { GameEndedScreen } from "../game-ended-screen";
import { ConnectionStatus } from "../connection-status";

describe("ErrorScreen", () => {
  it.each([
    ["GAME_NOT_FOUND", "No encontramos la partida"],
    ["GAME_FULL", "La partida ya está completa"],
    ["UNKNOWN", "Algo salió mal"],
  ] as const)("muestra un mensaje específico para %s y una salida al inicio", (code, title) => {
    render(<ErrorScreen code={code} />);
    expect(screen.getByText(title)).toBeInTheDocument();
    expect(screen.getByRole("alert")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Volver al inicio" })).toHaveAttribute("href", "/");
  });
});

describe("GameEndedScreen", () => {
  it("avisa de que el rival se fue y permite volver", () => {
    render(<GameEndedScreen />);
    expect(screen.getByRole("alert")).toHaveTextContent("Tu rival se fue");
    expect(screen.getByRole("link", { name: "Volver al inicio" })).toBeInTheDocument();
  });
});

describe("ConnectionStatus", () => {
  it("avisa solo mientras reconecta", () => {
    const { rerender } = render(<ConnectionStatus state="connected" />);
    expect(screen.queryByText("Reconectando…")).not.toBeInTheDocument();
    rerender(<ConnectionStatus state="reconnecting" />);
    expect(screen.getByRole("status")).toHaveTextContent("Reconectando…");
  });
});

describe("GameEndedScreen según quién abandonó", () => {
  it("distingue a quien se fue", () => {
    const { rerender } = render(<GameEndedScreen endedBy="me" />);
    expect(screen.getByRole("alert")).toHaveTextContent("Saliste de la partida");
    rerender(<GameEndedScreen endedBy="rival" />);
    expect(screen.getByRole("alert")).toHaveTextContent("Tu rival se fue");
  });
});

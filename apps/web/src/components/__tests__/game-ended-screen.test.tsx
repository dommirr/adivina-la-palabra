import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { GameEndedScreen } from "../game-ended-screen";

describe("GameEndedScreen por motivo", () => {
  it.each([
    ["player_left", "rival", "Tu rival se fue"],
    ["player_left", "me", "Saliste de la partida"],
    ["expired", null, "caducó"],
    ["rematch_declined", "rival", "Tu rival rechazó la revancha"],
    ["rematch_declined", "me", "Rechazaste la revancha"],
  ] as const)("%s (%s)", (endReason, endedBy, text) => {
    render(<GameEndedScreen endReason={endReason} endedBy={endedBy} />);
    expect(screen.getByRole("alert")).toHaveTextContent(text);
  });
});

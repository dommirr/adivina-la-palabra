import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { describeChange } from "@/lib/announcements";
import { gameView, playView, resultView } from "@/test/views";
import { HistoryList } from "../history-list";
import { ProgressSummary } from "../progress-summary";
import { StatusAnnouncer } from "../status-announcer";

const playing = (overrides = {}) => gameView({ status: "playing", play: playView(overrides) });

describe("historial y avance", () => {
  it("estado vacío", () => {
    render(<HistoryList entries={[]} />);
    expect(screen.getByText("Aún no has jugado.")).toBeInTheDocument();
  });

  it("distingue cada entrada con texto, no solo con color", () => {
    render(
      <HistoryList
        entries={[
          { kind: "hit", text: "playa", wordNumber: 2 },
          { kind: "miss", text: "asado", wordNumber: 3 },
          { kind: "hint", text: "r", wordNumber: 3 },
        ]}
      />,
    );
    const [hit, miss, hint] = screen.getAllByRole("listitem");
    expect(hit).toHaveTextContent("AciertoPLAYApalabra 2");
    expect(miss).toHaveTextContent("FalloASADOpalabra 3");
    expect(hint).toHaveTextContent("PistaRpalabra 3");
  });

  it("muestra el avance de ambos", () => {
    render(<ProgressSummary mine={1} rivalSolved={2} rival="Luis" />);
    const [mine, theirs] = screen.getAllByRole("listitem");
    expect(mine).toHaveTextContent("Tú: 1 de 4");
    expect(theirs).toHaveTextContent("Luis: 2 de 4");
  });
});

describe("anuncios", () => {
  it("anuncia fallo y cambio de turno", () => {
    const next = playing({ turn: "rival", history: [{ kind: "miss", text: "asado", wordNumber: 2 }] });
    expect(describeChange(playing(), next)).toBe("Fallo: ASADO. Turno de Luis.");
  });

  it("anuncia el avance del rival y que vuelve el turno", () => {
    expect(describeChange(playing({ turn: "rival" }), playing({ rivalSolved: 2 }))).toBe(
      "Luis lleva 2 de 4. Tu turno.",
    );
  });

  it("anuncia inicio, fin y propuesta de revancha", () => {
    expect(describeChange(gameView(), playing())).toBe("Empieza la partida. Tu turno.");
    const finished = gameView({ status: "finished", play: playView({ turn: null }), result: resultView() });
    expect(describeChange(playing(), finished)).toBe("¡Ganaste!");
    const offered = { ...finished, result: resultView({ rematch: { me: false, rival: true } }) };
    expect(describeChange(finished, offered)).toBe("Luis propone revancha.");
  });

  it("al cargar anuncia el estado, no una transición que no ha ocurrido", () => {
    expect(describeChange(null, playing())).toBe("Tu turno.");
    expect(describeChange(null, gameView())).toBe("Escribe tus palabras.");
  });

  it("la región viva conserva el último mensaje si nada relevante cambia", () => {
    const { rerender } = render(<StatusAnnouncer game={playing()} />);
    rerender(<StatusAnnouncer game={playing()} />);
    expect(screen.getByRole("status")).toHaveTextContent("Tu turno.");
  });
});

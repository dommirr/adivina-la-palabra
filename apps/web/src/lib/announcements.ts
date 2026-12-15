import type { GameView, PlayView } from "@adivina/shared";
import { CHAIN_TEXT, HISTORY_LABELS, PLAY_TEXT, RESULT_TEXT } from "./messages";
import { rivalName, toUpper } from "./utils";

function turnMessage(play: PlayView, rival: string): string {
  return play.turn === "me" ? `${PLAY_TEXT.myTurn}.` : `${PLAY_TEXT.rivalTurn(rival)}.`;
}

function phaseMessage(previous: GameView | null, next: GameView): string {
  const rival = rivalName(next);
  switch (next.status) {
    case "waiting":
      return "Esperando a tu rival.";
    case "preparing":
      if (previous?.status === "finished") return `Revancha aceptada. ${CHAIN_TEXT.title}.`;
      if (previous) return "Tu rival se unió. ¡La partida está lista!";
      return next.preparation?.myChain ? CHAIN_TEXT.waiting(rival) : `${CHAIN_TEXT.title}.`;
    case "playing":
      if (!next.play) return "";
      return previous ? `Empieza la partida. ${turnMessage(next.play, rival)}` : turnMessage(next.play, rival);
    case "finished":
      return next.result?.winner === "me" ? RESULT_TEXT.won : `${RESULT_TEXT.lost(rival)}.`;
    case "ended":
      return "La partida terminó.";
  }
}

function moveMessage(previous: PlayView, next: PlayView, rival: string): string {
  const parts: string[] = [];
  const entry = next.history.length > previous.history.length ? next.history.at(-1) : undefined;
  if (entry) parts.push(`${HISTORY_LABELS[entry.kind].label}: ${toUpper(entry.text)}.`);
  if (next.rivalSolved > previous.rivalSolved) {
    parts.push(`${rival} lleva ${PLAY_TEXT.progress(next.rivalSolved)}.`);
  }
  if (next.turn !== previous.turn) parts.push(turnMessage(next, rival));
  return parts.join(" ");
}

/** Qué decir al lector de pantalla al pasar de una vista a otra; vacío si nada cambió. */
export function describeChange(previous: GameView | null, next: GameView): string {
  if (previous?.status !== next.status) return phaseMessage(previous, next);
  const rival = rivalName(next);
  if (previous.play && next.play) {
    if (next.status === "playing") return moveMessage(previous.play, next.play, rival);
    const offered = next.result?.rematch.rival && !previous.result?.rematch.rival;
    return offered ? RESULT_TEXT.offered(rival) : "";
  }
  const confirmed = next.preparation?.rivalConfirmed && !previous.preparation?.rivalConfirmed;
  return confirmed ? `${rival} confirmó sus palabras.` : "";
}

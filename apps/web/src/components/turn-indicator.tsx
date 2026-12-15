import type { Side } from "@adivina/shared";
import { PLAY_TEXT } from "@/lib/messages";

export function TurnIndicator({ turn, rival }: { turn: Side | null; rival: string }) {
  const mine = turn === "me";
  return (
    <p
      className={`rounded-xl px-4 py-2 text-center font-display text-lg ${
        mine ? "bg-accent text-surface" : "border border-line text-muted"
      }`}
    >
      {mine ? PLAY_TEXT.myTurn : PLAY_TEXT.rivalTurn(rival)}
    </p>
  );
}

"use client";

import type { GameView } from "@adivina/shared";
import { useGameAnnouncements } from "@/hooks/use-game-announcements";

/** Región viva persistente: los lectores de pantalla oyen turnos, resultados y cambios de fase. */
export function StatusAnnouncer({ game }: { game: GameView | null }) {
  const message = useGameAnnouncements(game);
  return (
    <p role="status" aria-live="polite" className="sr-only">
      {message}
    </p>
  );
}

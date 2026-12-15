"use client";

import { useState } from "react";
import type { GameView } from "@adivina/shared";
import { describeChange } from "@/lib/announcements";

/** Último anuncio, calculado durante el render a partir de la diferencia entre vistas. */
export function useGameAnnouncements(game: GameView | null): string {
  const [state, setState] = useState<{ view: GameView | null; message: string }>({ view: null, message: "" });
  if (game && game !== state.view) {
    setState({ view: game, message: describeChange(state.view, game) || state.message });
  }
  return state.message;
}

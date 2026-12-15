"use client";

import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import { normalizeCode, type GameView } from "@adivina/shared";
import { getGame } from "@/lib/api";
import type { AppErrorCode } from "@/lib/messages";
import { getErrorCode } from "@/lib/utils";
import { useSessionStore } from "@/store/session-store";

export type GameState =
  | { kind: "loading" }
  | { kind: "anonymous" }
  | { kind: "error"; code: AppErrorCode }
  | { kind: "data"; game: GameView; playerId: string };

/** Estado de la partida de esta pestaña, recuperado con la identidad guardada. */
export function useGame(rawCode: string): GameState {
  const code = normalizeCode(rawCode);
  const { session, hydrated, hydrate, clear } = useSessionStore();
  const playerId = session?.code === code ? session.playerId : null;

  useEffect(() => {
    if (!hydrated) hydrate();
  }, [hydrated, hydrate]);

  const query = useQuery({
    queryKey: ["game", code],
    queryFn: () => getGame(code, playerId ?? ""),
    enabled: hydrated && playerId !== null,
    staleTime: Infinity,
  });

  const errorCode = query.error ? getErrorCode(query.error) : null;
  const lostIdentity = errorCode === "NOT_A_PLAYER";

  useEffect(() => {
    if (lostIdentity) clear();
  }, [lostIdentity, clear]);

  if (!hydrated) return { kind: "loading" };
  if (playerId === null || lostIdentity) return { kind: "anonymous" };
  // Con datos en pantalla, un refresco fallido no los sustituye salvo que la partida ya no exista.
  if (errorCode && (!query.data || errorCode === "GAME_NOT_FOUND")) return { kind: "error", code: errorCode };
  if (!query.data) return { kind: "loading" };
  return { kind: "data", game: query.data, playerId };
}

"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { io } from "socket.io-client";
import { GAME_UPDATED_EVENT, type GameView } from "@adivina/shared";
import { API_URL } from "@/lib/api";

export type ConnectionState = "connecting" | "connected" | "reconnecting";

const RETRY_DELAY_MS = 2000;
/** Errores del handshake que no se arreglan reintentando. */
const FATAL_ERRORS = ["GAME_NOT_FOUND", "NOT_A_PLAYER"];

/** Mantiene la partida al día por Socket.IO y expone el estado de la conexión. */
export function useGameSocket(code: string, playerId: string | null): ConnectionState {
  const queryClient = useQueryClient();
  const [state, setState] = useState<ConnectionState>("connecting");

  useEffect(() => {
    if (!playerId) return;
    const socket = io(API_URL, { auth: { code, playerId } });
    let retry: ReturnType<typeof setTimeout> | undefined;
    socket.on("connect", () => setState("connected"));
    socket.on("disconnect", () => setState("reconnecting"));
    socket.on("connect_error", (error) => {
      if (FATAL_ERRORS.includes(error.message)) {
        socket.close();
        void queryClient.invalidateQueries({ queryKey: ["game", code] });
        return;
      }
      setState("reconnecting");
      retry = setTimeout(() => socket.connect(), RETRY_DELAY_MS);
    });
    // Un GET en vuelo puede traer una vista anterior a este evento: se cancela antes de escribir.
    socket.on(GAME_UPDATED_EVENT, (view: GameView) => {
      const queryKey = ["game", code];
      void queryClient.cancelQueries({ queryKey }).then(() => queryClient.setQueryData(queryKey, view));
    });
    return () => {
      clearTimeout(retry);
      socket.close();
    };
  }, [code, playerId, queryClient]);

  return playerId ? state : "connecting";
}

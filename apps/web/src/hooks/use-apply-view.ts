"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useCallback } from "react";
import type { GameView } from "@adivina/shared";
import { newestView } from "@/lib/utils";

/** Guarda la respuesta de una acción o pide la vista de nuevo. */
export function useApplyView(code: string) {
  const client = useQueryClient();
  const apply = useCallback(
    (view: GameView) => {
      client.setQueryData<GameView>(["game", code], (current) => newestView(current, view));
    },
    [client, code],
  );
  const refresh = useCallback(() => void client.invalidateQueries({ queryKey: ["game", code] }), [client, code]);
  return { apply, refresh };
}

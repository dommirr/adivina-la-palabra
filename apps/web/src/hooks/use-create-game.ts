"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { createGame } from "@/lib/api";
import { getErrorCode } from "@/lib/utils";
import { useSessionStore } from "@/store/session-store";

export function useCreateGame() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const setSession = useSessionStore((state) => state.setSession);

  const mutation = useMutation({
    mutationFn: createGame,
    onSuccess: ({ playerId, game }) => {
      setSession({ code: game.code, playerId });
      queryClient.setQueryData(["game", game.code], game);
      router.push(`/partida/${game.code}`);
    },
  });

  return {
    create: mutation.mutate,
    pending: mutation.isPending,
    errorCode: mutation.error ? getErrorCode(mutation.error) : null,
  };
}

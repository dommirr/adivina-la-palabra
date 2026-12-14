"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { normalizeCode } from "@adivina/shared";
import { joinGame } from "@/lib/api";
import { readSession } from "@/lib/session";
import { getErrorCode } from "@/lib/utils";
import { useSessionStore } from "@/store/session-store";

interface JoinInput {
  code: string;
  nickname: string;
}

export function useJoinGame() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const setSession = useSessionStore((state) => state.setSession);

  const mutation = useMutation({
    mutationFn: ({ code, nickname }: JoinInput) => {
      const normalized = normalizeCode(code);
      const session = readSession();
      const ownId = session?.code === normalized ? session.playerId : undefined;
      return joinGame(normalized, nickname, ownId);
    },
    onSuccess: ({ playerId, game }) => {
      setSession({ code: game.code, playerId });
      queryClient.setQueryData(["game", game.code], game);
      router.push(`/partida/${game.code}`);
    },
  });

  return {
    join: mutation.mutate,
    pending: mutation.isPending,
    errorCode: mutation.error ? getErrorCode(mutation.error) : null,
    reset: mutation.reset,
  };
}

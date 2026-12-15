"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { declineRematch, proposeRematch } from "@/lib/api";
import { clearSession } from "@/lib/session";
import { getErrorCode } from "@/lib/utils";
import { useApplyView } from "./use-apply-view";

export function useRematch(code: string, playerId: string) {
  const router = useRouter();
  const { apply, refresh } = useApplyView(code);
  const propose = useMutation({
    mutationFn: () => proposeRematch(code, playerId),
    onSuccess: apply,
    onError: refresh,
  });
  const decline = useMutation({
    mutationFn: () => declineRematch(code, playerId),
    onSuccess: () => {
      router.push("/");
      // Solo el almacenamiento: vaciar el estado repintaría la partida como anónima al salir.
      clearSession();
    },
    onError: refresh,
  });
  const error = propose.error ?? decline.error;

  const pending = propose.isPending || decline.isPending;

  // Los botones siguen recibiendo clics mientras están inactivos: aquí se descartan.
  return {
    propose: () => {
      if (!pending) propose.mutate();
    },
    decline: () => {
      if (!pending) decline.mutate();
    },
    pending,
    errorCode: error ? getErrorCode(error) : null,
  };
}

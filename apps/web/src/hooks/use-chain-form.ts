"use client";

import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { CHAIN_LENGTH, validateChain, type ChainError, type ChainErrorReason } from "@adivina/shared";
import { confirmChain } from "@/lib/api";
import { getChainErrors, getErrorCode } from "@/lib/utils";
import { useApplyView } from "./use-apply-view";

const emptyChain = () => Array.from({ length: CHAIN_LENGTH }, () => "");

function byIndex(errors: ChainError[]): (ChainErrorReason | null)[] {
  return emptyChain().map((_, index) => errors.find((error) => error.index === index)?.reason ?? null);
}

export function useChainForm(code: string, playerId: string) {
  const [words, setWords] = useState(emptyChain);
  const [errors, setErrors] = useState<(ChainErrorReason | null)[]>(() => byIndex([]));
  const { apply, refresh } = useApplyView(code);

  const mutation = useMutation({
    mutationFn: (chain: string[]) => confirmChain(code, playerId, chain),
    onSuccess: apply,
    onError: (error) => {
      if (getErrorCode(error) === "CHAIN_ALREADY_CONFIRMED") return refresh();
      setErrors(byIndex(getChainErrors(error)));
    },
  });

  function setWord(index: number, value: string) {
    setWords((current) => current.map((word, position) => (position === index ? value : word)));
  }

  function submit() {
    const validation = validateChain(words);
    setErrors(byIndex(validation.ok ? [] : validation.errors));
    if (validation.ok) mutation.mutate(validation.words);
  }

  const errorCode = mutation.error ? getErrorCode(mutation.error) : null;
  return {
    words,
    errors,
    setWord,
    submit,
    pending: mutation.isPending,
    errorCode: errorCode === "CHAIN_ALREADY_CONFIRMED" ? null : errorCode,
  };
}

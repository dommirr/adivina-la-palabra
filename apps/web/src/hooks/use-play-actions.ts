"use client";

import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { keepLetters, type PlayView } from "@adivina/shared";
import { requestHint, sendGuess } from "@/lib/api";
import { ERROR_MESSAGES, PLAY_TEXT } from "@/lib/messages";
import { getErrorCode } from "@/lib/utils";
import { useApplyView } from "./use-apply-view";

interface PlayActionsInput {
  code: string;
  playerId: string;
  moveCount: number;
  myTurn: boolean;
  canHint: boolean;
  current: PlayView["board"]["current"];
}

const OUTDATED = ["STALE_MOVE", "NOT_YOUR_TURN", "WRONG_PHASE"];

export function usePlayActions({ code, playerId, moveCount, myTurn, canHint, current }: PlayActionsInput) {
  const { apply, refresh } = useApplyView(code);
  const [draft, setDraft] = useState({ key: "", text: "" });
  const [warning, setWarning] = useState<{ move: number; text: string | null }>({ move: 0, text: null });
  // El aviso solo vale para la jugada en la que salió.
  const notice = warning.move === moveCount ? warning.text : null;
  const setNotice = (text: string | null) => setWarning({ move: moveCount, text });
  const key = current ? `${current.number}:${current.visible}` : "";
  const missing = current ? current.length - current.visible.length : 0;
  const rest = draft.key === key ? draft.text : "";

  function fail(error: unknown) {
    const errorCode = getErrorCode(error);
    if (OUTDATED.includes(errorCode)) refresh();
    setNotice(errorCode === "STALE_MOVE" ? null : ERROR_MESSAGES[errorCode].detail);
  }

  const guess = useMutation({
    mutationFn: (word: string) => sendGuess(code, playerId, word, moveCount),
    onSuccess: (view) => {
      setDraft({ key: "", text: "" });
      apply(view);
    },
    onError: fail,
  });
  const hint = useMutation({
    mutationFn: () => requestHint(code, playerId, moveCount),
    onSuccess: apply,
    onError: fail,
  });
  const pending = guess.isPending || hint.isPending;

  /** Mientras se compone una tilde no se filtra: el teclado aún no ha puesto la letra. */
  function setRest(value: string, composing = false) {
    setNotice(null);
    setDraft({ key, text: composing ? value : keepLetters(value).slice(0, missing) });
  }

  function submit() {
    if (!current || !myTurn || pending) return;
    if (rest.length < missing) return setNotice(PLAY_TEXT.incomplete);
    setNotice(null);
    guess.mutate(current.visible + rest);
  }

  function askHint() {
    if (!canHint || pending) return;
    setNotice(null);
    hint.mutate();
  }

  return { rest, setRest, missing, submit, askHint, pending, notice };
}

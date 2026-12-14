"use client";

import { useState } from "react";
import { validateNickname } from "@adivina/shared";
import { ERROR_MESSAGES, NICKNAME_MESSAGES, type AppErrorCode } from "@/lib/messages";
import { Button } from "./ui/button";
import { Field } from "./ui/field";

interface NicknameFormProps {
  idPrefix: string;
  submitLabel: string;
  pending: boolean;
  serverError?: AppErrorCode | null;
  onSubmit: (nickname: string) => void;
  children?: React.ReactNode;
  canSubmit?: boolean;
}

/** Los errores de apodo se muestran junto al campo; el resto los pinta quien usa el formulario. */
export function NicknameForm({
  idPrefix,
  submitLabel,
  pending,
  serverError,
  onSubmit,
  children,
  canSubmit = true,
}: NicknameFormProps) {
  const [nickname, setNickname] = useState("");
  const [localError, setLocalError] = useState<string | null>(null);

  const serverNicknameError =
    serverError === "NICKNAME_TAKEN" || serverError === "NICKNAME_INVALID"
      ? ERROR_MESSAGES[serverError].detail
      : null;

  function handleSubmit(event: React.SyntheticEvent) {
    event.preventDefault();
    const result = validateNickname(nickname);
    if (!result.ok) return setLocalError(NICKNAME_MESSAGES[result.reason]);
    setLocalError(null);
    onSubmit(result.nickname);
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      {children}
      <Field
        id={`${idPrefix}-nickname`}
        label="Tu apodo"
        value={nickname}
        autoComplete="nickname"
        onChange={(event) => setNickname(event.target.value)}
        error={localError ?? serverNicknameError}
      />
      <Button type="submit" disabled={pending || !canSubmit}>
        {pending ? "Un momento…" : submitLabel}
      </Button>
    </form>
  );
}

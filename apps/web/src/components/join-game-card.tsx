"use client";

import { useState } from "react";
import { isValidCode, normalizeCode } from "@adivina/shared";
import { useJoinGame } from "@/hooks/use-join-game";
import { ERROR_MESSAGES } from "@/lib/messages";
import { NicknameForm } from "./nickname-form";
import { Card } from "./ui/card";
import { Field } from "./ui/field";

const CODE_ERROR = "El código tiene 6 caracteres, por ejemplo K7M2QX.";

interface JoinGameCardProps {
  /** Con código fijo (enlace de invitación) no se pide el código. */
  fixedCode?: string;
  title?: string;
}

export function JoinGameCard({ fixedCode, title = "Unirme con un código" }: JoinGameCardProps) {
  const { join, pending, errorCode } = useJoinGame();
  const [code, setCode] = useState("");
  const [codeError, setCodeError] = useState<string | null>(null);
  const current = normalizeCode(fixedCode ?? code);

  function submit(nickname: string) {
    if (!isValidCode(current)) return setCodeError(CODE_ERROR);
    setCodeError(null);
    join({ code: current, nickname });
  }

  const showBanner = errorCode && errorCode !== "NICKNAME_INVALID" && errorCode !== "NICKNAME_TAKEN";
  return (
    <Card title={title}>
      <NicknameForm idPrefix="join" submitLabel="Unirme" pending={pending} serverError={errorCode} onSubmit={submit}>
        {fixedCode ? null : (
          <Field id="join-code" label="Código de la partida" value={code} maxLength={12} autoCapitalize="characters" autoComplete="off" onChange={(event) => setCode(event.target.value)} error={codeError} />
        )}
      </NicknameForm>
      {showBanner ? (
        <p role="alert" className="mt-3 text-sm text-danger">
          {ERROR_MESSAGES[errorCode].title}. {ERROR_MESSAGES[errorCode].detail}
        </p>
      ) : null}
    </Card>
  );
}

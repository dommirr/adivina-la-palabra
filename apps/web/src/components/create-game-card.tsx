"use client";

import { useCreateGame } from "@/hooks/use-create-game";
import { ERROR_MESSAGES } from "@/lib/messages";
import { NicknameForm } from "./nickname-form";
import { Card } from "./ui/card";

export function CreateGameCard() {
  const { create, pending, errorCode } = useCreateGame();
  return (
    <Card title="Crear partida">
      <NicknameForm idPrefix="create" submitLabel="Crear partida" pending={pending} serverError={errorCode} onSubmit={create} />
      {errorCode && errorCode !== "NICKNAME_INVALID" ? (
        <p role="alert" className="mt-3 text-sm text-danger">
          {ERROR_MESSAGES[errorCode].detail}
        </p>
      ) : null}
    </Card>
  );
}

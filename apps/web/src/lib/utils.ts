import { isAxiosError } from "axios";
import { GAME_ERROR_CODES, type GameErrorCode } from "@adivina/shared";
import type { AppErrorCode } from "./messages";

export function buildInviteLink(origin: string, code: string): string {
  return `${origin}/partida/${code}`;
}

function isGameErrorCode(value: unknown): value is GameErrorCode {
  return typeof value === "string" && (GAME_ERROR_CODES as readonly string[]).includes(value);
}

/** Traduce un error de Axios al código estable del contrato. */
export function getErrorCode(error: unknown): AppErrorCode {
  if (!isAxiosError(error)) return "UNKNOWN";
  const data: unknown = error.response?.data;
  if (typeof data === "object" && data !== null && "code" in data) {
    const { code } = data as { code: unknown };
    if (isGameErrorCode(code)) return code;
  }
  return "UNKNOWN";
}

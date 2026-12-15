import { isAxiosError } from "axios";
import { GAME_ERROR_CODES, type ChainError, type GameErrorCode, type GameView } from "@adivina/shared";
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

export function toUpper(word: string): string {
  return word.toLocaleUpperCase("es");
}

export function rivalName(game: GameView): string {
  return game.players.find((player) => player.role !== game.me.role)?.nickname ?? "tu rival";
}

export function getChainErrors(error: unknown): ChainError[] {
  if (!isAxiosError<{ details?: ChainError[] }>(error)) return [];
  return error.response?.data?.details ?? [];
}

/** Una respuesta que llega tarde no debe pisar una vista más nueva. */
export function newestView(current: GameView | undefined, next: GameView): GameView {
  if (current && (current.status === "ended" || current.moveCount > next.moveCount)) return current;
  return next;
}

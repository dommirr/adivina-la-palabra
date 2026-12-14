import type { GameErrorCode, NicknameInvalidReason } from "@adivina/shared";

export type AppErrorCode = GameErrorCode | "UNKNOWN";

export const ERROR_MESSAGES: Record<AppErrorCode, { title: string; detail: string }> = {
  GAME_NOT_FOUND: {
    title: "No encontramos la partida",
    detail: "Revisa el código o pide un enlace nuevo. Puede que haya caducado.",
  },
  GAME_FULL: {
    title: "La partida ya está completa",
    detail: "Ya hay dos jugadores. Puedes crear una partida nueva.",
  },
  NICKNAME_TAKEN: {
    title: "Ese apodo ya está en uso",
    detail: "Elige otro apodo distinto al de tu rival.",
  },
  NICKNAME_INVALID: {
    title: "El apodo no es válido",
    detail: "Debe tener entre 2 y 20 caracteres.",
  },
  NOT_A_PLAYER: {
    title: "No perteneces a esta partida",
    detail: "Únete con el enlace o el código.",
  },
  UNKNOWN: {
    title: "Algo salió mal",
    detail: "No pudimos completar la acción. Inténtalo de nuevo.",
  },
};

export const NICKNAME_MESSAGES: Record<NicknameInvalidReason, string> = {
  too_short: "El apodo debe tener al menos 2 caracteres.",
  too_long: "El apodo no puede pasar de 20 caracteres.",
  invalid_chars: "El apodo tiene caracteres no permitidos.",
};

export const TEXT = {
  appName: "Adivina la palabra",
  tagline: "Dos jugadores, cinco palabras cada uno.",
  backHome: "Volver al inicio",
  loading: "Cargando…",
};

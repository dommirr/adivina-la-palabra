import {
  HIDDEN_WORDS,
  WORD_MAX_LENGTH,
  WORD_MIN_LENGTH,
  type ChainErrorReason,
  type EndReason,
  type GameErrorCode,
  type HistoryKind,
  type NicknameInvalidReason,
} from "@adivina/shared";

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
  CHAIN_INVALID: {
    title: "Revisa tus palabras",
    detail: "Alguna palabra de la cadena no es válida.",
  },
  CHAIN_ALREADY_CONFIRMED: {
    title: "Ya confirmaste",
    detail: "Tus palabras ya están guardadas.",
  },
  WRONG_PHASE: {
    title: "La partida cambió",
    detail: "Esa acción ya no está disponible.",
  },
  NOT_YOUR_TURN: {
    title: "No es tu turno",
    detail: "Espera a que juegue tu rival.",
  },
  STALE_MOVE: {
    title: "La partida cambió",
    detail: "Vuelve a intentarlo.",
  },
  GUESS_INVALID: {
    title: "Intento no válido",
    detail: "Completa la palabra solo con letras. No has perdido el turno.",
  },
  HINT_UNAVAILABLE: {
    title: "No hay más letras",
    detail: "No se puede revelar la última letra.",
  },
  REMATCH_UNAVAILABLE: {
    title: "No hay revancha",
    detail: "La propuesta ya no está disponible.",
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

export const CHAIN_MESSAGES: Record<ChainErrorReason, string> = {
  empty: "Escribe una palabra.",
  too_short: `Debe tener al menos ${WORD_MIN_LENGTH} letras.`,
  too_long: `No puede pasar de ${WORD_MAX_LENGTH} letras.`,
  invalid_chars: "Solo letras, sin espacios, números ni signos.",
  duplicate: "Esta palabra ya está en tu cadena.",
};

export const CHAIN_TEXT = {
  title: "Escribe tus palabras",
  help: "Cinco palabras relacionadas entre sí. Tu rival verá la primera y adivinará las otras cuatro en orden.",
  fieldLabel: (index: number) => (index === 0 ? "Palabra 1 (tu rival la verá)" : `Palabra ${index + 1}`),
  submit: "Confirmar palabras",
  pending: "Un momento…",
  waitingTitle: "Palabras confirmadas",
  waiting: (rival: string) => `Esperando a que ${rival} confirme…`,
  myWords: "Tus palabras",
};

export const PLAY_TEXT = {
  title: "Adivina",
  myTurn: "Tu turno",
  rivalTurn: (rival: string) => `Turno de ${rival}`,
  boardLabel: "Palabras de tu rival",
  currentWord: (number: number, known: string, length: number) =>
    `Palabra ${number}: empieza por ${known}, ${length} letras.`,
  guessLabel: (missing: number) => (missing === 1 ? "Falta 1 letra" : `Faltan ${missing} letras`),
  guess: "Adivinar",
  incomplete: "Completa todas las letras. No has perdido el turno.",
  waitTurn: (rival: string) => `Espera: es el turno de ${rival}.`,
  hint: "Pedir letra",
  hintCost: "Pierdes el turno.",
  hintBlocked: {
    last_letter: "No se puede revelar la última letra.",
    not_your_turn: "Solo puedes pedir letra en tu turno.",
  },
  progressLabel: "Avance",
  you: "Tú",
  progress: (solved: number) => `${solved} de ${HIDDEN_WORDS}`,
  historyTitle: "Tu historial",
  historyEmpty: "Aún no has jugado.",
  historyWord: (number: number) => `palabra ${number}`,
};

export const HISTORY_LABELS: Record<HistoryKind, { label: string; icon: string }> = {
  hit: { label: "Acierto", icon: "✓" },
  miss: { label: "Fallo", icon: "✗" },
  hint: { label: "Pista", icon: "?" },
};

export const RESULT_TEXT = {
  won: "¡Ganaste!",
  lost: (rival: string) => `Ganó ${rival}`,
  myChain: "Tus palabras",
  rivalChain: (rival: string) => `Palabras de ${rival}`,
  propose: "Proponer revancha",
  waiting: "Esperando respuesta…",
  offered: (rival: string) => `${rival} propone revancha.`,
  accept: "Aceptar",
  decline: "Rechazar",
};

export const ENDED_TEXT: Record<EndReason, { me: string; rival: string }> = {
  player_left: { me: "Saliste de la partida.", rival: "Tu rival se fue de la partida." },
  expired: {
    me: "La partida caducó por falta de actividad.",
    rival: "La partida caducó por falta de actividad.",
  },
  rematch_declined: { me: "Rechazaste la revancha.", rival: "Tu rival rechazó la revancha." },
};

export const THEME_TEXT = { dark: "Tema oscuro" };

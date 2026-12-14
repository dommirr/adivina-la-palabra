export interface Session {
  code: string;
  playerId: string;
}

const KEY = "alp:session";

function storage(): Storage | null {
  return typeof window === "undefined" ? null : window.sessionStorage;
}

/** Identidad por pestaña: `sessionStorage` sobrevive a la recarga pero no se comparte. */
export function readSession(): Session | null {
  const raw = storage()?.getItem(KEY);
  if (!raw) return null;
  try {
    const value: unknown = JSON.parse(raw);
    if (typeof value !== "object" || value === null) return null;
    const { code, playerId } = value as Record<string, unknown>;
    return typeof code === "string" && typeof playerId === "string" ? { code, playerId } : null;
  } catch {
    return null;
  }
}

export function writeSession(session: Session): void {
  storage()?.setItem(KEY, JSON.stringify(session));
}

export function clearSession(): void {
  storage()?.removeItem(KEY);
}

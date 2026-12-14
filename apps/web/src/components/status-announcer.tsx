import type { GameStatus } from "@adivina/shared";

const ANNOUNCEMENTS: Record<GameStatus, string> = {
  waiting: "Esperando a tu rival.",
  preparing: "Tu rival se unió. ¡La partida está lista!",
  ended: "La partida terminó.",
};

/** Región viva persistente: los lectores de pantalla oyen los cambios de fase. */
export function StatusAnnouncer({ status }: { status: GameStatus | null }) {
  return (
    <p role="status" aria-live="polite" className="sr-only">
      {status ? ANNOUNCEMENTS[status] : ""}
    </p>
  );
}

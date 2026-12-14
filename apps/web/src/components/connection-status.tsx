import type { ConnectionState } from "@/hooks/use-game-socket";

export function ConnectionStatus({ state }: { state: ConnectionState }) {
  return (
    <p role="status" aria-live="polite" className="min-h-6 text-sm text-muted">
      {state === "reconnecting" ? "Reconectando…" : null}
    </p>
  );
}

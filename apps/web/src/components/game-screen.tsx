"use client";

import { useFocusOnChange } from "@/hooks/use-focus-on-change";
import { useGame } from "@/hooks/use-game";
import { useGameSocket } from "@/hooks/use-game-socket";
import { ConnectionStatus } from "./connection-status";
import { ErrorScreen } from "./error-screen";
import { GameContent } from "./game-content";
import { JoinGameCard } from "./join-game-card";
import { StatusAnnouncer } from "./status-announcer";
import { Screen } from "./ui/card";
import { LoadingScreen } from "./ui/spinner";

export function GameScreen({ code }: { code: string }) {
  const state = useGame(code);
  const connection = useGameSocket(code, state.kind === "data" ? state.playerId : null);
  const screenKey = state.kind === "data" ? `${state.game.status}:${Boolean(state.game.preparation?.myChain)}` : null;
  const content = useFocusOnChange<HTMLDivElement>(screenKey);

  return (
    <Screen>
      <h1 className="sr-only">Adivina la palabra</h1>
      <StatusAnnouncer game={state.kind === "data" ? state.game : null} />
      {state.kind === "loading" ? <LoadingScreen /> : null}
      {state.kind === "anonymous" ? <JoinGameCard fixedCode={code} title="Unirme a la partida" /> : null}
      {state.kind === "error" ? <ErrorScreen code={state.code} /> : null}
      {state.kind === "data" ? (
        <div ref={content} tabIndex={-1} className="w-full outline-none">
          <GameContent game={state.game} playerId={state.playerId} />
        </div>
      ) : null}
      {state.kind === "data" ? <ConnectionStatus state={connection} /> : null}
    </Screen>
  );
}

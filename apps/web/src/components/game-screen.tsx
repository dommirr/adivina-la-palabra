"use client";

import { useGame } from "@/hooks/use-game";
import { useGameSocket } from "@/hooks/use-game-socket";
import { ConnectionStatus } from "./connection-status";
import { ErrorScreen } from "./error-screen";
import { GameEndedScreen } from "./game-ended-screen";
import { JoinGameCard } from "./join-game-card";
import { StatusAnnouncer } from "./status-announcer";
import { PreparationScreen } from "./preparation-screen";
import { Screen } from "./ui/card";
import { LoadingScreen } from "./ui/spinner";
import { WaitingRoom } from "./waiting-room";

export function GameScreen({ code }: { code: string }) {
  const state = useGame(code);
  const connection = useGameSocket(code, state.kind === "data" ? state.playerId : null);

  return (
    <Screen>
      <h1 className="sr-only">Adivina la palabra</h1>
      <StatusAnnouncer status={state.kind === "data" ? state.game.status : null} />
      {state.kind === "loading" ? <LoadingScreen /> : null}
      {state.kind === "anonymous" ? <JoinGameCard fixedCode={code} title="Unirme a la partida" /> : null}
      {state.kind === "error" ? <ErrorScreen code={state.code} /> : null}
      {state.kind === "data" && state.game.status === "waiting" ? (
        <WaitingRoom game={state.game} origin={window.location.origin} />
      ) : null}
      {state.kind === "data" && state.game.status === "preparing" ? <PreparationScreen game={state.game} /> : null}
      {state.kind === "data" && state.game.status === "ended" ? <GameEndedScreen endedBy={state.game.endedBy} /> : null}
      {state.kind === "data" ? <ConnectionStatus state={connection} /> : null}
    </Screen>
  );
}

import type { GameView } from "@adivina/shared";
import { GameEndedScreen } from "./game-ended-screen";
import { PlayScreen } from "./play-screen";
import { PreparationScreen } from "./preparation-screen";
import { ResultScreen } from "./result-screen";
import { LoadingScreen } from "./ui/spinner";
import { WaitingRoom } from "./waiting-room";

/** Pantalla que corresponde a la fase de la partida. */
export function GameContent({ game, playerId }: { game: GameView; playerId: string }) {
  switch (game.status) {
    case "waiting":
      return <WaitingRoom game={game} origin={window.location.origin} />;
    case "preparing":
      return <PreparationScreen game={game} playerId={playerId} />;
    case "playing":
      return game.play ? <PlayScreen game={game} play={game.play} playerId={playerId} /> : <LoadingScreen />;
    case "finished":
      return game.result ? <ResultScreen game={game} result={game.result} playerId={playerId} /> : <LoadingScreen />;
    case "ended":
      return <GameEndedScreen endReason={game.endReason} endedBy={game.endedBy} />;
  }
}

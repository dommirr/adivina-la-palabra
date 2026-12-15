import type { GameView } from "@adivina/shared";
import { rivalName } from "@/lib/utils";
import { ChainForm } from "./chain-form";
import { ChainWaiting } from "./chain-waiting";

interface PreparationScreenProps {
  game: GameView;
  playerId: string;
}

export function PreparationScreen({ game, playerId }: PreparationScreenProps) {
  const myChain = game.preparation?.myChain;
  if (myChain) return <ChainWaiting words={myChain} rival={rivalName(game)} />;
  return <ChainForm code={game.code} playerId={playerId} />;
}

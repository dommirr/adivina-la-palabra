import type { GameView, ResultView } from "@adivina/shared";
import { RESULT_TEXT } from "@/lib/messages";
import { rivalName } from "@/lib/utils";
import { ChainsReveal } from "./chains-reveal";
import { RematchControls } from "./rematch-controls";
import { Card } from "./ui/card";

interface ResultScreenProps {
  game: GameView;
  result: ResultView;
  playerId: string;
}

export function ResultScreen({ game, result, playerId }: ResultScreenProps) {
  const rival = rivalName(game);
  return (
    <Card title={result.winner === "me" ? RESULT_TEXT.won : RESULT_TEXT.lost(rival)}>
      <div className="flex flex-col gap-6">
        <ChainsReveal
          chains={[
            { title: RESULT_TEXT.myChain, words: result.myChain },
            { title: RESULT_TEXT.rivalChain(rival), words: result.rivalChain },
          ]}
        />
        <RematchControls code={game.code} playerId={playerId} rematch={result.rematch} rival={rival} />
      </div>
    </Card>
  );
}

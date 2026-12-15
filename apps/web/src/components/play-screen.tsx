"use client";

import type { GameView, PlayView } from "@adivina/shared";
import { usePlayActions } from "@/hooks/use-play-actions";
import { PLAY_TEXT } from "@/lib/messages";
import { rivalName } from "@/lib/utils";
import { Board } from "./board";
import { GuessForm } from "./guess-form";
import { HintButton } from "./hint-button";
import { HistoryList } from "./history-list";
import { ProgressSummary } from "./progress-summary";
import { TurnIndicator } from "./turn-indicator";
import { Card } from "./ui/card";

interface PlayScreenProps {
  game: GameView;
  play: PlayView;
  playerId: string;
}

export function PlayScreen({ game, play, playerId }: PlayScreenProps) {
  const rival = rivalName(game);
  const { current } = play.board;
  const actions = usePlayActions({
    code: game.code,
    playerId,
    moveCount: game.moveCount,
    myTurn: play.turn === "me",
    canHint: play.canHint,
    current,
  });

  return (
    <Card title={PLAY_TEXT.title}>
      <div className="flex flex-col gap-4">
        <TurnIndicator turn={play.turn} rival={rival} />
        <ProgressSummary mine={play.mySolved} rivalSolved={play.rivalSolved} rival={rival} />
        <Board board={play.board} />
        {current ? (
          <GuessForm
            visible={current.visible}
            missing={actions.missing}
            value={actions.rest}
            myTurn={play.turn === "me"}
            pending={actions.pending}
            rival={rival}
            onChange={actions.setRest}
            onSubmit={actions.submit}
          />
        ) : null}
        {actions.notice ? (
          <p role="alert" className="text-sm text-danger">
            {actions.notice}
          </p>
        ) : null}
        <HintButton
          canHint={play.canHint}
          blockedReason={play.hintBlockedReason}
          pending={actions.pending}
          onAsk={actions.askHint}
        />
        <HistoryList entries={play.history} />
      </div>
    </Card>
  );
}

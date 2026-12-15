import type { Game, GameView, PlayerView } from '@adivina/shared';
import { buildPlayView, buildPreparationView, buildResultView } from '@adivina/shared';

function toPlayerView({ nickname, role }: { nickname: string; role: PlayerView['role'] }): PlayerView {
  return { nickname, role };
}

/** Vista pública de una partida para un jugador; nunca expone ids ni datos del rival. */
export function toGameView(game: Game, playerId: string): GameView | null {
  const me = game.players.find((player) => player.id === playerId);
  if (!me) return null;
  return {
    code: game.code,
    status: game.status,
    endReason: game.endReason,
    endedBy: game.leftRole === null ? null : game.leftRole === me.role ? 'me' : 'rival',
    players: game.players.map(toPlayerView),
    me: toPlayerView(me),
    moveCount: game.moveCount,
    preparation: buildPreparationView(game, me.role),
    play: buildPlayView(game, me.role),
    result: buildResultView(game, me.role),
  };
}

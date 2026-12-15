import { Body, Controller, Get, Headers, HttpCode, Param, Post, Put, ValidationPipe } from '@nestjs/common';
import type { GameErrorCode, GameSessionResponse, GameView } from '@adivina/shared';
import { PLAYER_ID_HEADER } from '@adivina/shared';
import { ConfirmChainDto } from './dto/confirm-chain.dto.js';
import { CreateGameDto } from './dto/create-game.dto.js';
import { GuessDto } from './dto/guess.dto.js';
import { JoinGameDto } from './dto/join-game.dto.js';
import { MoveDto } from './dto/move.dto.js';
import { gameError } from './game-errors.js';
import { GamesService } from './games.service.js';

/** Cada cuerpo responde con su propio código cuando no tiene la forma esperada. */
const validate = (code: GameErrorCode) => new ValidationPipe({ exceptionFactory: () => gameError(code) });

@Controller('games')
export class GamesController {
  constructor(private readonly games: GamesService) {}

  @Post()
  create(@Body(validate('NICKNAME_INVALID')) dto: CreateGameDto): GameSessionResponse {
    return this.games.createGame(dto.nickname);
  }

  @Post(':code/join')
  @HttpCode(200)
  join(
    @Param('code') code: string,
    @Body(validate('NICKNAME_INVALID')) dto: JoinGameDto,
    @Headers(PLAYER_ID_HEADER) playerId?: string,
  ): GameSessionResponse {
    return this.games.joinGame(code, dto.nickname, playerId);
  }

  @Get(':code')
  get(@Param('code') code: string, @Headers(PLAYER_ID_HEADER) playerId?: string): GameView {
    return this.games.getGameFor(code, playerId);
  }

  @Put(':code/chain')
  confirmChain(
    @Param('code') code: string,
    @Body(validate('CHAIN_INVALID')) dto: ConfirmChainDto,
    @Headers(PLAYER_ID_HEADER) playerId?: string,
  ): GameView {
    return this.games.confirmChain(code, playerId, dto.words);
  }

  @Post(':code/guess')
  @HttpCode(200)
  guess(
    @Param('code') code: string,
    @Body(validate('GUESS_INVALID')) dto: GuessDto,
    @Headers(PLAYER_ID_HEADER) playerId?: string,
  ): GameView {
    return this.games.guess(code, playerId, dto.guess, dto.moveCount);
  }

  @Post(':code/hint')
  @HttpCode(200)
  hint(
    @Param('code') code: string,
    @Body(validate('STALE_MOVE')) dto: MoveDto,
    @Headers(PLAYER_ID_HEADER) playerId?: string,
  ): GameView {
    return this.games.hint(code, playerId, dto.moveCount);
  }

  @Post(':code/rematch')
  @HttpCode(200)
  rematch(@Param('code') code: string, @Headers(PLAYER_ID_HEADER) playerId?: string): GameView {
    return this.games.rematch(code, playerId);
  }

  @Post(':code/rematch/decline')
  @HttpCode(200)
  declineRematch(@Param('code') code: string, @Headers(PLAYER_ID_HEADER) playerId?: string): GameView {
    return this.games.declineRematch(code, playerId);
  }
}

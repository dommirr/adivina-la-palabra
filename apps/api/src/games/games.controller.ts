import {
  Body,
  Controller,
  Get,
  Headers,
  HttpCode,
  Param,
  Post,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import type { GameSessionResponse, GameView } from '@adivina/shared';
import { PLAYER_ID_HEADER } from '@adivina/shared';
import { CreateGameDto } from './dto/create-game.dto.js';
import { JoinGameDto } from './dto/join-game.dto.js';
import { gameError } from './game-errors.js';
import { GamesService } from './games.service.js';

@Controller('games')
@UsePipes(new ValidationPipe({ exceptionFactory: () => gameError('NICKNAME_INVALID') }))
export class GamesController {
  constructor(private readonly games: GamesService) {}

  @Post()
  create(@Body() dto: CreateGameDto): GameSessionResponse {
    return this.games.createGame(dto.nickname);
  }

  @Post(':code/join')
  @HttpCode(200)
  join(
    @Param('code') code: string,
    @Body() dto: JoinGameDto,
    @Headers(PLAYER_ID_HEADER) playerId?: string,
  ): GameSessionResponse {
    return this.games.joinGame(code, dto.nickname, playerId);
  }

  @Get(':code')
  get(@Param('code') code: string, @Headers(PLAYER_ID_HEADER) playerId?: string): GameView {
    return this.games.getGameFor(code, playerId);
  }
}

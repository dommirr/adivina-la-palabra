import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { GamesModule } from './games/games.module.js';

@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true }), GamesModule],
})
export class AppModule {}

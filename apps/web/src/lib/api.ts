import axios from "axios";
import {
  PLAYER_ID_HEADER,
  type GameSessionResponse,
  type GameView,
} from "@adivina/shared";

const client = axios.create({
  baseURL: `${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001"}/api`,
});

export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";

export async function createGame(nickname: string): Promise<GameSessionResponse> {
  const { data } = await client.post<GameSessionResponse>("/games", { nickname });
  return data;
}

export async function joinGame(
  code: string,
  nickname: string,
  playerId?: string,
): Promise<GameSessionResponse> {
  const headers = playerId ? { [PLAYER_ID_HEADER]: playerId } : undefined;
  const { data } = await client.post<GameSessionResponse>(`/games/${code}/join`, { nickname }, { headers });
  return data;
}

export async function getGame(code: string, playerId: string): Promise<GameView> {
  const { data } = await client.get<GameView>(`/games/${code}`, {
    headers: { [PLAYER_ID_HEADER]: playerId },
  });
  return data;
}

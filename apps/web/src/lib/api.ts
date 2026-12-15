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

/** Acción sobre una partida ya empezada; devuelve la vista actualizada. */
async function act(method: "put" | "post", path: string, playerId: string, body?: unknown): Promise<GameView> {
  const { data } = await client.request<GameView>({
    method,
    url: path,
    data: body,
    headers: { [PLAYER_ID_HEADER]: playerId },
  });
  return data;
}

export const confirmChain = (code: string, playerId: string, words: string[]) =>
  act("put", `/games/${code}/chain`, playerId, { words });

export const sendGuess = (code: string, playerId: string, guess: string, moveCount: number) =>
  act("post", `/games/${code}/guess`, playerId, { guess, moveCount });

export const requestHint = (code: string, playerId: string, moveCount: number) =>
  act("post", `/games/${code}/hint`, playerId, { moveCount });

export const proposeRematch = (code: string, playerId: string) =>
  act("post", `/games/${code}/rematch`, playerId);

export const declineRematch = (code: string, playerId: string) =>
  act("post", `/games/${code}/rematch/decline`, playerId);

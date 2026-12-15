import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render } from "@testing-library/react";
import { AxiosError, AxiosHeaders } from "axios";
import type { GameView, PlayView, ResultView } from "@adivina/shared";

export function gameView(overrides: Partial<GameView> = {}): GameView {
  return {
    code: "ABCD23",
    status: "preparing",
    endReason: null,
    endedBy: null,
    players: [
      { nickname: "Ana", role: "creator" },
      { nickname: "Luis", role: "guest" },
    ],
    me: { nickname: "Ana", role: "creator" },
    moveCount: 2,
    preparation: null,
    play: null,
    result: null,
    ...overrides,
  };
}

export function playView(overrides: Partial<PlayView> = {}): PlayView {
  return {
    turn: "me",
    board: { total: 5, revealed: ["sol"], current: { number: 2, length: 5, visible: "P" } },
    mySolved: 0,
    rivalSolved: 0,
    history: [],
    canHint: true,
    hintBlockedReason: null,
    ...overrides,
  };
}

export function resultView(overrides: Partial<ResultView> = {}): ResultView {
  return {
    winner: "me",
    myChain: ["mar", "ola", "surf", "tabla", "madera"],
    rivalChain: ["sol", "playa", "arena", "castillo", "torre"],
    rematch: { me: false, rival: false },
    ...overrides,
  };
}

export function apiError(status: number, code: string, details?: unknown) {
  const config = { headers: new AxiosHeaders() };
  const response = { status, statusText: "", headers: {}, config, data: { code, details } };
  return new AxiosError("falló", "ERR", config, undefined, response);
}

export function renderWithClient(ui: React.ReactElement) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>);
}

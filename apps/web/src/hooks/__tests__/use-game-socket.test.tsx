import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, act } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { GAME_UPDATED_EVENT, type GameView } from "@adivina/shared";
import { gameView } from "@/test/views";
import { useGameSocket } from "../use-game-socket";

type Handler = (payload?: unknown) => void;
const handlers = new Map<string, Handler>();
const socket = { on: vi.fn((event: string, handler: Handler) => handlers.set(event, handler)), close: vi.fn(), connect: vi.fn() };

vi.mock("socket.io-client", () => ({ io: () => socket }));

const client = new QueryClient();
const invalidate = vi.spyOn(client, "invalidateQueries");

function wrapper({ children }: { children: React.ReactNode }) {
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

beforeEach(() => {
  handlers.clear();
  vi.clearAllMocks();
});

describe("useGameSocket", () => {
  it("pasa a conectado y a reconectando según el socket", () => {
    const { result } = renderHook(() => useGameSocket("ABCD23", "p1"), { wrapper });
    act(() => handlers.get("connect")?.());
    expect(result.current).toBe("connected");
    act(() => handlers.get("disconnect")?.());
    expect(result.current).toBe("reconnecting");
  });

  it("un handshake rechazado por partida inexistente invalida la consulta y no reintenta", () => {
    renderHook(() => useGameSocket("ABCD23", "p1"), { wrapper });
    act(() => handlers.get("connect_error")?.(new Error("GAME_NOT_FOUND")));
    expect(invalidate).toHaveBeenCalledWith({ queryKey: ["game", "ABCD23"] });
    expect(socket.close).toHaveBeenCalled();
  });

  it("un GET en vuelo no pisa la vista más nueva que llega por el socket", async () => {
    const queryKey = ["game", "ABCD23"];
    client.setQueryData(queryKey, gameView({ moveCount: 1 }));
    let answer: (view: GameView) => void = () => {};
    const staleGet = client
      .fetchQuery({ queryKey, queryFn: () => new Promise<GameView>((resolve) => (answer = resolve)), staleTime: 0 })
      .catch(() => undefined);
    renderHook(() => useGameSocket("ABCD23", "p1"), { wrapper });

    await act(async () => handlers.get(GAME_UPDATED_EVENT)?.(gameView({ moveCount: 2 })));
    await act(async () => {
      answer(gameView({ moveCount: 1 }));
      await staleGet;
    });

    expect(client.getQueryData<GameView>(queryKey)?.moveCount).toBe(2);
  });

  it("no abre socket sin identidad", () => {
    renderHook(() => useGameSocket("ABCD23", null), { wrapper });
    expect(handlers.size).toBe(0);
  });
});

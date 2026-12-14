import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, act } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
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

  it("no abre socket sin identidad", () => {
    renderHook(() => useGameSocket("ABCD23", null), { wrapper });
    expect(handlers.size).toBe(0);
  });
});

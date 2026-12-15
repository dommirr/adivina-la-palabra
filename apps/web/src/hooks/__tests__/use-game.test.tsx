import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import { AxiosError, AxiosHeaders } from "axios";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { GameView } from "@adivina/shared";
import { getGame } from "@/lib/api";
import { readSession, writeSession } from "@/lib/session";
import { useSessionStore } from "@/store/session-store";
import { useGame } from "../use-game";

vi.mock("@/lib/api", () => ({ getGame: vi.fn() }));

const view: GameView = {
  code: "ABCD23",
  status: "waiting",
  endReason: null,
  endedBy: null,
  players: [{ nickname: "Ana", role: "creator" }],
  me: { nickname: "Ana", role: "creator" },
  moveCount: 0,
  preparation: null,
  play: null,
  result: null,
};

function wrapper({ children }: { children: React.ReactNode }) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

function apiError(status: number, code: string) {
  const config = { headers: new AxiosHeaders() };
  return new AxiosError("falló", "ERR", config, undefined, {
    status,
    statusText: "",
    headers: {},
    config,
    data: { code },
  });
}

beforeEach(() => {
  vi.mocked(getGame).mockReset();
  useSessionStore.setState({ session: null, hydrated: false });
});

describe("useGame", () => {
  it("sin identidad guardada, la pestaña es anónima", async () => {
    const { result } = renderHook(() => useGame("abcd23"), { wrapper });
    await waitFor(() => expect(result.current.kind).toBe("anonymous"));
    expect(getGame).not.toHaveBeenCalled();
  });

  it("tras recargar recupera la partida con la identidad guardada", async () => {
    writeSession({ code: "ABCD23", playerId: "p1" });
    vi.mocked(getGame).mockResolvedValue(view);
    const { result } = renderHook(() => useGame("ABCD23"), { wrapper });
    expect(result.current.kind).toBe("loading");
    await waitFor(() => expect(result.current.kind).toBe("data"));
    expect(getGame).toHaveBeenCalledWith("ABCD23", "p1");
  });

  it("una identidad de otra partida no se usa en esta", async () => {
    writeSession({ code: "ZZZZZZ", playerId: "p9" });
    const { result } = renderHook(() => useGame("ABCD23"), { wrapper });
    await waitFor(() => expect(result.current.kind).toBe("anonymous"));
    expect(getGame).not.toHaveBeenCalled();
  });

  it("si el servidor no reconoce al jugador, limpia la identidad", async () => {
    writeSession({ code: "ABCD23", playerId: "p1" });
    vi.mocked(getGame).mockRejectedValue(apiError(403, "NOT_A_PLAYER"));
    const { result } = renderHook(() => useGame("ABCD23"), { wrapper });
    await waitFor(() => expect(result.current.kind).toBe("anonymous"));
    expect(readSession()).toBeNull();
  });

  it("una partida inexistente o caducada devuelve el error", async () => {
    writeSession({ code: "ABCD23", playerId: "p1" });
    vi.mocked(getGame).mockRejectedValue(apiError(404, "GAME_NOT_FOUND"));
    const { result } = renderHook(() => useGame("ABCD23"), { wrapper });
    await waitFor(() => expect(result.current).toEqual({ kind: "error", code: "GAME_NOT_FOUND" }));
  });

  it("un refresco fallido no quita la partida de la pantalla", async () => {
    writeSession({ code: "ABCD23", playerId: "p1" });
    vi.mocked(getGame).mockResolvedValueOnce(view).mockRejectedValue(new AxiosError("sin red"));
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const { result } = renderHook(() => useGame("ABCD23"), {
      wrapper: ({ children }) => <QueryClientProvider client={client}>{children}</QueryClientProvider>,
    });
    await waitFor(() => expect(result.current.kind).toBe("data"));
    await act(() => client.invalidateQueries());
    expect(getGame).toHaveBeenCalledTimes(2);
    expect(result.current.kind).toBe("data");
  });

  it.each(["preparing", "playing", "finished", "ended"] as const)("tras recargar restaura la fase %s", async (status) => {
    writeSession({ code: "ABCD23", playerId: "p1" });
    vi.mocked(getGame).mockResolvedValue({ ...view, status });
    const { result } = renderHook(() => useGame("ABCD23"), { wrapper });
    await waitFor(() => expect(result.current).toEqual({ kind: "data", playerId: "p1", game: { ...view, status } }));
  });
});

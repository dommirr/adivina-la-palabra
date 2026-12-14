import { describe, expect, it } from "vitest";
import { clearSession, readSession, writeSession } from "../session";

describe("session", () => {
  it("guarda, lee y borra la identidad de la pestaña", () => {
    expect(readSession()).toBeNull();
    writeSession({ code: "ABCD23", playerId: "p1" });
    expect(readSession()).toEqual({ code: "ABCD23", playerId: "p1" });
    clearSession();
    expect(readSession()).toBeNull();
  });

  it("ignora datos corruptos", () => {
    window.sessionStorage.setItem("alp:session", "{no es json");
    expect(readSession()).toBeNull();
    window.sessionStorage.setItem("alp:session", JSON.stringify({ code: 1 }));
    expect(readSession()).toBeNull();
  });
});

import { create } from "zustand";
import { clearSession, readSession, writeSession, type Session } from "@/lib/session";

interface SessionState {
  session: Session | null;
  hydrated: boolean;
  hydrate: () => void;
  setSession: (session: Session) => void;
  clear: () => void;
}

export const useSessionStore = create<SessionState>((set) => ({
  session: null,
  hydrated: false,
  hydrate: () => set({ session: readSession(), hydrated: true }),
  setSession: (session) => {
    writeSession(session);
    set({ session });
  },
  clear: () => {
    clearSession();
    set({ session: null });
  },
}));

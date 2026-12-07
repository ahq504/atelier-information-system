import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export const normalizeToken = (token: string) => token.trim().replace(/^(?:Bearer\s+)+/i, "");

export const useSession = create<{
  token: string;
  session: number;
  expired: boolean;
  signIn: (token: string) => void;
  refresh: (token: string) => void;
  signOut: (expired?: boolean) => void;
}>()(persist((set) => ({
  token: "",
  session: 0,
  expired: false,
  signIn: (token) => set((state) => ({ token: normalizeToken(token), session: state.session + 1, expired: false })),
  refresh: (token) => set({ token: normalizeToken(token) }),
  signOut: (expired = false) => set((state) => ({ token: "", session: state.session + 1, expired })),
}), {
  name: "atelier-session",
  storage: createJSONStorage(() => sessionStorage),
  partialize: ({ token, expired }) => ({ token, expired }),
}));

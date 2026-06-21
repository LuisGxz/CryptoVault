import { create } from "zustand";
import { apiFetch } from "@/lib/api";
import { clearAuth, getAccessToken, getRefreshToken, saveAuth, storeUser } from "@/lib/auth-tokens";
import type { AuthResult, AuthUser } from "@/lib/types";

interface AuthState {
  user: AuthUser | null;
  hydrate: () => void;
  setUser: (user: AuthUser) => void;
  login: (email: string, password: string) => Promise<AuthResult>;
  register: (email: string, password: string, name: string) => Promise<AuthResult>;
  logout: () => void;
}

export const useAuth = create<AuthState>((set) => ({
  user: null,
  hydrate: () => set({ user: storeUser() }),
  setUser: (user) => set({ user }),
  login: async (email, password) => {
    const r = await apiFetch<AuthResult>("/api/auth/login", { method: "POST", body: JSON.stringify({ email, password }) });
    saveAuth(r.accessToken, r.refreshToken, r.user);
    set({ user: r.user });
    return r;
  },
  register: async (email, password, name) => {
    const r = await apiFetch<AuthResult>("/api/auth/register", { method: "POST", body: JSON.stringify({ email, password, name }) });
    saveAuth(r.accessToken, r.refreshToken, r.user);
    set({ user: r.user });
    return r;
  },
  logout: () => {
    const rt = getRefreshToken();
    if (rt) void apiFetch("/api/auth/logout", { method: "POST", body: JSON.stringify({ refreshToken: rt }) }).catch(() => {});
    clearAuth();
    set({ user: null });
  },
}));

export const isAuthenticated = () => !!getAccessToken();

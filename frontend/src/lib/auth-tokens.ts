import type { AuthUser } from "./types";

const ACCESS = "cv-access";
const REFRESH = "cv-refresh";
const USER = "cv-user";

const safe = {
  get(k: string): string | null { try { return localStorage.getItem(k); } catch { return null; } },
  set(k: string, v: string) { try { localStorage.setItem(k, v); } catch { /* ignore */ } },
  del(k: string) { try { localStorage.removeItem(k); } catch { /* ignore */ } },
};

export const getAccessToken = () => safe.get(ACCESS);
export const getRefreshToken = () => safe.get(REFRESH);

export function storeUser(): AuthUser | null {
  const raw = safe.get(USER);
  return raw ? (JSON.parse(raw) as AuthUser) : null;
}

export function saveAuth(accessToken: string, refreshToken: string, user: AuthUser) {
  safe.set(ACCESS, accessToken);
  safe.set(REFRESH, refreshToken);
  safe.set(USER, JSON.stringify(user));
}

export function clearAuth() {
  safe.del(ACCESS);
  safe.del(REFRESH);
  safe.del(USER);
}

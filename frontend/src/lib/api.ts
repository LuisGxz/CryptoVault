import { API_BASE } from "./config";
import { clearAuth, getAccessToken, getRefreshToken, saveAuth } from "./auth-tokens";
import type { AuthResult } from "./types";

export class ApiError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

async function tryRefresh(): Promise<boolean> {
  const refreshToken = getRefreshToken();
  if (!refreshToken) return false;
  const res = await fetch(`${API_BASE}/api/auth/refresh`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refreshToken }),
  });
  if (!res.ok) { clearAuth(); return false; }
  const data = (await res.json()) as AuthResult;
  saveAuth(data.accessToken, data.refreshToken, data.user);
  return true;
}

export async function apiFetch<T>(path: string, opts: RequestInit = {}): Promise<T> {
  const run = (token: string | null) =>
    fetch(`${API_BASE}${path}`, {
      ...opts,
      headers: {
        "Content-Type": "application/json",
        ...opts.headers,
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });

  let res = await run(getAccessToken());
  if (res.status === 401 && !path.includes("/auth/") && (await tryRefresh())) {
    res = await run(getAccessToken());
  }

  if (!res.ok) {
    const body = (await res.json().catch(() => ({}))) as { message?: string };
    throw new ApiError(res.status, body.message ?? `Request failed (${res.status})`);
  }
  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

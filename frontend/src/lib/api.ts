import { localApi } from "./sim/local";

export class ApiError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

/**
 * Static demo: instead of hitting a network API, route to the in-browser backend.
 * Keeps the same signature so queries/stores/auth are unchanged.
 */
export async function apiFetch<T>(path: string, opts: RequestInit = {}): Promise<T> {
  const method = (opts.method ?? "GET").toUpperCase();
  let body: unknown;
  if (opts.body) { try { body = JSON.parse(opts.body as string); } catch { body = undefined; } }
  try {
    return await localApi<T>(method, path, body);
  } catch (e) {
    const err = e as { status?: number; message?: string };
    throw new ApiError(err.status ?? 500, err.message ?? "Request failed");
  }
}

// lib/apiClient.ts
// Browser-side helper for calling the REST API.
//
// Requests go to /api/... on OUR OWN domain; next.config.js forwards them to the API server
// (see `rewrites`). Because the browser only ever talks to one domain there are no CORS
// problems, and login cookies will work the same way later on.
//
// For now "logged in" still means a Firebase login in the browser: we send its ID token with
// each request and the API checks it. When login itself moves to the API, only this file changes.
import { auth } from '@/lib/firebase';

export class ApiRequestError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
  ) {
    super(`API request failed (${status}${code ? `: ${code}` : ''})`);
    this.name = 'ApiRequestError';
  }
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
  body?: unknown;
  /** Send the logged-in user's token. Needed for anything that isn't public. */
  authenticated?: boolean;
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, authenticated = false } = options;
  const headers: Record<string, string> = { Accept: 'application/json' };

  if (authenticated) {
    const token = await auth.currentUser?.getIdToken();
    if (!token) throw new ApiRequestError(401, 'not_logged_in');
    headers.Authorization = `Bearer ${token}`;
  }
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  const response = await fetch(`/api${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    throw new ApiRequestError(response.status, typeof payload?.error === 'string' ? payload.error : '');
  }
  return payload as T;
}

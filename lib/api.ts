// lib/api.ts
// Tiny client for the GKI Alam Sutera REST API (the `gkias-api` project).
//
// This runs on the SERVER only (Next.js server components), so the address lives in a normal
// environment variable, API_BASE_URL, e.g.  https://gkias-api-lilac.vercel.app
// (When browser code needs the API later, we'll add a NEXT_PUBLIC_ variable or a proxy.)

const REQUEST_TIMEOUT_MS = 8000;

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export async function apiGet<T>(path: string): Promise<T> {
  const base = process.env.API_BASE_URL?.trim().replace(/\/+$/, '');
  if (!base) {
    throw new Error('API_BASE_URL is not set. Add it to your environment variables.');
  }

  const response = await fetch(`${base}${path}`, {
    cache: 'no-store', // always fresh: admin edits should show up immediately
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS), // never let a slow API hang a page
  });

  if (!response.ok) {
    throw new ApiError(response.status, `API ${path} responded with ${response.status}`);
  }
  return (await response.json()) as T;
}

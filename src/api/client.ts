/** Thin wrapper over the site's public JSON API (proxied by Vite in development). */
export async function api<T>(path: string, lang: string, signal?: AbortSignal): Promise<T> {
  const res = await fetch(`/api/v1${path}`, {
    headers: { "Accept-Language": lang },
    signal,
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return (await res.json()) as T;
}

const art = ["water", "health", "food", "education", "shelter", "orphans"];

/** The API's photos are never shown: each one maps to one of our own illustrations, the same one every time. */
export function img(url?: string | null): string | undefined {
  if (!url) return undefined;
  if (url.startsWith("/images/")) return url;
  const sum = [...url].reduce((n, c) => n + c.charCodeAt(0), 0);
  return `/images/${art[sum % art.length]}.webp`;
}

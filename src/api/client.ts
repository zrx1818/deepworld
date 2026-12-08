/** Thin wrapper over the site's public JSON API (proxied by Vite in development). */
export async function api<T>(path: string, lang: string, signal?: AbortSignal): Promise<T> {
  const res = await fetch(`/api/v1${path}`, {
    headers: { "Accept-Language": lang },
    signal,
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  // The API's photos are swapped here, where each one still sits next to its title.
  return JSON.parse(await res.text(), function (key, value) {
    if (key !== "image" || typeof value !== "string") return value;
    return artFor(String(this.title ?? this.name ?? "")) ?? img(value);
  }) as T;
}

// Order matters: a title like "orphans in the Quran circle" takes the first match.
const topics: [string, RegExp][] = [
  ["quran", /قرآن|quran/i],
  ["clothing", /ملابس|كسوة|cloth/i],
  ["education", /تعليم|العلم|educat/i],
  ["water", /مياه|water/i],
  ["food", /خبز|طعام|وجبة|غذائي|food|bread|meal/i],
  ["shelter", /خيام|إيواء|shelter|tent/i],
  ["health", /صحة|health/i],
  ["kids", /مرح|فرح|بسمة|روضة|فعالياتنا|joy|smile|events/i],
  ["orphans", /يتيم|أيتام|orphan/i],
  ["family", /أسر|عائلة|مبادرة|famil|initiative/i],
  ["development", /تنمية|مشاريعنا|رحلتنا|develop|projects|journey/i],
  ["contact", /تواصل|contact/i],
  ["hope", /الأمل|عطاؤك|أثرنا|hope|giving|impact/i],
  ["team", /الإحسان|about|our /i],
];

/** Picks our own illustration for a title; Arabic diacritics are ignored. */
export function artFor(title: string): string | undefined {
  const plain = title.replace(/[ً-ْ]/g, "");
  const topic = topics.find(([, words]) => words.test(plain));
  return topic && `/images/${topic[0]}.webp`;
}

const art = topics.map(([name]) => name);

/** The API's photos are never shown: each one maps to one of our own illustrations, the same one every time. */
export function img(url?: string | null): string | undefined {
  if (!url) return undefined;
  if (url.startsWith("/images/")) return url;
  const sum = [...url].reduce((n, c) => n + c.charCodeAt(0), 0);
  return `/images/${art[sum % art.length]}.webp`;
}

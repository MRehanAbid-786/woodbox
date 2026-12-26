import "server-only";
import { unstable_cache } from "next/cache";

const URL_ = process.env.GOOGLE_TRANSLATE_URL ?? "https://translation.googleapis.com/language/translate/v2";

/** Google Cloud Translation (Basic). Cached for a day, so each text is not paid for on every visit. */
export const translate = unstable_cache(
  async (texts: string[], target: string): Promise<string[]> => {
    const out: string[] = [];
    for (let i = 0; i < texts.length; i += 100) {
      const res = await fetch(`${URL_}?key=${process.env.GOOGLE_TRANSLATE_API_KEY}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ q: texts.slice(i, i + 100), source: "en", target, format: "text" }),
        signal: AbortSignal.timeout(5000),
      });
      if (!res.ok) throw new Error(`Translate failed: ${res.status}`);
      const body = await res.json();
      out.push(...body.data.translations.map((t: { translatedText: string }) => t.translatedText));
    }
    return out;
  },
  ["google-translate"],
  { revalidate: 86400 },
);

/** Translates every string in an object, keeping its shape. */
export async function translateTree<T>(tree: T, target: string): Promise<T> {
  const texts: string[] = [];
  const walk = (v: unknown, f: (s: string) => string): unknown =>
    typeof v === "string" ? f(v)
    : Array.isArray(v) ? v.map((x) => walk(x, f))
    : Object.fromEntries(Object.entries(v as object).map(([k, x]) => [k, walk(x, f)]));
  walk(tree, (s) => (texts.push(s), s));
  const done = await translate(texts, target);
  let i = 0;
  return walk(tree, () => done[i++]) as T;
}

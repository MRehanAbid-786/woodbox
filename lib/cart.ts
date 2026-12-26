"use client";
import { useMemo, useSyncExternalStore } from "react";
import { COLOURS, ITEMS, type Line } from "./products";

export * from "./products";

// Saved on this device; every component that uses a key updates together.
const memory: Record<string, string> = {};
const read = (k: string) => {
  try { return localStorage.getItem(k) ?? memory[k] ?? ""; } catch { return memory[k] ?? ""; }
};
const subscribe = (f: () => void) => {
  window.addEventListener("wb:store", f);
  window.addEventListener("storage", f);
  return () => { window.removeEventListener("wb:store", f); window.removeEventListener("storage", f); };
};
const parse = <T,>(raw: string, empty: T): T => {
  try { return raw ? JSON.parse(raw) : empty; } catch { return empty; }
};
export function save(k: string, v: unknown) {
  memory[k] = JSON.stringify(v);
  try { localStorage.setItem(k, memory[k]); } catch {}
  window.dispatchEvent(new Event("wb:store"));
}
export function useStored<T>(k: string, empty: T): T {
  const raw = useSyncExternalStore(subscribe, () => read(k), () => "");
  return useMemo(() => parse(raw, empty), [raw]); // eslint-disable-line react-hooks/exhaustive-deps
}
const valid = (l: Line) => ITEMS[l.i] && COLOURS[l.c] && l.q > 0;
function change(i: number, c: number, by: number) {
  const old = parse<Line[]>(read("wb-cart"), []).filter(valid);
  const found = old.some((l) => l.i === i && l.c === c);
  const next = found ? old.map((l) => (l.i === i && l.c === c ? { ...l, q: l.q + by } : l)) : [...old, { i, c, q: by }];
  save("wb-cart", next.filter(valid));
}
export function useCart() {
  return [useStored<Line[]>("wb-cart", []).filter(valid), change] as const;
}

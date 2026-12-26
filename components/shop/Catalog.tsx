"use client";
import Link from "next/link";
import { useState } from "react";
import { ITEMS, useCart } from "@/lib/cart";
import type { Dict } from "@/lib/i18n";

const KIND = [0, 0, 1, 2, 2, 3];
const TEXT = {
  en: { title: "Shop", search: "Search boxes", type: "Type", max: "Highest price", priced: "Only with a listed price", clear: "Clear filters", found: "products", none: "Nothing matches these filters.", sorts: ["Featured", "Price: low to high", "Price: high to low"] },
  ar: { title: "المتجر", search: "ابحث عن صندوق", type: "النوع", max: "أعلى سعر", priced: "المنتجات المسعّرة فقط", clear: "مسح الفلاتر", found: "منتجات", none: "لا توجد نتائج.", sorts: ["المميزة", "السعر: من الأقل", "السعر: من الأعلى"] },
};

export default function Catalog({ locale, t }: { locale: "en" | "ar"; t: Dict["shop"] }) {
  const x = TEXT[locale];
  const [q, setQ] = useState(""), [kinds, setKinds] = useState<number[]>([]);
  const [max, setMax] = useState(250), [priced, setPriced] = useState(false), [sort, setSort] = useState(0);
  const [, change] = useCart();
  // Items priced on request stay visible unless "priced" is ticked.
  const list = ITEMS.map((p, i) => ({ ...p, i })).filter((p) =>
    t.names[p.i].toLowerCase().includes(q.trim().toLowerCase()) &&
    (!kinds.length || kinds.includes(KIND[p.i])) &&
    (p.price === null ? !priced : p.price <= max));
  if (sort) list.sort((a, b) => a.price === null ? 1 : b.price === null ? -1 : (a.price - b.price) * (sort === 1 ? 1 : -1));
  const clear = () => { setQ(""); setKinds([]); setMax(250); setPriced(false); };
  return (
    <main className="store catalog">
      <h1>{x.title}</h1>
      <div className="tools">
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={x.search} aria-label={x.search} />
        <select value={sort} onChange={(e) => setSort(+e.target.value)} aria-label={x.sorts[0]}>
          {x.sorts.map((s, n) => <option key={s} value={n}>{s}</option>)}
        </select>
      </div>
      <div className="layout">
        <aside>
          <strong>{x.type}</strong>
          {t.filters.map((f, n) => (
            <label key={f}><input type="checkbox" checked={kinds.includes(n)} onChange={() => setKinds(kinds.includes(n) ? kinds.filter((k) => k !== n) : [...kinds, n])} />{f}</label>
          ))}
          <strong>{x.max}: <bdi>{max} KWD</bdi></strong>
          <input type="range" min={100} max={250} step={10} value={max} onChange={(e) => setMax(+e.target.value)} aria-label={x.max} />
          <label><input type="checkbox" checked={priced} onChange={() => setPriced(!priced)} />{x.priced}</label>
          <button className="chip" onClick={clear}>{x.clear}</button>
        </aside>
        <div>
          <p aria-live="polite">{list.length} {x.found}</p>
          {!list.length && <p>{x.none}</p>}
          <div className="cards">
            {list.map((p) => (
              <article key={p.id}>
                <Link href={`/${locale}/product/${p.id}`}><img src={`/real/${p.id}.jpg`} alt="" /><h3>{t.names[p.i]}</h3></Link>
                <p>{p.price === null ? t.ask : <bdi>{p.price.toFixed(3)} KWD</bdi>}</p>
                <button className="cta" onClick={() => change(p.i, 0, 1)}>{t.add}</button>
              </article>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}

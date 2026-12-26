"use client";
import { createPortal } from "react-dom";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import Link from "next/link";
import { COLOURS, ITEMS, unit, useCart } from "@/lib/cart";
import type { Dict } from "@/lib/i18n";

export { ITEMS };
const SITE = "https://woodboxkw.com";
const KIND = [0, 0, 1, 2, 2, 3]; // bins, water, gas, storage

// 3D tilt and light that follow the mouse.
const tilt = (e: PointerEvent<HTMLElement>) => {
  if (e.pointerType !== "mouse") return;
  const el = e.currentTarget, r = el.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
  el.style.setProperty("--rx", `${(0.5 - y) * 10}deg`);
  el.style.setProperty("--ry", `${(x - 0.5) * 12}deg`);
  el.style.setProperty("--gx", `${x * 100}%`);
  el.style.setProperty("--gy", `${y * 100}%`);
};
const rest = (e: PointerEvent<HTMLElement>) => {
  e.currentTarget.style.setProperty("--rx", "0deg");
  e.currentTarget.style.setProperty("--ry", "0deg");
};


export default function Products({ t, locale }: { t: Dict["shop"]; locale: string }) {
  const [colour, setColour] = useState<number[]>(ITEMS.map(() => 0));
  const [cart, change] = useCart();
  const drawer = useRef<HTMLDialogElement>(null);

  const money = (v: number | null) => (v === null ? t.ask : <bdi>{v.toFixed(3)} KWD</bdi>);
  const count = cart.reduce((n, l) => n + l.q, 0);
  const total = cart.reduce((n, l) => n + (unit(l.i, l.c) ?? 0) * l.q, 0);
  const [kind, setKind] = useState(-1);
  const [sort, setSort] = useState(false);
  const [view, setView] = useState<number | null>(null);
  const quick = useRef<HTMLDialogElement>(null);
  useEffect(() => { if (view !== null) quick.current?.showModal(); }, [view]);
  const shown = ITEMS.map((_, i) => i).filter((i) => kind < 0 || KIND[i] === kind);
  if (sort) shown.sort((a, b) => (ITEMS[a].price ?? Infinity) - (ITEMS[b].price ?? Infinity));
  // "Shop this box" in the hero: clear the filter, then bring that product into view and mark it
  const [picked, setPicked] = useState("");
  useEffect(() => {
    const show = (e: Event) => { setKind(-1); setPicked((e as CustomEvent<string>).detail); };
    const add = (e: Event) => { change(ITEMS.findIndex((p) => p.id === (e as CustomEvent<string>).detail), 0, 1); open(); };
    window.addEventListener("wb:show", show);
    window.addEventListener("wb:add", add);
    return () => { window.removeEventListener("wb:show", show); window.removeEventListener("wb:add", add); };
  }, []);
  useEffect(() => {
    if (!picked) return;
    const el = document.getElementById(`item-${picked}`);
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el?.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" });
    el?.focus({ preventScroll: true });
    const id = setTimeout(() => setPicked(""), 3000);
    return () => clearTimeout(id);
  }, [picked]);
  const swatches = (i: number) => (
    <div className="swatches" role="group" aria-label={t.colour}>
      {COLOURS.map((c, n) => (
        <button key={c} style={{ background: c }} title={t.colours[n]} aria-label={t.colours[n]}
          aria-pressed={colour[i] === n} onClick={() => setColour(colour.map((v, k) => (k === i ? n : v)))} />
      ))}
      <span>{t.colours[colour[i]]}</span>
    </div>
  );
  const open = () => drawer.current?.showModal();

  return (
    <section id="products" className="shop">
      <h2>{t.title}</h2>
      <p>{t.note}</p>
      <div className="bar">
        {[t.all, ...t.filters].map((label, n) => (
          <button key={label} aria-pressed={kind === n - 1} onClick={() => setKind(n - 1)}>{label}</button>
        ))}
        <button className="sort" aria-pressed={sort} onClick={() => setSort(!sort)}>{t.sort}</button>
      </div>
      <div className="grid">
        {shown.map((i) => (
          <article key={ITEMS[i].id} id={`item-${ITEMS[i].id}`} tabIndex={-1} className={picked === ITEMS[i].id ? "picked" : undefined} onPointerMove={tilt} onPointerLeave={rest}>
            <button className="photo" onClick={() => setView(i)} aria-label={`${t.quick}: ${t.names[i]}`}>
              <img src={`/real/${ITEMS[i].id}.jpg`} alt="" loading="lazy" />
              <span>{t.quick}</span>
            </button>
            <h3><Link href={`/${locale}/product/${ITEMS[i].id}`}>{t.names[i]} ↗</Link></h3>
            <p className="price">{money(unit(i, colour[i]))}</p>
            {swatches(i)}
            <button className="add" onClick={() => { change(i, colour[i], 1); open(); }}>{t.add}</button>
          </article>
        ))}
      </div>
      <dialog ref={quick} className="quick" onClose={() => setView(null)}>
        {view !== null && (
          <div>
            <img src={`/real/${ITEMS[view].id}.jpg`} alt={t.names[view]} />
            <div>
              <button className="x" onClick={() => quick.current?.close()}>{t.close}</button>
              <h3>{t.names[view]}</h3>
              <p className="price">{money(unit(view, colour[view]))}</p>
              {swatches(view)}
              <button className="add" onClick={() => { change(view, colour[view], 1); quick.current?.close(); open(); }}>{t.add}</button>
            </div>
          </div>
        )}
      </dialog>
      {count > 0 && createPortal(<button className="fab" onClick={open}>{t.cart} ({count})</button>, document.body)}
      <dialog ref={drawer} className="drawer" aria-label={t.cart} onClick={(e) => e.target === e.currentTarget && drawer.current?.close()}>
        <div>
          <header><h3>{t.cart}</h3><button onClick={() => drawer.current?.close()}>{t.close}</button></header>
          {!cart.length && <p>{t.empty}</p>}
          {cart.map((l) => (
            <div className="line" key={`${l.i}-${l.c}`}>
              <img src={`/real/${ITEMS[l.i].id}.jpg`} alt="" />
              <span>
                <strong>{t.names[l.i]}</strong>
                <small>{t.colours[l.c]}, {money(unit(l.i, l.c))}</small>
                {ITEMS[l.i].path && <a href={SITE + (locale === "en" ? "/en" : "") + ITEMS[l.i].path}>{t.order}</a>}
              </span>
              <span className="qty">
                <button aria-label={t.less} onClick={() => change(l.i, l.c, -1)}>−</button>{l.q}
                <button aria-label={t.more} onClick={() => change(l.i, l.c, 1)}>+</button>
              </span>
            </div>
          ))}
          {cart.length > 0 && <p className="total">{t.total}: {money(total)}</p>}
          {cart.length > 0 && <Link className="add" href={`/${locale}/checkout`}>{locale === "ar" ? "إتمام الطلب" : "Checkout"}</Link>}
          {cart.some((l) => ITEMS[l.i].price === null) && <p>{t.unpriced}</p>}
        </div>
      </dialog>
    </section>
  );
}

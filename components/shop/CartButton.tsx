"use client";
import Link from "next/link";
import { useRef } from "react";
import { ITEMS, unit, useCart } from "@/lib/cart";
import type { Dict, Locale } from "@/lib/i18n";

export default function CartButton({ locale, t }: { locale: Locale; t: Dict["shop"] }) {
  const [cart, change] = useCart();
  const box = useRef<HTMLDialogElement>(null);
  const count = cart.reduce((n, l) => n + l.q, 0);
  const sum = cart.reduce((n, l) => n + (unit(l.i, l.c) ?? 0) * l.q, 0);
  const close = () => box.current?.close();
  return (
    <>
      <button key={count} className={count ? "icon bump" : "icon"} onClick={() => box.current?.showModal()} aria-label={`${t.cart} (${count})`}>
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M5 8h14l-1 13H6L5 8ZM9 8V6a3 3 0 0 1 6 0v2" /></svg>
        {count > 0 && <b>{count}</b>}
      </button>
      <dialog ref={box} className="drawer" aria-label={t.cart} onClick={(e) => e.target === e.currentTarget && close()}>
        <div>
          <header><h3>{t.cart} ({count})</h3><button onClick={close}>{t.close}</button></header>
          {!count && <p>{t.empty}</p>}
          {cart.map((l) => (
            <div className="line" key={`${l.i}-${l.c}`}>
              <img src={`/real/${ITEMS[l.i].id}.jpg`} alt="" />
              <span><strong>{t.names[l.i]}</strong><small>{t.colours[l.c]}, {unit(l.i, l.c) === null ? t.ask : <bdi>{unit(l.i, l.c)!.toFixed(3)} KWD</bdi>}</small></span>
              <span className="qty">
                <button aria-label={t.less} onClick={() => change(l.i, l.c, -1)}>−</button>{l.q}
                <button aria-label={t.more} onClick={() => change(l.i, l.c, 1)}>+</button>
              </span>
            </div>
          ))}
          {count > 0 && <p className="total">{t.total}: <bdi>{sum.toFixed(3)} KWD</bdi></p>}
          <Link className="add" onClick={close} href={`/${locale}/${count ? "checkout" : "shop"}`}>{count ? (locale === "ar" ? "إتمام الطلب" : "Checkout") : (locale === "ar" ? "تسوق الآن" : "Go to shop")}</Link>
        </div>
      </dialog>
    </>
  );
}

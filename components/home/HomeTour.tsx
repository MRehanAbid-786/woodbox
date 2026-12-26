"use client";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { OPEN, SCENES } from "@/lib/tour";
import { ITEMS } from "./Products";
import type { Dict, TourText } from "@/lib/i18n";

const STEP = 1000; // ms per tour step
const IDLE = 8000; // ms after a click before the tour resumes: time to reach the shop button

// Tour box -> product id in Products.tsx. Boxes not listed have no product yet.
const PRODUCT: Record<string, string> = { tall: "storage", cooler: "cooler", bin: "bin-single", double: "bin-double" };
const at = ([left, top, width, height]: number[]) => ({ left: `${left}%`, top: `${top}%`, width: `${width}%`, height: `${height}%` });
const reveal = ([l, t, w, h]: number[], on: boolean) => ({ clipPath: `inset(${t}% ${100 - l - w}% ${100 - t - h}% ${l}%)`, opacity: on ? 1 : 0 });

export default function HomeTour({ t, store }: { t: TourText; store: Dict["shop"] }) {
  const [tour, setTour] = useState({ room: 0, seen: [] as string[], opened: [] as string[], last: "" });
  const [held, setHeld] = useState(0); // time of the visitor's last click or key press
  const view = useRef<HTMLDivElement>(null);
  const { room, seen, opened, last } = tour;
  const s = SCENES[room];
  const [reading, setReading] = useState(false); // pointer or focus is on the box details
  // The box whose details are shown: the latest one, if open (the planter has no doors), else any still open
  const box = last && (opened.includes(last) || !OPEN[last]) ? last : opened[opened.length - 1];
  const product = box ? PRODUCT[box] : undefined;

  useEffect(() => {
    if (!held) return;
    const id = setTimeout(() => setHeld(0), IDLE);
    return () => clearTimeout(id);
  }, [held]);

  useEffect(() => {
    if (held || reading) return;
    const id = setTimeout(() => {
      const next = SCENES[room].items.find(([n]) => !seen.includes(n))?.[0];
      setTour(next
        ? { room, seen: [...seen, next], opened: OPEN[next] ? [...opened, next] : opened, last: next }
        : { room: (room + 1) % SCENES.length, seen: [], opened: [], last: "" });
    }, STEP);
    return () => clearTimeout(id);
  }, [room, seen, opened, held, reading]);

  // On narrow screens the picture is wider than the window: show the current box
  useEffect(() => {
    const v = view.current;
    if (!v) return;
    const r = SCENES[room].items.find(([n]) => n === last)?.[1];
    v.scrollTo({ left: (r ? (r[0] + r[2] / 2) / 100 : 0.5) * v.scrollWidth - v.clientWidth / 2, behavior: "smooth" });
  }, [room, last]);

  const go = (i: number) => setTour({ room: i, seen: [], opened: [], last: "" });
  const toggle = (n: string) => setTour((x) => ({ ...x, last: n, opened: x.opened.includes(n) ? x.opened.filter((o) => o !== n) : [...x.opened, n] }));

  const n = ITEMS.findIndex((p) => p.id === product); // -1 when there is no product
  const price = ITEMS[n]?.price;
  const shop = (e: MouseEvent, id?: string) => {
    if (!id) return; // plain link to the whole shop
    e.preventDefault();
    window.dispatchEvent(new CustomEvent("wb:show", { detail: id }));
  };

  return (
    <section id="home" className="tour" onPointerDown={() => setHeld(Date.now())} onKeyDown={() => setHeld(Date.now())}
      onPointerLeave={(e) => e.pointerType === "mouse" && setHeld(0)}>
      <div className="hero-view">
        <h1>{t.headline}</h1>
        <div className="picture">
        <div ref={view} className="view" dir="ltr">
          <div key={room} className="stage">
            <img src={`/rooms/${s.id}.jpg`} alt={t.rooms[room]} />
            {s.items.map(([n]) => OPEN[n] && <img key={n} className="opened" src={`/rooms/${s.id}_open.jpg`} alt="" style={reveal(OPEN[n], opened.includes(n))} />)}
            {s.doors.map(([to, r]) => <button key={to} className="hot door" style={at(r)} onClick={() => go(to)}><span>{t.rooms[to]} →</span></button>)}
            {s.items.map(([n, r]) => (
              <button key={n} className="hot" style={at(r)} onClick={() => toggle(n)} aria-pressed={opened.includes(n)} aria-label={t.items[n][0]}><i /></button>
            ))}
          </div>
        </div>
        {box && (
          <aside key={box} className="card" onPointerEnter={(e) => e.pointerType === "mouse" && setReading(true)} onPointerLeave={() => setReading(false)}
            onFocus={() => setReading(true)} onBlur={() => setReading(false)}>
            {product && <img src={`/real/${product}.jpg`} alt="" />}
            <div>
              <h2>{t.items[box][0]}</h2>
              <p>{n < 0 ? t.items[box][1] : price == null ? store.ask : <bdi>{price.toFixed(3)} KWD</bdi>}</p>
              <div className="actions">
                <a className="buy" href={product ? `#item-${product}` : "#products"} onClick={(e) => shop(e, product)}>{product ? t.shop : t.seeAll}</a>
                {product && <button onClick={() => window.dispatchEvent(new CustomEvent("wb:add", { detail: product }))}>{store.add}</button>}
              </div>
            </div>
          </aside>
        )}
        </div>
      </div>
      <div className="bar">
        <p>{t.tip}</p>
        <nav>{t.rooms.map((n, i) => <button key={n} aria-current={i === room} onClick={() => go(i)}>{n}</button>)}</nav>
      </div>
    </section>
  );
}

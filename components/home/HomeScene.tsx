"use client";
import { useState } from "react";
import type { Dict } from "@/lib/i18n";

// Centre of each outdoor box, in % of the picture
const SPOTS = [[14.9, 81.6], [35, 71.4], [53.5, 72.5], [68.6, 76.5], [85.5, 73.2]];
const INDOOR = ["tall", "cooler", "low"];
const clamp = (v: number) => Math.max(-22, Math.min(22, v));

export default function HomeScene({ t }: { t: Dict["hero"] }) {
  const [inside, setInside] = useState(false);
  const [active, setActive] = useState(-1);
  const pick = (i: number) => setActive(active === i ? -1 : i);
  const view = (v: boolean) => { setInside(v); setActive(-1); };
  const zoom = active < 0 ? "none" : `scale(1.8) translate(${clamp(50 - SPOTS[active][0])}%, ${clamp(50 - SPOTS[active][1])}%)`;

  return (
    <section className="hs">
      {inside ? (
        <div className="room">
          <div className="row" dir="ltr">
            {INDOOR.map((n, i) => (
              <button key={n} className={`item ${n}`} aria-pressed={active === i} aria-label={t.inItems[i]} onClick={() => pick(i)}>
                <img src={`/images/${n}.png`} alt="" />
              </button>
            ))}
          </div>
        </div>
      ) : (
        <>
          <img src="/images/home.jpg" alt="" className="hs-bg" />
          <div className="hs-photo" dir="ltr" style={{ transform: zoom }}>
            <img src="/images/home.jpg" alt={t.title} />
            {SPOTS.map(([x, y], i) => (
              <button key={i} className="hs-dot" style={{ left: `${x}%`, top: `${y}%` }} aria-label={t.outItems[i]} aria-pressed={active === i} onClick={() => pick(i)} />
            ))}
          </div>
        </>
      )}
      <div className="hs-top">
        <h1>{t.title}</h1>
        <div className="hs-tabs">
          <button aria-pressed={!inside} onClick={() => view(false)}>{t.out}</button>
          <button aria-pressed={inside} onClick={() => view(true)}>{t.in}</button>
        </div>
      </div>
      <p className="hs-cap" aria-live="polite">{active < 0 ? (inside ? t.hintIn : t.hintOut) : (inside ? t.inItems : t.outItems)[active]} · {t.note}</p>
    </section>
  );
}

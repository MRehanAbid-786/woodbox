"use client";
import { useState } from "react";
import type { Dict } from "@/lib/i18n";

const PHOTOS: Record<string, string[]> = {
  barrada: ["/real/cooler.jpg", "/real/cooler-colours.jpg"],
  cylinder: ["/real/gas-low.jpg", "/real/gas-wide.jpg", "/real/gas-pair.jpg"],
  container: ["/real/bin-pair.jpg", "/real/bin-single.jpg", "/real/bin-double.jpg"],
  storage: ["/real/storage.jpg"],
  flower: ["/categories/cat_flower.jpg", "/categories/cat_flower_open.jpg"],
};

const IDS = ["barrada", "cylinder", "container", "storage", "flower"];

export default function Categories({ t, names }: { t: Dict["cats"]; names: string[] }) {
  const [active, setActive] = useState(0);
  const [shot, setShot] = useState<number[]>(IDS.map(() => 0));
  return (
    <section id="boxes" className="cats">
      <header><h2>{t.title}</h2><p>{t.sub}</p></header>
      <div className="row">
        {IDS.map((id, i) => (
          <article key={id} className={active === i ? "on" : ""} onPointerEnter={(e) => e.pointerType === "mouse" && setActive(i)}>
            {PHOTOS[id].map((src, n) => (
              <img key={src} className={shot[i] === n ? "show" : ""} src={src} alt="" loading="lazy" />
            ))}
            <button onClick={() => setActive(i)} onFocus={() => setActive(i)} aria-expanded={active === i} aria-label={names[i]} />
            {PHOTOS[id].length > 1 && (
              <span className="thumbs">
                {PHOTOS[id].map((src, n) => (
                  <button key={src} aria-label={`${names[i]} ${n + 1}`} aria-pressed={shot[i] === n}
                    onClick={() => setShot(shot.map((v, k) => (k === i ? n : v)))}>
                    <img src={src} alt="" />
                  </button>
                ))}
              </span>
            )}
            <div>
              <h3>{names[i]}</h3>
              <p>{t.desc[i]}</p>
              <a href="#products">{t.explore}</a>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

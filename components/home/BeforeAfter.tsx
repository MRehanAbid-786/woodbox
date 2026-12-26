"use client";
import { useEffect, useRef } from "react";
import { sweep } from "@/lib/sweep";
import type { Dict } from "@/lib/i18n";

export default function BeforeAfter({ t }: { t: Dict["ba"] }) {
  const box = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => sweep(box.current!, input.current!), []);
  return (
    <section id="compare" className="ba">
      <h2>{t.title}</h2>
      <p>{t.sub}</p>
      <div ref={box} className="frame" dir="ltr">
        <img src="/ba/closed.jpg" alt={t.after} loading="lazy" />
        <img className="top" src="/ba/open.jpg" alt={t.before} loading="lazy" />
        <span className="tag l">{t.before}</span><span className="tag r">{t.after}</span>
        <i aria-hidden="true">‹ ›</i>
        <input ref={input} type="range" min={0} max={100} defaultValue={50} aria-label={t.sub} />
      </div>
    </section>
  );
}

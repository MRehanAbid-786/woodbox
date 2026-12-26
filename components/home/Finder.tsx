"use client";
import { useState } from "react";
import type { Dict } from "@/lib/i18n";

const PICKS = [["bin-single", "bin-double"], ["cooler"], ["gas-low", "gas-wide"], ["storage"]];
const ORDER = ["bin-single", "bin-double", "cooler", "gas-low", "gas-wide", "storage"];

export default function Finder({ t }: { t: Dict["shop"] }) {
  const [pick, setPick] = useState(0);
  return (
    <section id="finder" className="finder">
      <h2>{t.finder}</h2>
      <div className="choices" role="group" aria-label={t.finder}>
        {t.filters.map((f, i) => (
          <button key={f} aria-pressed={pick === i} onClick={() => setPick(i)}>{f}</button>
        ))}
      </div>
      <div className="results" key={pick} aria-live="polite">
        {PICKS[pick].map((id) => (
          <a key={id} href="#products">
            <img src={`/real/${id}.jpg`} alt="" loading="lazy" />
            <span>{t.names[ORDER.indexOf(id)]}</span>
          </a>
        ))}
      </div>
    </section>
  );
}

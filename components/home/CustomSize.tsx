"use client";
import { useState } from "react";
import { WHATSAPP } from "@/lib/contact";
import type { Dict, Locale } from "@/lib/i18n";


const TEXT = {
  en: { title: "Need a different size?", sub: "Tell us the space you have, in centimetres.", type: "Box for", dims: ["Width", "Height", "Depth"], colour: "Colour", hello: "Hello Wood Box, I would like a custom box.", send: "Send on WhatsApp", missing: "Enter all three sizes to continue." },
  ar: { title: "تحتاج مقاسًا مختلفًا؟", sub: "أخبرنا بالمساحة المتوفرة لديك بالسنتيمتر.", type: "صندوق لـ", dims: ["العرض", "الارتفاع", "العمق"], colour: "اللون", hello: "مرحبًا وود بوكس، أريد صندوقًا بمقاس خاص.", send: "أرسل عبر واتساب", missing: "أدخل المقاسات الثلاثة للمتابعة." },
};

export default function CustomSize({ t, locale }: { t: Dict["shop"]; locale: Locale }) {
  const x = TEXT[locale];
  const [type, setType] = useState(0);
  const [colour, setColour] = useState(0);
  const [size, setSize] = useState(["", "", ""]);
  const ready = size.every((v) => Number(v) > 0);
  const message = [x.hello, `${x.type}: ${t.filters[type]}`, ...x.dims.map((d, i) => `${d}: ${size[i] || "?"} cm`), `${x.colour}: ${t.colours[colour]}`].join("\n");
  const pills = (list: string[], on: number, pick: (n: number) => void, label: string) => (
    <fieldset>
      <legend>{label}</legend>
      {list.map((name, n) => (
        <button key={name} type="button" aria-pressed={on === n} onClick={() => pick(n)}>{name}</button>
      ))}
    </fieldset>
  );
  return (
    <section id="custom" className="custom">
      <h2>{x.title}</h2>
      <p>{x.sub}</p>
      <div className="custom-grid">
        <div>
          {pills(t.filters, type, setType, x.type)}
          <div className="dims">
            {x.dims.map((d, i) => (
              <label key={d}>{d} (cm)
                <input type="number" min="1" inputMode="numeric" value={size[i]}
                  onChange={(e) => setSize(size.map((v, k) => (k === i ? e.target.value : v)))} />
              </label>
            ))}
          </div>
          {pills(t.colours, colour, setColour, x.colour)}
        </div>
        <div className="note" aria-live="polite">
          <pre>{message}</pre>
          {!ready ? <p>{x.missing}</p> : (
            <a className="go" href={`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(message)}`} target="_blank" rel="noopener noreferrer">{x.send}</a>
          )}
        </div>
      </div>
    </section>
  );
}

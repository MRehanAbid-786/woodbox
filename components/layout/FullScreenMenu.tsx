"use client";
import { useEffect, useRef, useState } from "react";
import type { Dict, Locale } from "@/lib/i18n";
import { SECTIONS } from "@/lib/sections";

export default function FullScreenMenu({ t, locale, onClose }: { t: Dict; locale: Locale; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [active, setActive] = useState(0);
  useEffect(() => { ref.current?.showModal(); }, []);
  const close = () => ref.current?.close();
  return (
    <dialog ref={ref} onClose={onClose} aria-label={t.menu} className="menu">
      {SECTIONS.map(([id, , , photo], i) => (
        <img key={id} src={`/real/${photo}.jpg`} alt="" className={i === active ? "menu-bg on" : "menu-bg"} />
      ))}
      <div className="menu-body">
        <button onClick={close} className="glass-dark ms-auto block rounded-full px-5 py-2">{t.close}</button>
        <ol>
          {SECTIONS.map(([id, en, ar], i) => (
            <li key={id} className="menu-item" style={{ animationDelay: `${120 + i * 60}ms` }}>
              <a href={id === "products" ? `/${locale}/shop` : `/${locale}#${id}`} onClick={close} onMouseEnter={() => setActive(i)} onFocus={() => setActive(i)} className="menu-link">
                <small>0{i + 1}</small>{locale === "ar" ? ar : en}
              </a>
            </li>
          ))}
        </ol>
      </div>
    </dialog>
  );
}

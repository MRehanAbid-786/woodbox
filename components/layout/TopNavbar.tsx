"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { SECTIONS } from "@/lib/sections";
import type { Dict, Locale } from "@/lib/i18n";
import CartButton from "@/components/shop/CartButton";
import LanguageSwitch from "./LanguageSwitch";
import FullScreenMenu from "./FullScreenMenu";

export default function TopNavbar({ locale, t }: { locale: Locale; t: Dict }) {
  const [open, setOpen] = useState(false);
  const [here, setHere] = useState("home");
  useEffect(() => {
    const onScroll = () => {
      let id = "home";
      for (const [s] of SECTIONS) if ((document.getElementById(s)?.getBoundingClientRect().top ?? 1e9) < window.innerHeight / 2) id = s;
      setHere(id);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <>
      <header className={`nav sticky top-0 z-20 h-[76px] px-2 py-2 md:px-4`}>
        <div className="glass mx-auto flex h-[60px] max-w-7xl items-center gap-2 rounded-full px-3 md:px-5">
          <Link href={`/${locale}`} aria-label="Wood Box" dir="ltr" className="flex shrink-0 items-center gap-2">
            <img src="/logo-mark.svg" alt="" className="h-11" />
            <span className="hidden leading-none md:block">
              <span className="block text-lg font-bold text-tan">WOOD BOX</span>
              <span className="block text-[10px] tracking-[0.2em] text-ink">BOXES DESIGN</span>
            </span>
          </Link>
          <nav className="mx-auto hidden gap-5 text-sm xl:flex">
            {SECTIONS.slice(1).map(([id, en, ar]) => (
              <a key={id} href={id === "products" ? `/${locale}/shop` : `/${locale}#${id}`} aria-current={here === id ? "true" : undefined} className="nav-link">{locale === "ar" ? ar : en}</a>
            ))}
          </nav>
          <div className="ms-auto flex items-center gap-1.5 whitespace-nowrap text-xs sm:gap-2 sm:text-sm">
            <Link href={`/${locale}/account`} className="icon" aria-label={locale === "ar" ? "حسابي" : "My profile"}>
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4 21c0-4 3.6-6 8-6s8 2 8 6" /></svg>
            </Link>
            <CartButton locale={locale} t={t.shop} />
            <LanguageSwitch locale={locale} />
            <button onClick={() => setOpen(true)} className="pill" aria-haspopup="dialog" aria-label={t.menu}>
              <span aria-hidden="true">☰</span><span className="hidden sm:inline ms-2">{t.menu}</span>
            </button>
            <a href={`/${locale}#boxes`} className="hidden rounded-full bg-brown px-3 md:inline-block py-2 font-bold text-white sm:px-5">{t.order}</a>
          </div>
        </div>
        <span className="progress" aria-hidden="true" />
      </header>
      {open && <FullScreenMenu t={t} locale={locale} onClose={() => setOpen(false)} />}
    </>
  );
}

"use client";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import type { Locale } from "@/lib/i18n";

const OPTIONS: { code: Locale; label: string }[] = [{ code: "en", label: "EN" }, { code: "ar", label: "عربي" }];

export default function LanguageSwitch({ locale }: { locale: Locale }) {
  const router = useRouter();
  const path = usePathname();
  const [chosen, setChosen] = useState(locale);
  const [, start] = useTransition();
  const target = (code: Locale) => path.replace(/^\/(en|ar)/, `/${code}`);

  useEffect(() => {
    setChosen(locale);
    document.documentElement.lang = locale;
    document.documentElement.dir = locale === "ar" ? "rtl" : "ltr";
    document.documentElement.classList.remove("switching");
    router.prefetch(path.replace(/^\/(en|ar)/, locale === "en" ? "/ar" : "/en")); // instant switch
  }, [locale, path, router]);

  const pick = (code: Locale) => {
    if (code === chosen) return;
    setChosen(code); // the thumb slides first
    document.cookie = `lang=${code};path=/;max-age=31536000;samesite=lax`;
    document.documentElement.classList.add("switching");
    setTimeout(() => start(() => router.push(target(code), { scroll: false })), 220);
  };

  return (
    <div className="lang" dir="ltr" role="group" aria-label="Language / اللغة" data-on={chosen}>
      <span aria-hidden="true" />
      {OPTIONS.map((o) => <button key={o.code} lang={o.code} aria-pressed={chosen === o.code} onClick={() => pick(o.code)}>{o.label}</button>)}
    </div>
  );
}

"use client";
import type { FormEvent } from "react";
import type { Locale } from "@/lib/i18n";
import { MAP_QUERY, WHATSAPP } from "@/lib/contact";

const TEXT = {
  en: { title: "Contact us", sub: "Your message opens in WhatsApp, ready to send.", name: "Name", phone: "Phone", message: "How can we help?", send: "Send on WhatsApp", map: "Map to our shop" },
  ar: { title: "تواصل معنا", sub: "تُفتح رسالتك في واتساب جاهزة للإرسال.", name: "الاسم", phone: "الهاتف", message: "كيف نساعدك؟", send: "أرسل عبر واتساب", map: "خريطة المحل" },
};

export default function Contact({ locale }: { locale: Locale }) {
  const x = TEXT[locale];
  const send = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const text = [`${x.name}: ${f.get("name")}`, `${x.phone}: ${f.get("phone")}`, f.get("message")].join("\n");
    window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
  };
  return (
    <section id="contact" className="contact">
      <h2>{x.title}</h2>
      <p>{x.sub}</p>
      <div>
        <form onSubmit={send}>
          <label>{x.name}<input name="name" required autoComplete="name" /></label>
          <label>{x.phone}<input name="phone" type="tel" required autoComplete="tel" /></label>
          <label>{x.message}<textarea name="message" rows={4} required /></label>
          <button>{x.send}</button>
        </form>
        <iframe title={x.map} loading="lazy" src={`https://maps.google.com/maps?q=${encodeURIComponent(MAP_QUERY)}&hl=${locale}&z=15&output=embed`} />
      </div>
    </section>
  );
}

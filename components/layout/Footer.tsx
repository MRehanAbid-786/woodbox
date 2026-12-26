import type { Locale } from "@/lib/i18n";
import { INSTAGRAM, WHATSAPP } from "@/lib/contact";
import { SECTIONS } from "@/lib/sections";

const TEXT = {
  en: { visit: "Visit us", address: ["Shuwaikh Industrial Area 3", "Block B, Building 204, Shop No. 37", "Opposite Al Shamali Sweets Factory", "Kuwait"], map: "Open in Maps", contact: "Contact", hours: "Open 24 hours, every day", links: "Explore", cta: "Ready to tidy up outside?", shop: "Shop boxes", chat: "Chat with us", pay: "Payment", payText: "Prices in Kuwaiti Dinars. Pay by our authorised methods or official Wood Box payment links.", policy: "Terms and privacy" },
  ar: { visit: "زورونا", address: ["الشويخ الصناعية 3", "قطعة ب، مبنى 204، محل رقم 37", "مقابل مصنع حلويات الشمالي", "الكويت"], map: "افتح الخريطة", contact: "تواصل معنا", hours: "مفتوح 24 ساعة طوال الأسبوع", links: "استكشف", cta: "جاهز لترتيب خارج بيتك؟", shop: "تسوق الصناديق", chat: "راسلنا", pay: "الدفع", payText: "الأسعار بالدينار الكويتي. ادفع بالوسائل المعتمدة أو روابط الدفع الرسمية من وود بوكس.", policy: "الشروط والخصوصية" },
};
const MAP = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent("Wood Box, Building 204, Block B, Shuwaikh Industrial Area 3, Kuwait");
const out = { target: "_blank", rel: "noopener noreferrer" };

export default function Footer({ locale }: { locale: Locale }) {
  const x = TEXT[locale];
  return (
    <footer className="foot">
      <div className="cta">
        <strong>{x.cta}</strong>
        <a href={`/${locale}#products`}>{x.shop}</a>
        <a href={`https://wa.me/${WHATSAPP}`} {...out}>{x.chat}</a>
      </div>
      <div>
        <img src="/logo.svg" alt="Wood Box" />
        <address>
          <h2>{x.visit}</h2>
          {x.address.map((line) => <p key={line}>{line}</p>)}
          <a href={MAP} {...out}>{x.map}</a>
        </address>
        <div>
          <h2>{x.contact}</h2>
          <a href={`tel:+${WHATSAPP}`} dir="ltr">+965 9876 8684</a>
          <a href={`https://wa.me/${WHATSAPP}`} {...out}>WhatsApp</a>
          <a href={INSTAGRAM} {...out}>Instagram</a>
          <p>{x.hours}</p>
        </div>
        <nav aria-label={x.links}>
          <h2>{x.links}</h2>
          {SECTIONS.slice(1).map(([id, en, ar]) => <a key={id} href={`/${locale}#${id}`}>{locale === "ar" ? ar : en}</a>)}
          <a href={`https://woodboxkw.com/${locale === "en" ? "en/" : ""}policy`} {...out}>{x.policy}</a>
        </nav>
      </div>
      <p className="pay"><strong>{x.pay}</strong> {x.payText}</p>
      <small>© {new Date().getFullYear()} Wood Box</small>
      <a className="chat-fab" href={`https://wa.me/${WHATSAPP}`} aria-label="WhatsApp" {...out}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 3C6.500 3 2 6.800 2 11.500c0 2.300 1.100 4.400 2.900 5.900L4 21l4.200-1.800c1.200.500 2.500.800 3.800.800 5.500 0 10-3.800 10-8.500S17.500 3 12 3z" /></svg>
      </a>
    </footer>
  );
}

import type { Locale } from "@/lib/i18n";
import { WHATSAPP } from "@/lib/contact";

// Add only reviews that real customers sent, with their permission to publish.
const REVIEWS: { name: string; text: string }[] = [];

const TEXT = {
  en: { title: "Customer reviews", promises: [["1 year", "Warranty on manufacturing defects"], ["KD 10", "Delivery and standard installation per order"], ["14 days", "To request a return or exchange"]], ask: "Bought a Wood Box? Tell us how it is working for you.", send: "Share your experience" },
  ar: { title: "آراء العملاء", promises: [["سنة", "ضمان على عيوب التصنيع"], ["10 د.ك", "التوصيل والتركيب العادي للطلب"], ["14 يومًا", "لطلب الإرجاع أو الاستبدال"]], ask: "اشتريت من وود بوكس؟ أخبرنا عن تجربتك.", send: "شاركنا تجربتك" },
};

export default function Reviews({ locale }: { locale: Locale }) {
  const x = TEXT[locale];
  return (
    <section id="reviews" className="reviews">
      <h2>{x.title}</h2>
      <ul>
        {x.promises.map(([big, small]) => <li key={small}><strong>{big}</strong>{small}</li>)}
      </ul>
      <div>
        {REVIEWS.map((r) => (
          <blockquote key={r.name + r.text}><p>{r.text}</p><cite>{r.name}</cite></blockquote>
        ))}
      </div>
      <p>{x.ask}</p>
      <a href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noopener noreferrer">{x.send}</a>
    </section>
  );
}

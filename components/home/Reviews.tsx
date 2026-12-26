import type { Locale } from "@/lib/i18n";
import { WHATSAPP } from "@/lib/contact";

// Layout placeholders only: they appear with `npm run dev`, never on the live site.
const SAMPLES = [
  { name: "Bin box", text: "The double bin box hides both bins and the front of the house looks much tidier." },
  { name: "Water cooler box", text: "The water cooler box looks neat beside our entrance and the taps are easy to reach." },
  { name: "Cylinder box", text: "The gas cylinder box has wheels, so it is easy to move when needed." },
  { name: "Storage cabinet", text: "The storage cabinet keeps our tools and shoes out of sight." },
  { name: "التوصيل", text: "تم التوصيل والتركيب بشكل مرتب، والصندوق يناسب واجهة المنزل." },
];

// Add only reviews that real customers sent, with their permission to publish.
const REAL_REVIEWS: { name: string; text: string }[] = [];

const REVIEWS = process.env.NODE_ENV === "development" ? [...SAMPLES, ...REAL_REVIEWS] : REAL_REVIEWS;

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
          <blockquote key={r.name + r.text}><p dir="auto">{r.text}</p><cite>{r.name}</cite></blockquote>
        ))}
      </div>
      <p>{x.ask}</p>
      <a href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noopener noreferrer">{x.send}</a>
    </section>
  );
}
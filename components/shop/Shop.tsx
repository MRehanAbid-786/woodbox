"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent, type InputHTMLAttributes } from "react";
import { COLOURS, ITEMS, save, unit, useCart, useStored, type Line } from "@/lib/cart";
import { WHATSAPP } from "@/lib/contact";
import type { Dict } from "@/lib/i18n";

const DELIVERY = 10; // KD per order
// Official logos go in public/payments/ (knet.svg, visa.svg, mastercard.svg, apple-pay.svg).
// A method shows its name until its file is there. Keep only the methods you accept.
const PAY = [["KNET", "knet"], ["Visa", "visa"], ["Mastercard", "mastercard"], ["Apple Pay", "apple-pay"]].map(([name, file]) => ({ name, img: `/payments/${file}.svg` }));
const EXTRA: Record<string, string[]> = { "bin-single": ["bin-pair"], "bin-double": ["bin-pair"], cooler: ["cooler-colours"], "gas-low": ["gas-pair"], "gas-wide": ["gas-pair"] };

const TEXT = {
  en: { countryLabel: "Country", country: "Kuwait", first: "First name", last: "Last name", area: "Area", block: "Block", street: "Street", house: "House / building", extra: "Floor, flat (optional)", method: "Shipping method", install: "Delivery and standard installation", contact: "Contact", ship: "Delivery", email: "Email (optional)", hint: "Area, block, street, house number", subtotal: "Subtotal", qty: "Quantity", now: "Buy now", facts: [["Delivery", "KD 10 delivery and standard installation per order."], ["Warranty", "1 year on manufacturing defects."], ["Returns", "Request a return or exchange within 14 days."]], more: "You may also like", checkout: "Checkout", empty: "Your cart is empty.", back: "Back to shop", name: "Name", phone: "Phone", address: "Delivery address", pay: "Preferred payment", note: "No money is taken on this site. We confirm payment with you on WhatsApp.", place: "Review order on WhatsApp", delivery: "Delivery", total: "Total", tbc: "Plus items priced on request", ready: "Your order is ready to send", send: "Send on WhatsApp", pending: "It is confirmed only after you send it and we reply.", account: "My profile", saved: "Saved on this device only.", save: "Save", done: "Saved", orders: "My order requests", none: "No orders yet." },
  ar: { countryLabel: "الدولة", country: "الكويت", first: "الاسم الأول", last: "اسم العائلة", area: "المنطقة", block: "قطعة", street: "الشارع", house: "منزل / مبنى", extra: "الدور، الشقة (اختياري)", method: "طريقة التوصيل", install: "التوصيل والتركيب العادي", contact: "التواصل", ship: "التوصيل", email: "البريد الإلكتروني (اختياري)", hint: "المنطقة، القطعة، الشارع، رقم المنزل", subtotal: "المجموع الفرعي", qty: "الكمية", now: "اشتر الآن", facts: [["التوصيل", "10 د.ك للتوصيل والتركيب العادي للطلب."], ["الضمان", "سنة على عيوب التصنيع."], ["الإرجاع", "اطلب الإرجاع أو الاستبدال خلال 14 يومًا."]], more: "قد يعجبك أيضًا", checkout: "إتمام الطلب", empty: "سلتك فارغة.", back: "العودة للمتجر", name: "الاسم", phone: "الهاتف", address: "عنوان التوصيل", pay: "طريقة الدفع المفضلة", note: "لا يتم سحب أي مبلغ في هذا الموقع. نؤكد الدفع معك عبر واتساب.", place: "مراجعة الطلب على واتساب", delivery: "التوصيل", total: "المجموع", tbc: "بالإضافة إلى منتجات يحدد سعرها عند الطلب", ready: "طلبك جاهز للإرسال", send: "إرسال عبر واتساب", pending: "لا يتأكد الطلب إلا بعد إرساله وردنا عليك.", account: "حسابي", saved: "محفوظ على هذا الجهاز فقط.", save: "حفظ", done: "تم الحفظ", orders: "طلباتي", none: "لا توجد طلبات بعد." },
};
type Props = { locale: "en" | "ar"; t: Dict["shop"] };
type Order = { ref: string; text: string; total: number };
const kd = (v: number) => <bdi>{v.toFixed(3)} KWD</bdi>;

function Logo({ name, img }: { name: string; img: string }) {
  const [ok, setOk] = useState(false);
  return <>{!ok && name}<img src={img} alt={name} hidden={!ok} ref={(el) => { if (el?.complete && el.naturalWidth) setOk(true); }} onLoad={() => setOk(true)} /></>;
}
const Pay = () => <ul className="pays">{PAY.map((p) => <li key={p.name}><Logo {...p} /></li>)}</ul>;

// Written from the product photos. Check them against the real products.
const ABOUT: Record<string, { en: string; ar: string }> = {
  "bin-single": { en: "Keeps one waste bin out of sight. Upright slats and a black frame give the front of your home a neat, finished look.", ar: "يخفي حاوية نفايات واحدة، بشرائح طولية وإطار أسود يمنحان واجهة منزلك مظهرًا مرتبًا." },
  "bin-double": { en: "Room for two waste bins behind two front doors, with the same slatted finish and black frame.", ar: "يتسع لحاويتين خلف بابين أماميين، بنفس تشطيب الشرائح والإطار الأسود." },
  cooler: { en: "A tall cabinet around your water cooler, with an open niche for the taps and basin. Made for entrances and outside walls.", ar: "خزانة طويلة لبرادة الماء مع فتحة للصنابير والحوض، مناسبة للمداخل والجدران الخارجية." },
  "gas-low": { en: "A compact unit on wheels with mesh openings for air, so it can be moved when you need to reach behind it.", ar: "وحدة صغيرة على عجلات بفتحات شبكية للتهوية، يسهل تحريكها عند الحاجة." },
  "gas-wide": { en: "A wider unit on wheels with two front doors and a flat top.", ar: "وحدة عريضة على عجلات ببابين أماميين وسطح مستوٍ." },
  storage: { en: "A tall two-door cabinet for tools, shoes and outdoor items you want kept tidy.", ar: "خزانة طويلة ببابين للأدوات والأحذية وأغراض الخارج." },
};

export function ProductView({ locale, t, id }: Props & { id: string }) {
  const x = TEXT[locale], i = ITEMS.findIndex((p) => p.id === id);
  const [c, setC] = useState(0), [q, setQ] = useState(1), [shot, setShot] = useState(id);
  const [, change] = useCart();
  const router = useRouter();
  const price = unit(i, c);
  return (
    <main className="store">
      <Link href={`/${locale}/shop`}>{x.back}</Link>
      <div className="pdp">
        <div className="gallery">
          <div className="big" onPointerMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); e.currentTarget.style.setProperty("--o", `${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`); }}>
            <img key={shot} src={`/real/${shot}.jpg`} alt={t.names[i]} />
          </div>
          <div className="row">
            {[id, ...(EXTRA[id] ?? [])].map((s) => <button key={s} aria-pressed={shot === s} onClick={() => setShot(s)}><img src={`/real/${s}.jpg`} alt={t.names[i]} /></button>)}
          </div>
        </div>
        <div className="info">
          <h1>{t.names[i]}</h1>
          <p className="price">{price === null ? t.ask : kd(price)}</p>
          <p className="about">{ABOUT[id]?.[locale]}</p>
          <div className="row" role="group" aria-label={t.colour}>
            {COLOURS.map((hex, n) => <button key={hex} className="chip" aria-pressed={c === n} onClick={() => setC(n)}><b style={{ background: hex }} />{t.colours[n]}</button>)}
          </div>
          <div className="row">
            <span>{x.qty}</span>
            <button className="chip" aria-label={t.less} onClick={() => setQ(Math.max(1, q - 1))}>−</button>{q}
            <button className="chip" aria-label={t.more} onClick={() => setQ(q + 1)}>+</button>
          </div>
          <button className="cta" onClick={() => { change(i, c, q); router.push(`/${locale}/checkout`); }}>{x.now}</button>
          <button className="cta alt" onClick={() => change(i, c, q)}>{t.add}</button>
          <Pay />
          {x.facts.map(([h, body]) => <details key={h}><summary>{h}</summary><p>{body}</p></details>)}
        </div>
      </div>
      <h2>{x.more}</h2>
      <div className="more">
        {ITEMS.filter((p) => p.id !== id).slice(0, 4).map((p) => (
          <Link key={p.id} href={`/${locale}/product/${p.id}`}><img src={`/real/${p.id}.jpg`} alt="" />{t.names[ITEMS.indexOf(p)]}</Link>
        ))}
      </div>
    </main>
  );
}

const field = (name: string, label: string, value: string | undefined, props: InputHTMLAttributes<HTMLInputElement>) => (
  <label className="float"><input name={name} placeholder=" " defaultValue={value} {...props} /><span>{label}</span></label>
);

export function Checkout({ locale, t }: Props) {
  const x = TEXT[locale];
  const [cart] = useCart();
  const me = useStored<Record<string, string>>("wb-me", {});
  const router = useRouter();
  const sum = cart.reduce((n, l) => n + (unit(l.i, l.c) ?? 0) * l.q, 0);
  const unpriced = cart.some((l) => ITEMS[l.i].price === null);
  const line = (l: Line) => `${l.q} × ${t.names[l.i]} (${t.colours[l.c]})`;
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget) as unknown as Iterable<[string, string]>) as Record<string, string>;
    f.name = `${f.first} ${f.last}`.trim();
    f.address = [f.area, `${x.block} ${f.block}`, f.street, `${x.house} ${f.house}`, f.extra, x.country].filter(Boolean).join(", ");
    const ref = `WB-${Date.now().toString(36).toUpperCase()}`;
    const total = sum + DELIVERY;
    const text = [ref, ...cart.map(line), `${x.total}: ${total.toFixed(3)} KWD`, unpriced ? x.tbc : "", `${x.name}: ${f.name}`, f.email, `${x.phone}: ${f.phone}`, `${x.address}: ${f.address}`, `${x.pay}: ${f.pay}`].filter(Boolean).join("\n");
    save("wb-me", { name: f.name, phone: f.phone, address: f.address, area: f.area, block: f.block, street: f.street, house: f.house });
    let old: Order[] = [];
    try { old = JSON.parse(localStorage.getItem("wb-orders") || "[]"); } catch {}
    save("wb-orders", [{ ref, text, total }, ...old]);
    router.push(`/${locale}/order-confirmed`);
  };
  if (!cart.length) return <main className="store"><p>{x.empty}</p><Link className="cta" href={`/${locale}/shop`}>{x.back}</Link></main>;
  return (
    <main className="store checkout">
      <header><Link href={`/${locale}`}><img src="/logo.svg" alt="Wood Box" /></Link><Link href={`/${locale}/shop`}>{x.back}</Link></header>
      <form key={me.name} onSubmit={submit}>
        <h2>{x.contact}</h2>
        {field("phone", x.phone, me.phone, { type: "tel", required: true, autoComplete: "tel" })}
        {field("email", x.email, "", { type: "email", autoComplete: "email" })}
        <h2>{x.ship}</h2>
        {field("country", x.countryLabel, x.country, { readOnly: true })}
        <div className="two">
          {field("first", x.first, me.name?.split(" ")[0], { required: true, autoComplete: "given-name" })}
          {field("last", x.last, me.name?.split(" ").slice(1).join(" "), { required: true, autoComplete: "family-name" })}
        </div>
        <div className="two">
          {field("area", x.area, me.area, { required: true })}
          {field("block", x.block, me.block, { required: true })}
        </div>
        {field("street", x.street, me.street ?? me.address, { required: true })}
        <div className="two">
          {field("house", x.house, me.house, { required: true })}
          {field("extra", x.extra, "", {})}
        </div>
        <h2>{x.method}</h2>
        <div className="methods"><p><span>{x.install}</span><strong>{kd(DELIVERY)}</strong></p></div>
        <h2>{x.pay}</h2>
        <p>{x.note}</p>
        <div className="methods">
          {PAY.map((p, n) => <label key={p.name}><input type="radio" name="pay" value={p.name} defaultChecked={!n} /><span>{p.name}</span><i className="pays"><Logo {...p} /></i></label>)}
        </div>
        <button className="cta">{x.place}</button>
      </form>
      <aside>
        {cart.map((l) => (
          <div className="item" key={`${l.i}-${l.c}`}>
            <span className="thumb"><img src={`/real/${ITEMS[l.i].id}.jpg`} alt="" /><b>{l.q}</b></span>
            <span>{t.names[l.i]}<br /><small>{t.colours[l.c]}</small></span>
            <span>{unit(l.i, l.c) === null ? t.ask : kd(unit(l.i, l.c)! * l.q)}</span>
          </div>
        ))}
        <p>{x.subtotal}<span>{kd(sum)}</span></p>
        <p>{x.delivery}<span>{kd(DELIVERY)}</span></p>
        <p className="grand">{x.total}<span>{kd(sum + DELIVERY)}</span></p>
        {unpriced && <small>{x.tbc}</small>}
      </aside>
    </main>
  );
}

export function Confirmed({ locale }: { locale: "en" | "ar" }) {
  const x = TEXT[locale], order = useStored<Order[]>("wb-orders", [])[0];
  if (!order) return <main className="store"><p>{x.none}</p><Link href={`/${locale}`}>{x.back}</Link></main>;
  return (
    <main className="store done">
      <span className="tick" aria-hidden="true">✓</span>
      <h1>{x.ready}</h1>
      <p><bdi>{order.ref}</bdi>, {kd(order.total)}</p>
      <p>{x.pending}</p>
      <a className="cta" href={`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(order.text)}`} target="_blank" rel="noopener noreferrer" onClick={() => save("wb-cart", [])}>{x.send}</a>
      <Link href={`/${locale}`}>{x.back}</Link>
    </main>
  );
}

export function Account({ locale }: { locale: "en" | "ar" }) {
  const x = TEXT[locale];
  const me = useStored<Record<string, string>>("wb-me", {});
  const orders = useStored<Order[]>("wb-orders", []);
  const [done, setDone] = useState(false);
  return (
    <main className="store">
      <h1>{x.account}</h1>
      <p>{x.saved}</p>
      <form key={me.name} onSubmit={(e) => { e.preventDefault(); save("wb-me", Object.fromEntries(new FormData(e.currentTarget) as unknown as Iterable<[string, string]>)); setDone(true); }}>
        {(["name", "phone", "address"] as const).map((k) => <label key={k}>{x[k]}<input name={k} defaultValue={me[k]} /></label>)}
        <button className="cta">{done ? x.done : x.save}</button>
      </form>
      <h2>{x.orders}</h2>
      {!orders.length && <p>{x.none}</p>}
      {orders.map((o) => <details key={o.ref}><summary><bdi>{o.ref}</bdi>, {kd(o.total)}</summary><pre dir="auto">{o.text}</pre></details>)}
    </main>
  );
}

"use client";
import { useState } from "react";
import type { Locale } from "@/lib/i18n";
import { WHATSAPP } from "@/lib/contact";

// Answers summarise the shop's Terms & Conditions. Update both together. Each item: [topic number, question, answer].
const TEXT = {
  en: { title: "Questions and answers", all: "Read the full terms", search: "Search the questions", none: "No answer matches.", ask: "Ask us on WhatsApp", topics: ["All", "Delivery", "Warranty", "Orders"], items: [
    [1, "Where do you deliver, and what does it cost?", "We deliver to serviceable areas across Kuwait. Delivery and standard installation cost KD 10 per order for one address, unless stated otherwise."],
    [1, "What does installation include?", "Transport, unpacking and assembly. Building, flooring, levelling, electrical, plumbing, drainage, gas and structural work are not included unless agreed."],
    [2, "Is there a warranty?", "One year against manufacturing defects and faulty workmanship, from delivery or completed installation, whichever is later. Wear and tear, accidents, misuse and alterations are not covered."],
    [2, "How do I make a warranty claim?", "Send us your invoice, name and registered mobile number, the product name and model, a description of the problem, and photos or video if you can."],
    [3, "Can I return or exchange a box?", "You can ask within 14 days of receiving it, subject to Kuwait consumer protection rules. For a change of mind, it must be unused, undamaged and in its original condition."],
    [3, "Can I cancel my order?", "Ask our customer service before the order is dispatched. After dispatch, the return and refund policy applies."],
  ] },
  ar: { title: "أسئلة وأجوبة", all: "اقرأ الشروط كاملة", search: "ابحث في الأسئلة", none: "لا توجد إجابة مطابقة.", ask: "اسألنا عبر واتساب", topics: ["الكل", "التوصيل", "الضمان", "الطلبات"], items: [
    [1, "أين توصلون وكم التكلفة؟", "نوصل إلى المناطق المخدومة في الكويت. التوصيل والتركيب العادي 10 د.ك للطلب لعنوان واحد، ما لم يُذكر غير ذلك."],
    [1, "ماذا يشمل التركيب؟", "النقل وفك التغليف والتجميع. لا يشمل أعمال البناء والأرضيات والتسوية والكهرباء والسباكة والصرف والغاز والتعديلات الإنشائية إلا بالاتفاق."],
    [2, "هل يوجد ضمان؟", "سنة واحدة ضد عيوب التصنيع وسوء المصنعية، من تاريخ التسليم أو اكتمال التركيب أيهما أبعد. لا يشمل الاستهلاك الطبيعي والحوادث وسوء الاستخدام والتعديلات."],
    [2, "كيف أقدم طلب ضمان؟", "أرسل الفاتورة والاسم ورقم الهاتف المسجل واسم المنتج وطرازه ووصف المشكلة، مع صور أو فيديو إن أمكن."],
    [3, "هل يمكن الإرجاع أو الاستبدال؟", "يمكنك الطلب خلال 14 يومًا من الاستلام وفق قوانين حماية المستهلك في الكويت. عند تغيير الرأي يجب أن يكون المنتج غير مستخدم وسليمًا وبحالته الأصلية."],
    [3, "هل يمكنني إلغاء الطلب؟", "تواصل مع خدمة العملاء قبل شحن الطلب. بعد الشحن تطبق سياسة الإرجاع والاسترداد."],
  ] },
};

export default function Faq({ locale }: { locale: Locale }) {
  const x = TEXT[locale];
  const [topic, setTopic] = useState(0);
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const shown = x.items.filter(([n, ask, answer]) => (!topic || n === topic) && `${ask} ${answer}`.toLowerCase().includes(q));
  return (
    <section id="faq" className="faq">
      <h2>{x.title}</h2>
      <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={x.search} aria-label={x.search} />
      <div className="topics">
        {x.topics.map((name, n) => <button key={name} aria-pressed={topic === n} onClick={() => setTopic(n)}>{name}</button>)}
      </div>
      <div className="answers">
        {shown.map(([, ask, answer]) => (
          <details key={ask} name="faq">
            <summary>{ask}</summary>
            <p>{answer}</p>
          </details>
        ))}
      </div>
      {!shown.length && <p>{x.none}</p>}
      <p className="more">
        <a href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noopener noreferrer">{x.ask}</a>
        <a href={`https://woodboxkw.com/${locale === "en" ? "en/" : ""}policy`} target="_blank" rel="noopener noreferrer">{x.all}</a>
      </p>
    </section>
  );
}

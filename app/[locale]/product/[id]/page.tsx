import { ProductView } from "@/components/shop/Shop";
import { getDict } from "@/lib/i18n";
import { notFound } from "next/navigation";
import { ITEMS } from "@/lib/products";

export default async function Page({ params }: { params: Promise<{ locale: string; id: string }> }) {
  const p = await params;
  const locale = p.locale === "ar" ? "ar" : "en";
  if (!ITEMS.some((i) => i.id === p.id)) notFound();
  return <ProductView key={p.id} id={p.id} locale={locale} t={(await getDict(locale)).shop} />;
}

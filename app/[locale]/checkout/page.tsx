import { Checkout } from "@/components/shop/Shop";
import { getDict } from "@/lib/i18n";

export default async function Page({ params }: { params: Promise<{ locale: string; id: string }> }) {
  const p = await params;
  const locale = p.locale === "ar" ? "ar" : "en";
  return <Checkout locale={locale} t={(await getDict(locale)).shop} />;
}

import Catalog from "@/components/shop/Catalog";
import { getDict } from "@/lib/i18n";

export default async function Page({ params }: { params: Promise<{ locale: string; id: string }> }) {
  const p = await params;
  const locale = p.locale === "ar" ? "ar" : "en";
  return <Catalog locale={locale} t={(await getDict(locale)).shop} />;
}

import HomeTour from "@/components/home/HomeTour";
import Categories from "@/components/home/Categories";
import BeforeAfter from "@/components/home/BeforeAfter";
import Products from "@/components/home/Products";
import Showroom from "@/components/home/Showroom";
import CustomSize from "@/components/home/CustomSize";
import Reviews from "@/components/home/Reviews";
import Faq from "@/components/home/Faq";
import Contact from "@/components/home/Contact";
import Stack from "@/components/home/Stack";
import Finder from "@/components/home/Finder";
import { getDict } from "@/lib/i18n";

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const locale = (await params).locale === "ar" ? "ar" : "en";
  const t = await getDict(locale);
  return (
    <main>
      <HomeTour t={t.tour} store={t.shop} />
      <Categories t={t.cats} names={t.lines} />
      <Products t={t.shop} locale={locale} />
      <BeforeAfter t={t.ba} />
      <Finder t={t.shop} />
      <CustomSize t={t.shop} locale={locale} />
      <Showroom t={t.shop} />
      <Reviews locale={locale} />
      <Faq locale={locale} />
      <Contact locale={locale} />
      <Stack />
    </main>
  );
}

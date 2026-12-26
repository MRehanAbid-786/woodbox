import { Confirmed } from "@/components/shop/Shop";

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  return <Confirmed locale={(await params).locale === "ar" ? "ar" : "en"} />;
}

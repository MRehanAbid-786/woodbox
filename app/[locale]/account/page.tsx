import { Account } from "@/components/shop/Shop";

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  return <Account locale={(await params).locale === "ar" ? "ar" : "en"} />;
}

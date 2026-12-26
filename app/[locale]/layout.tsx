import { notFound } from "next/navigation";
import { Space_Grotesk, IBM_Plex_Sans_Arabic } from "next/font/google";
import TopNavbar from "@/components/layout/TopNavbar";
import { getDict } from "@/lib/i18n";
import "./globals.css";

export const viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" as const };

const latin = Space_Grotesk({ subsets: ["latin"] });
const arabic = IBM_Plex_Sans_Arabic({ subsets: ["arabic"], weight: ["400", "700"] });

import Footer from "@/components/layout/Footer";
import SiteBackground from "@/components/layout/SiteBackground";

export default async function Layout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (locale !== "en" && locale !== "ar") notFound();
  return (
    <html lang={locale} dir={locale === "ar" ? "rtl" : "ltr"}>
      <body suppressHydrationWarning className={`${locale === "ar" ? arabic.className : latin.className} bg-white text-ink`}>
        <SiteBackground />
        <TopNavbar locale={locale} t={await getDict(locale)} />
        {children}
        <Footer locale={locale} />
      </body>
    </html>
  );
}

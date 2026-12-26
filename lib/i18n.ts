import "server-only";
import en from "@/messages/en.json";
import ar from "@/messages/ar.json";
import { TEXT } from "@/lib/tour";
import { translateTree } from "@/lib/translate";

export type Locale = "en" | "ar";
export type Dict = typeof en;
export type TourText = (typeof TEXT)["en"];

/** English is the source. Arabic comes from Google; the saved files are used if Google is unavailable. */
export async function getDict(locale: string): Promise<Dict & { tour: TourText }> {
  const source = { ...en, tour: TEXT.en };
  if (locale !== "ar") return source;
  const saved = { ...ar, tour: TEXT.ar };
  if (!process.env.GOOGLE_TRANSLATE_API_KEY) return saved;
  try {
    return await translateTree(source, "ar");
  } catch (error) {
    console.error(error);
    return saved;
  }
}

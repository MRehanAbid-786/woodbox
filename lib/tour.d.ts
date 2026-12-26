export const TEXT: Record<"en" | "ar", { headline: string; shop: string; seeAll: string; title: string; rooms: string[]; tip: string; open: string; close: string; next: string; go: string; note: string; play: string; pause: string; items: Record<string, string[]> }>;
export const OPEN: Record<string, number[]>;
export const SCENES: { id: string; doors: [number, number[]][]; items: [string, number[]][] }[];

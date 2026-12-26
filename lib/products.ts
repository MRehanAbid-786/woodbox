// Shared by server and browser code, so no "use client" here.
// price: null shows "Price on request". extra: added for grey or black.
export const ITEMS: { id: string; price: number | null; extra: number; path: string }[] = [
  { id: "bin-single", price: 109, extra: 22, path: "/product/14-upgraded-bin-box-%E2%80%93-single" },
  { id: "bin-double", price: 199, extra: 40, path: "/product/17-upgraded-bin-box-%E2%80%93-double" },
  { id: "cooler", price: null, extra: 0, path: "" },
  { id: "gas-low", price: null, extra: 0, path: "" },
  { id: "gas-wide", price: null, extra: 0, path: "" },
  { id: "storage", price: null, extra: 0, path: "" },
];
export const COLOURS = ["#4a2a18", "#7d7d7d", "#161616"];
export type Line = { i: number; c: number; q: number };
export const unit = (i: number, c: number) => {
  const p = ITEMS[i];
  return p.price === null ? null : p.price + (c ? p.extra : 0);
};


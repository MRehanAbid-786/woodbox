"use client";
import { useEffect } from "react";
import { woodgrain } from "@/lib/woodgrain";

// Stacks every <section> on the page, new ones included. A section pins only after its
// bottom has been on screen, so nothing is skipped. Each gets its own solid animated background.
export default function Stack() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const parent = document.querySelector(".tour")?.parentElement;
    if (!parent) return;
    const all = Array.from(parent.querySelectorAll<HTMLElement>(":scope > section"));
    const pinned = all.slice(0, -1); // the last one has nothing to slide over it
    // A screen-sized canvas that follows the view: far lighter than one as tall as the section
    const grounds = all.map((el) => {
      el.dataset.stacked = "";
      const box = document.createElement("span");
      box.className = "panel-bg";
      const canvas = document.createElement("canvas");
      box.append(canvas);
      el.append(box);
      return { box, stop: woodgrain(canvas) };
    });
    const tops: number[] = [];
    const paint = () => {
      all.forEach((el, i) => {
        const { box } = grounds[i];
        const y = Math.min(Math.max(0, -el.getBoundingClientRect().top), el.clientHeight - box.offsetHeight);
        box.style.transform = `translateY(${y}px)`;
      });
      pinned.forEach((el, i) => {
        const start = Math.min(window.innerHeight, tops[i] + el.offsetHeight);
        const cover = (start - all[i + 1].getBoundingClientRect().top) / (start - 76);
        el.style.filter = cover > 0 ? `brightness(${1 - Math.min(cover, 1) * 0.4})` : "";
      });
    };
    const measure = () => {
      pinned.forEach((el, i) => {
        tops[i] = Math.min(76, window.innerHeight - el.offsetHeight);
        el.style.position = "sticky";
        el.style.top = `${tops[i]}px`;
      });
      paint();
    };
    // A pinned section reports its pinned position, so unpin for a moment to find where a link should land
    const jump = (e: MouseEvent) => {
      const link = (e.target as Element).closest('a[href^="#"]');
      const target = link && document.getElementById(link.getAttribute("href")!.slice(1));
      if (!target || e.defaultPrevented) return;
      e.preventDefault();
      pinned.forEach((el) => { el.style.position = "relative"; el.style.top = "0px"; });
      const y = target.getBoundingClientRect().top + window.scrollY - 76;
      measure();
      window.scrollTo({ top: y });
    };
    const sizes = new ResizeObserver(measure);
    all.forEach((el) => sizes.observe(el));
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", paint, { passive: true });
    document.addEventListener("click", jump);
    return () => {
      sizes.disconnect();
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", paint);
      document.removeEventListener("click", jump);
      grounds.forEach((g) => { g.stop(); g.box.remove(); });
      all.forEach((el) => { delete el.dataset.stacked; el.removeAttribute("style"); });
    };
  }, []);
  return null;
}

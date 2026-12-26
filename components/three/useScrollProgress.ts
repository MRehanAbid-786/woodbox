import { useEffect, useRef, type RefObject } from "react";

/** 0 at the top of the track, 1 at its end. A ref, so scrolling never re-renders. */
export function useScrollProgress(track: RefObject<HTMLElement | null>) {
  const progress = useRef(0);
  useEffect(() => {
    const update = () => {
      const el = track.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      progress.current = Math.min(1, Math.max(0, (76 - r.top) / (r.height - innerHeight + 76)));
    };
    update();
    addEventListener("scroll", update, { passive: true });
    addEventListener("resize", update);
    return () => { removeEventListener("scroll", update); removeEventListener("resize", update); };
  }, [track]);
  return progress;
}

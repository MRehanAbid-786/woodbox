// Moves the divider back and forth until the visitor takes over. Returns a stop function.
export function sweep(box, input) {
  let id = 0, start = 0;
  const set = (v) => box.style.setProperty("--p", `${v}%`);
  const stop = () => cancelAnimationFrame(id);
  const onInput = () => { stop(); set(input.value); };
  const loop = (ms) => { start ||= ms; const k = (ms - start) / 600; if (k >= 4 * Math.PI) { io.done = true; set(50); input.value = 50; return; } const v = 50 + 36 * Math.sin(k); set(v); input.value = v; id = requestAnimationFrame(loop); };
  input.addEventListener("input", onInput); input.addEventListener("pointerdown", stop);
  const io = new IntersectionObserver(([e]) => { stop(); if (e.isIntersecting && !io.done && !matchMedia("(prefers-reduced-motion: reduce)").matches) id = requestAnimationFrame(loop); }, { threshold: 0.4 });
  const done = () => { io.done = true; };
  input.addEventListener("pointerdown", done); input.addEventListener("keydown", () => { done(); stop(); });
  io.observe(box);
  return () => { stop(); io.disconnect(); input.removeEventListener("input", onInput); };
}

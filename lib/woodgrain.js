// Flowing wood-grain lines that bend around the pointer. Returns a stop function.
export function woodgrain(canvas) {
  const ctx = canvas.getContext("2d"), host = canvas.parentElement;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let w = 0, h = 0, id = 0, visible = true, mx = -999, my = -999, x0 = -999, y0 = -999;
  const resize = () => {
    const d = Math.min(devicePixelRatio, 2);
    w = host.clientWidth; h = host.clientHeight;
    canvas.width = w * d; canvas.height = h * d; ctx.setTransform(d, 0, 0, d, 0, 0);
    if (still) draw(0);
  };
  const y = (i, x, base, t) => {
    let v = base + Math.sin(x * 0.0042 + t + i * 0.21) * 34 + Math.sin(x * 0.0105 - t * 1.4 + i * 0.47) * 12;
    const near = Math.exp(-((x - x0) ** 2 + (base - y0) ** 2) / 26000); // the "knot" under the pointer
    return v + (base < y0 ? -1 : 1) * near * 46;
  };
  function draw(ms) {
    const t = ms * 0.00045;
    x0 += (mx - x0) * 0.08; y0 += (my - y0) * 0.08;
    ctx.clearRect(0, 0, w, h);
    const n = Math.ceil(h / 17) + 4;
    for (let i = 0; i < n; i++) {
      const base = i * 17 - 34;
      ctx.beginPath();
      for (let x = -10; x <= w + 10; x += 9) ctx.lineTo(x, y(i, x, base, t));
      ctx.strokeStyle = i % 5 === 0 ? "rgba(224,145,36,.55)" : `rgba(120,72,30,${0.1 + 0.08 * Math.sin(i * 1.7)})`;
      ctx.lineWidth = i % 5 === 0 ? 1.6 : 1;
      ctx.stroke();
      if (i % 5 === 0) { // a glint gliding along each gold line
        const gx = ((ms * 0.09 + i * 137) % (w + 200)) - 100, gy = y(i, gx, base, t);
        const g = ctx.createRadialGradient(gx, gy, 0, gx, gy, 16);
        g.addColorStop(0, "rgba(255,186,73,.95)"); g.addColorStop(1, "rgba(255,186,73,0)");
        ctx.fillStyle = g; ctx.fillRect(gx - 16, gy - 16, 32, 32);
      }
    }
  }
  const loop = (ms) => { if (visible) draw(ms); id = requestAnimationFrame(loop); };
  const move = (e) => { const r = host.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; };
  const leave = () => { mx = my = -999; };
  window.addEventListener("pointermove", move); document.documentElement.addEventListener("pointerleave", leave);
  const ro = new ResizeObserver(resize); ro.observe(host);
  const io = new IntersectionObserver((e) => (visible = e[0].isIntersecting)); io.observe(host);
  resize();
  if (!still) id = requestAnimationFrame(loop);
  return () => { cancelAnimationFrame(id); ro.disconnect(); io.disconnect(); window.removeEventListener("pointermove", move); document.documentElement.removeEventListener("pointerleave", leave); };
}

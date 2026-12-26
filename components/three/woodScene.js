// Villa frontage with Wood Box products, modelled on the client footage. THREE is passed in.
export function createScene(THREE, canvas, urls, onFocus) {
  const R = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  R.setPixelRatio(Math.min(devicePixelRatio, 2));
  R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
  R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.05;
  const modern = "outputColorSpace" in R, k = modern ? 3 : 1;
  if (!modern) R.outputEncoding = THREE.sRGBEncoding;
  const srgb = (t) => { if (modern) t.colorSpace = THREE.SRGBColorSpace; else t.encoding = THREE.sRGBEncoding; return t; };
  const tex = (n, rx = 1, ry = 1) => { const t = srgb(new THREE.TextureLoader().load(urls[n])); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); return t; };
  const grain = document.createElement("canvas"); grain.width = 64; grain.height = 512;
  const c = grain.getContext("2d"); c.fillStyle = "#80533a"; c.fillRect(0, 0, 64, 512);
  for (let i = 0; i < 220; i++) { c.fillStyle = i % 2 ? "rgba(45,24,12,.28)" : "rgba(190,140,100,.18)"; c.fillRect(Math.random() * 64, Math.random() * 512, 1, 40 + Math.random() * 200); }

  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(32, 1, 0.1, 90);
  const sun = new THREE.DirectionalLight(0xffedd2, 1.0 * k);
  sun.position.set(-5, 8, 7); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 4; sun.shadow.bias = -0.0005;
  Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9 });
  scene.add(sun, new THREE.HemisphereLight(0xcfe3ff, 0x9c8a72, 0.65 * k));

  const M = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.7, ...o });
  const wood = M(0xffffff, { map: srgb(new THREE.CanvasTexture(grain)), roughness: 0.55 });
  const steel = M(0x151414, { metalness: 0.5, roughness: 0.4 }), gap = M(0x22140d), cream = M(0xeee4d2, { map: tex("wall", 4, 2) });
  function add(p, geo, mat, x, y, z) { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; p.add(m); return m; }
  const B = (p, w, h, d, mat, x, y, z) => add(p, new THREE.BoxGeometry(w, h, d), mat, x, y, z);

  // A ridged panel: separate slats over a dark backing, facing +z
  function slats(p, w, h, x, y, z) {
    const g = new THREE.Group(); g.position.set(x, y, z); p.add(g);
    B(g, w, h, 0.02, gap, 0, 0, 0);
    const n = Math.max(2, Math.round(w / 0.085)), s = w / n;
    for (let i = 0; i < n; i++) B(g, s * 0.7, h, 0.035, wood, -w / 2 + s * (i + 0.5), 0, 0.025);
    return g;
  }
  // Black-framed unit with two hinged, ridged doors
  function unit(g, w, h, d, doors, base = 0.09) {
    slats(g, w, h, 0, base + h / 2, -d / 2);
    for (const s of [-1, 1]) {
      slats(g, d, h, (s * w) / 2, base + h / 2, 0).rotation.y = (s * Math.PI) / 2;
      for (const z of [-d / 2, d / 2]) B(g, 0.06, h, 0.06, steel, (s * w) / 2, base + h / 2, z);
      const hinge = new THREE.Group(); hinge.position.set((s * w) / 2, base, d / 2); g.add(hinge);
      const dw = w / 2 - 0.02, cx = (-s * w) / 4;
      slats(hinge, dw - 0.04, h - 0.08, cx, h / 2, 0);
      for (const e of [-1, 1]) B(hinge, 0.04, h - 0.03, 0.07, steel, cx + (e * dw) / 2, h / 2, 0.01);
      for (const y of [0.03, h - 0.03]) B(hinge, dw, 0.05, 0.07, steel, cx, y, 0.01);
      B(hinge, 0.035, 0.18, 0.06, steel, cx - s * (dw / 2 - 0.07), h / 2, 0.08);
      doors.push({ hinge, s });
    }
    B(g, w + 0.1, 0.07, d + 0.1, steel, 0, base + h + 0.035, 0);
    B(g, w + 0.04, base, d + 0.02, steel, 0, base / 2, 0);
  }

  // The house and street
  B(scene, 8, 4.6, 0.3, cream, -2.6, 2.3, -2);
  B(scene, 8.3, 0.18, 0.5, cream, -2.6, 4.65, -1.95);
  B(scene, 1.1, 2.5, 0.08, M(0x2e241d, { metalness: 0.3 }), -2.2, 1.25, -1.82);
  B(scene, 1.3, 1.3, 0.06, M(0x1f2b30, { roughness: 0.15, metalness: 0.6 }), -5, 2.3, -1.83);
  B(scene, 6, 1.1, 0.3, cream, 4.4, 0.55, -2);
  for (let x = 1.6; x < 7.2; x += 0.16) B(scene, 0.035, 1, 0.035, steel, x, 1.6, -2);
  const paving = tex("paving", 14, 3);
  add(scene, new THREE.PlaneGeometry(22, 5), M(0xffffff, { map: paving }), 0, 0, 0.3).rotation.x = -Math.PI / 2;
  B(scene, 22, 0.12, 0.2, M(0xc9c4ba), 0, -0.02, 2.9);
  add(scene, new THREE.PlaneGeometry(22, 4), M(0x6f7072), 0, -0.07, 5).rotation.x = -Math.PI / 2;
  const leaf = M(0xffffff, { map: tex("leaf"), side: THREE.DoubleSide }), blade = new THREE.CircleGeometry(0.1, 8);
  const foliage = (p, n, x, y, z, sx, sy, sz) => {
    for (let i = 0; i < n; i++) {
      const m = add(p, blade, leaf, x + (Math.random() - 0.5) * sx, y + Math.random() * sy, z + (Math.random() - 0.5) * sz);
      m.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3); m.scale.x = 0.55;
    }
  };
  foliage(scene, 500, 4.6, 0.9, -2.5, 4, 1.4, 0.6);
  add(scene, new THREE.CylinderGeometry(0.12, 0.18, 3.6, 10), M(0x7a624a, { roughness: 1 }), 0.3, 1.8, -1.5);
  const palm = M(0x4f7a2e, { side: THREE.DoubleSide });
  for (let f = 0; f < 11; f++) {
    const frond = new THREE.Group(); frond.position.set(0.3, 3.6, -1.5); frond.rotation.y = (f / 11) * Math.PI * 2; scene.add(frond);
    for (let i = 1; i < 14; i++) for (const s of [-1, 1]) {
      const m = B(frond, 0.05, 0.01, 0.45 - i * 0.02, palm, i * 0.12, 0.55 * Math.sin(i / 5) - i * i * 0.004, s * 0.2);
      m.rotation.y = -s * 0.6;
    }
  }

  // Products, each placed where it is used: [x, y, z, turn]
  const spots = [[-3.7, 1.0, -1.65, 0], [-0.9, 0, -1.45, 0], [1.75, 0, -1.35, 0], [3.7, 0, 0.3, -0.55], [-3.6, 0, -0.9, 0.35], [0.5, 0, 1.9, 0]];
  const items = spots.map(([x, y, z, turn], i) => {
    const g = new THREE.Group(), doors = [], plants = new THREE.Group();
    g.position.set(x, y, z); g.rotation.y = turn; scene.add(g);
    if (i === 0) { unit(g, 1.0, 1.15, 0.32, doors, 0.04); add(g, new THREE.PlaneGeometry(0.8, 1), M(0xffffff, { map: tex("meter") }), 0, 0.6, -0.11); }
    if (i === 1) unit(g, 1.15, 2.0, 0.55, doors);
    if (i === 2) {
      unit(g, 0.85, 0.75, 0.5, doors);
      slats(g, 0.85, 0.45, 0, 1.68, 0.22);
      for (const s of [-1, 1]) B(g, 0.07, 1.1, 0.5, steel, s * 0.43, 1.4, 0);
      B(g, 0.82, 0.6, 0.05, M(0xd9dde0, { metalness: 0.7, roughness: 0.3 }), 0, 1.2, -0.15);
      for (const s of [-0.17, 0.17]) B(g, 0.05, 0.14, 0.14, M(0xaab0b5, { metalness: 0.9 }), s, 1.25, -0.05);
      B(g, 0.95, 0.07, 0.6, steel, 0, 1.95, 0);
    }
    if (i === 3) {
      unit(g, 1.3, 0.95, 0.6, doors);
      for (const s of [-0.32, 0.32]) B(doors[s < 0 ? 0 : 1].hinge, 0.17, 0.2, 0.01, M(0xf2bd12), s < 0 ? 0.32 : -0.32, 0.65, 0.06);
    }
    if (i === 4) unit(g, 1.05, 0.62, 0.55, doors);
    if (i === 5) {
      for (const s of [-1, 1]) { slats(g, 2.3, 0.55, 0, 0.34, s * 0.25).rotation.y = s < 0 ? Math.PI : 0; slats(g, 0.5, 0.55, s * 1.15, 0.34, 0).rotation.y = (s * Math.PI) / 2; }
      for (const y of [0.05, 0.63]) for (const s of [-1, 1]) B(g, 2.36, 0.06, 0.06, steel, 0, y, s * 0.27);
      for (const a of [-1.15, 1.15]) for (const b of [-0.27, 0.27]) B(g, 0.06, 0.66, 0.06, steel, a, 0.33, b);
      foliage(plants, 260, 0, 0, 0, 2.1, 0.4, 0.4); plants.position.y = 0.6; g.add(plants);
    }
    g.traverse((o) => (o.userData.item = i));
    return { g, doors, plants, amount: 0, home: y };
  });

  const ray = new THREE.Raycaster(), p = new THREE.Vector2(), look = new THREE.Vector3(0, 1.4, 0), goal = new THREE.Vector3(), want = new THREE.Vector3();
  let focus = -1, yaw = 0.12, down = null, moved = 0;
  const api = {
    focus(i) { focus = i; yaw = i < 0 ? 0.12 : spots[i][3] + 0.35; onFocus(i); },
    dispose() { R.setAnimationLoop(null); scene.traverse((o) => { if (o.geometry) { o.geometry.dispose(); o.material.map?.dispose(); o.material.dispose(); } }); R.dispose(); },
  };
  canvas.style.touchAction = "pan-y";
  canvas.onpointerdown = (e) => { down = e.clientX; moved = 0; };
  canvas.onpointermove = (e) => { if (down === null) return; const d = e.clientX - down; down = e.clientX; moved += Math.abs(d); yaw = Math.max(-0.7, Math.min(0.9, yaw - d * 0.005)); };
  canvas.onpointercancel = canvas.onpointerleave = () => (down = null);
  canvas.onpointerup = (e) => {
    down = null; if (moved > 6) return;
    const r = canvas.getBoundingClientRect();
    p.set(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2);
    ray.setFromCamera(p, camera);
    const hit = ray.intersectObjects(items.map((m) => m.g), true)[0];
    const i = hit ? hit.object.userData.item : -1;
    api.focus(i === focus ? -1 : i);
  };

  const still = matchMedia("(prefers-reduced-motion: reduce)").matches, t0 = performance.now();
  R.setAnimationLoop(() => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    R.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
    let dist = Math.max(13, 15 / camera.aspect);
    if (focus < 0) goal.set(0, 1.7, 0);
    else { goal.set(spots[focus][0], spots[focus][1] + (focus === 5 ? 0.5 : 0.9), spots[focus][2]); dist = Math.max(5.2, 4.2 / camera.aspect); }
    look.lerp(goal, 0.07);
    want.set(look.x + Math.sin(yaw) * dist, look.y + dist * 0.16, look.z + Math.cos(yaw) * dist);
    camera.position.lerp(want, 0.08); camera.lookAt(look);
    const age = (performance.now() - t0) / 1000;
    items.forEach((m, i) => {
      const q = still ? 1 : Math.min(1, Math.max(0, (age - 0.4 - i * 0.35) / 0.6));
      m.g.visible = q > 0; m.g.position.y = m.home + (1 - q) ** 3 * 1.5; // placed one by one
      m.amount += ((focus === i ? 1 : 0) - m.amount) * 0.06;
      m.doors.forEach(({ hinge, s }) => (hinge.rotation.y = s * m.amount * 1.8));
      m.plants.scale.setScalar(1 + m.amount * 0.35);
    });
    R.render(scene, camera);
  });
  return api;
}

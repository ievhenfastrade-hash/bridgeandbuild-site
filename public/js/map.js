// Relief map of Ukraine: focus regions stand higher.
import * as THREE from '../vendor/three.module.min.js';
const UP = new THREE.Vector3(0, 1, 0);
/* ---- relief map of Ukraine: focus regions stand higher ---- */
export async function createMap(canvas, colors, { still = false } = {}) {
  const data = await (await fetch('data/map-ukraine.json')).json(), renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(26, 1, 10, 6000), root = new THREE.Group(), api = {}, focus = ['lviv', 'ternopil', 'ivano-frankivsk', 'chernivtsi'], parts = [];
  scene.add(new THREE.HemisphereLight('#fff', '#999', 1.7)); const s = new THREE.DirectionalLight('#fff', 2.2); s.position.set(-500, 900, 500); scene.add(s);
  for (const [id, polys] of Object.entries(data)) {
    const kind = focus.includes(id) ? 'hi' : id.startsWith('kyiv') ? 'mid' : 'lo', h = { hi: 78, mid: 40, lo: 14 }[kind];
    const shapes = polys.map(a => { const sh = new THREE.Shape(); for (let i = 0; i < a.length; i += 2) sh[i ? 'lineTo' : 'moveTo'](a[i] - 500, 335 - a[i + 1]); return sh; });
    const g = new THREE.ExtrudeGeometry(shapes, { depth: 1, bevelEnabled: false }), m = new THREE.Mesh(g, [new THREE.MeshLambertMaterial({ color: colors[kind] }), new THREE.MeshLambertMaterial({ color: colors[kind + 'Side'] })]);
    const e = new THREE.LineSegments(new THREE.EdgesGeometry(g, 60), new THREE.LineBasicMaterial({ color: colors.edge })); m.add(e); m.rotation.x = -Math.PI / 2; m.userData.h = h; m.scale.z = still ? h : 1; root.add(m); parts.push(m);
  }
  scene.add(root); let W = 0, H = 0, t = 0, on = false, raf = 0, last = 0, ang = 0;
  function draw() {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w) return; if (w !== W || h !== H) { W = w; H = h; renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); renderer.setSize(w, h, false); camera.aspect = w / h; }
    const d = Math.max(1, 1.56 / camera.aspect) * 1480; camera.position.set(-d * .12, d * .8, d * .62); camera.lookAt(0, 0, 8); camera.updateProjectionMatrix(); root.rotation.y = ang; renderer.render(scene, camera); api.onDraw?.();
  }
  function loop(now) { raf = requestAnimationFrame(loop); if (!on || document.hidden) { last = 0; return; } const dt = last ? Math.min(.05, (now - last) / 1000) : 0; last = now; t += dt; for (const m of parts) m.scale.z += (m.userData.h - m.scale.z) * (1 - Math.exp(-dt * 2.6)); ang = Math.sin(t * .3) * .13; draw(); }
  const mid = id => { const a = data[id][0]; let x = 0, y = 0; for (let i = 0; i < a.length; i += 2) { x += a[i]; y += a[i + 1]; } return [x / (a.length / 2), y / (a.length / 2)]; };
  const spots = { ...Object.fromEntries(focus.map(f => [f, mid(f)])), kyiv: [465, 181] };
  function place(id) { const [x, y] = spots[id], v = new THREE.Vector3(x - 500, id === 'kyiv' ? 40 : 78, y - 335).applyAxisAngle(UP, ang).project(camera); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; }
  Object.assign(api, { place, visible(v) { on = v; }, jump() { parts.forEach(m => m.scale.z = m.userData.h); draw(); }, redraw: draw, dispose() { cancelAnimationFrame(raf); scene.traverse(o => { o.geometry?.dispose(); [].concat(o.material || []).forEach(m => m.dispose()); }); renderer.dispose(); } });
  draw(); if (!still) raf = requestAnimationFrame(loop);
  return api;
}

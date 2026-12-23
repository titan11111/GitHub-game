// 舞台を story.js の map から組み立てる。壁・床・天井・蛍光灯・仮の家具・入口のとびら
// 作り込むときは build() の最後に、小物のモデルや看板を足していく
import * as THREE from 'three';
const R = (a, b) => a + Math.random() * (b - a);
function tex(base, line, rx, rz) { // 汚れとつぎ目のある面。単色のままだと作り物に見える
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 5000; i++) { g.globalAlpha = Math.random() * .14; g.fillStyle = i % 2 ? '#fff' : '#000'; g.fillRect(R(0, 256), R(0, 256), R(1, 3), R(1, 3)) } g.globalAlpha = 1;
  if (line) { g.strokeStyle = '#0005'; g.lineWidth = 2; g.strokeRect(0, 0, 256, 256) }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, rz); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t }

export function build(scene, M) {
  const W = { rooms: M.rooms, walls: [], block: [], lamps: [], anim: [], doorOpen: 0 }, H = M.height;
  const mat = (o) => new THREE.MeshStandardMaterial({ roughness: .85, ...o });
  const plane = (w, d, m, x, y, z, rx, ry = 0) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, d), m); o.position.set(x, y, z); o.rotation.set(rx, ry, 0, 'YXZ'); o.receiveShadow = true; scene.add(o); return o };
  for (const [x0, x1, z0, z1] of M.rooms) {
    const w = x1 - x0, d = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    plane(w, d, mat({ map: tex(M.floor, 1, w / 1.2, d / 1.2), roughness: .5 }), cx, 0, cz, -Math.PI / 2);
    plane(w, d, mat({ map: tex(M.ceil, 1, w / 1.2, d / 1.2) }), cx, H, cz, Math.PI / 2);
    // 壁：となりの部屋と接している区間だけ抜く
    for (const [ax, at, a, b, s] of [['x', x0, z0, z1, 1], ['x', x1, z0, z1, -1], ['z', z0, x0, x1, 1], ['z', z1, x0, x1, -1]]) {
      let seg = [[a, b]];
      for (const q of M.rooms) { const [lo, hi, na, nb] = ax === 'x' ? [q[0], q[1], q[2], q[3]] : [q[2], q[3], q[0], q[1]]; const out = at - s * .05; if (out < lo || out > hi) continue; seg = seg.flatMap(([p, r]) => [[p, Math.min(r, na)], [Math.max(p, nb), r]].filter(e => e[1] - e[0] > .01)) }
      for (const [p, r] of seg) wall(ax, at, p, r, s) }
    const n = Math.max(1, Math.round(d / 3.4)); for (let i = 0; i < n; i++) lamp(cx, z0 + d * (i + .5) / n) }
  function wall(ax, at, p, r, s, h = H, y = 0) { const L = r - p, m = (p + r) / 2, q = mat({ map: tex(M.wall, 0, L / 2.5, 1) }); W.walls.push([ax, at, p, r]);
    ax === 'x' ? plane(L, h, q, at, y + h / 2, m, 0, s * Math.PI / 2) : plane(L, h, q, m, y + h / 2, at, 0, s > 0 ? 0 : Math.PI);
    const b = new THREE.Mesh(new THREE.BoxGeometry(ax === 'x' ? .03 : L, .1, ax === 'x' ? L : .03), mat({ color: '#2a2420' })); b.position.set(ax === 'x' ? at + s * .015 : m, .05, ax === 'x' ? m : at + s * .015); scene.add(b) }
  function lamp(x, z) { const m = new THREE.Mesh(new THREE.BoxGeometry(.3, .05, 1.2), new THREE.MeshBasicMaterial({ color: '#fff' })); m.position.set(x, H - .04, z); scene.add(m); W.lamps.push({ x, z, y: H, m: m.material, flick: Math.random() < .2, on: 1 }) }
  // 仮の家具
  for (const [x, z, w, d, h, c] of M.boxes || []) { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat({ color: c })); o.position.set(x, h / 2, z); o.castShadow = o.receiveShadow = true; scene.add(o); W.block.push([x - w / 2, x + w / 2, z - d / 2, z + d / 2]) }
  // 最後の部屋の入口。両側の壁と、2枚のとびら。openDoor() で開く
  if (M.door) { const [x, z, w] = M.door, side = M.rooms.find(q => q[2] === z && q[0] <= x && q[1] >= x) || [x - 2, x + 2];
    for (const s of [1, -1]) { wall('z', z, side[0], x - w / 2, s); wall('z', z, x + w / 2, side[1], s); const t = plane(w, H - 2.2, mat({ color: M.wall }), x, (H + 2.2) / 2, z, 0, s > 0 ? 0 : Math.PI); t.receiveShadow = false }
    const shut = [x - w / 2, x + w / 2, z - .1, z + .1]; W.block.push(shut);
    const leaf = s => { const g = new THREE.Group(), o = new THREE.Mesh(new THREE.BoxGeometry(w / 2, 2.2, .06), mat({ color: '#3a2618', roughness: .5 })); g.position.set(x + s * w / 2, 1.1, z); o.position.x = -s * w / 4; o.castShadow = true; g.add(o); scene.add(g); return g }, l = leaf(-1), r = leaf(1);
    W.openDoor = () => { W.block.splice(W.block.indexOf(shut), 1); W.doorOpen = .001 };
    W.anim.push((t, dt) => { if (W.doorOpen && W.doorOpen < 1) { W.doorOpen = Math.min(1, W.doorOpen + dt * 1.6); l.rotation.y = W.doorOpen * 1.7; r.rotation.y = -W.doorOpen * 1.7 } }) }
  // 当たり判定。m は体の太さ
  const nearWall = (x, z, m) => W.walls.some(([ax, at, p, r]) => { const u = ax === 'x' ? x : z, v = ax === 'x' ? z : x; return Math.abs(u - at) < m && v > p - m && v < r + m });
  const inside = (x, z) => M.rooms.some(q => x >= q[0] && x <= q[1] && z >= q[2] && z <= q[3]);
  W.free = (x, z, m = .28) => inside(x, z) && !nearWall(x, z, m) && !W.block.some(q => x > q[0] - m && x < q[1] + m && z > q[2] - m && z < q[3] + m);
  W.air = (x, z) => inside(x, z) && !nearWall(x, z, .16) && !(W.doorOpen === 0 && M.door && Math.abs(z - M.door[1]) < .2);
  W.roomOf = (x, z) => M.rooms.findIndex(q => x >= q[0] && x <= q[1] && z >= q[2] && z <= q[3]);
  return W }

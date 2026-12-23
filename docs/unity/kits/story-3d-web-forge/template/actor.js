// 登場人物。glbがあれば本物の人（human.js）、なければ人形で動く。どちらも同じ命令で使える
import * as THREE from 'three';
import { loadHuman } from './human.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);

class Doll { // 仮の人形。歩き・うなずき・話すだけ
  constructor(c) { this.o = new THREE.Group(); this.home = 'idle'; this.cur = 'idle'; this.mood = ''; this.sp = 0; this.t = Math.random() * 9; this.left = 0; const k = c.h / 1.7, m = new THREE.MeshStandardMaterial({ color: c.color, roughness: .9 }), s = new THREE.MeshStandardMaterial({ color: '#c99b7c', roughness: .7 }), d = new THREE.MeshStandardMaterial({ color: '#191513', roughness: .8 });
    const put = (g, q, x, y, z = 0, p = this.o) => { const e = new THREE.Mesh(g, q); e.position.set(x, y, z); e.castShadow = true; p.add(e); return e }; const limb = (x, y, r, l, q) => { const g = new THREE.Group(); g.position.set(x, y, 0); put(new THREE.CapsuleGeometry(r, l, 4, 10), q, 0, -l / 2 - r * .4, 0, g); this.o.add(g); return g };
    this.body = put(new THREE.CapsuleGeometry(.17, .42, 6, 14), m, 0, 1.13); this.body.scale.z = .68; this.hd = new THREE.Group(); this.hd.position.y = 1.5; this.o.add(this.hd); put(new THREE.SphereGeometry(.115, 20, 16), s, 0, .1, 0, this.hd).scale.set(.88, 1.12, .95); put(new THREE.SphereGeometry(.122, 20, 12, 0, 7, 0, 1.45), d, 0, .125, -.012, this.hd); for (const x of [-.04, .04]) put(new THREE.SphereGeometry(.013, 8, 8), d, x, .105, .103, this.hd);
    this.L = [limb(-.09, .78, .07, .68, d), limb(.09, .78, .07, .68, d)]; this.A = [limb(-.225, 1.38, .048, .5, m), limb(.225, 1.38, .048, .5, m)]; this.o.scale.setScalar(k); this.feet = this.L }
  play(n, once) { if (once) { this.cur = n; this.left = .9 } else if (!this.left) this.cur = n } walkSpeed(v) { this.sp = v } say(s) { this.lip = s }
  tick(dt) { this.t += dt; if (this.left > 0 && (this.left -= dt) <= 0) { this.left = 0; this.cur = this.home } this.ph = (this.ph || 0) + this.sp * dt * 4.4; const a = Math.min(.55, this.sp * .4), s = Math.sin(this.ph); this.L[0].rotation.x = s * a; this.L[1].rotation.x = -s * a; this.A[0].rotation.x = -s * a * .8; this.A[1].rotation.x = s * a * .8; const g = this.left > 0 ? Math.sin(Math.PI * this.left / .9) : 0; if (g) this.A[1].rotation.x = -1.7 * g; this.lip = Math.max(0, (this.lip || 0) - dt); this.hd.rotation.x = (this.mood === 'tired' ? .25 : 0) + (this.cur === 'bow' ? g * .8 : 0) + (this.lip ? Math.sin(this.t * 14) * .05 : 0); this.hd.rotation.y = Math.sin(this.t * .6) * .12; this.body.scale.x = 1 + Math.sin(this.t * 1.6) * .012 } }

// 足元の丸い影。高さが正しくても、影がないと浮いて見える
const blobT = () => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), q = g.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, '#000f'); q.addColorStop(.35, '#000b'); q.addColorStop(1, '#0000'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c) }; let T, G;
export class Actor {
  constructor(id, c, h, scene) { this.id = id; this.c = c; this.h = h; this.o = h.o; scene.add(this.o); T ??= blobT(); G ??= new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2); this.feet = h.feet || ['LeftFoot', 'RightFoot'].map(n => h.o.getObjectByName(n)).filter(Boolean);
    this.sh = [[.24, .4, .6], [.24, .4, .6], [.85, .85, .4]].map(([w, d, o]) => { const m = new THREE.Mesh(G, new THREE.MeshBasicMaterial({ map: T, transparent: true, opacity: o, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); m.scale.set(w, 1, d); m.renderOrder = 1; m.visible = false; scene.add(m); return m });
    this.o.position.set(c.at[0], 0, c.at[1]); this.yaw = c.yaw; this.show(!c.hidden); this.speed = 0; this.q = V(0, 0, 0) }
  get p() { return this.o.position } get yaw() { return this.o.rotation.y } set yaw(v) { this.o.rotation.y = v }
  get busy() { return this.h.left > 0 }
  show(v) { this.o.visible = v; if (!v) this.sh.forEach(m => m.visible = false) }        // 隠すときは影も必ず一緒に消す
  play(n, once) { this.h.play(n, once) }
  move(v, dt) { this.speed += (v - this.speed) * Math.min(1, dt * 10); if (this.busy && v < .3) return; this.h.walkSpeed(this.speed > .22 ? this.speed : 0) }
  tick(dt) { if (!this.o.visible) return; this.h.mood = this.mood || ''; this.h.tick(dt); this.o.updateMatrixWorld(true); const s = Math.sin(this.yaw), c = Math.cos(this.yaw); this.sh.forEach((m, i) => { m.visible = true; m.rotation.y = this.yaw; const f = this.feet[i]; if (i < 2 && f) { f.getWorldPosition(this.q); if (this.h.L) { m.position.set(this.p.x + (i ? c : -c) * .09, .006, this.p.z + (i ? -s : s) * .09) } else m.position.set(this.q.x + s * .05, .006, this.q.z + c * .05) } else m.position.set(this.p.x, .004, this.p.z) }) } }
export async function makeActor(id, c, scene) { const h = c.model ? await loadHuman('models/' + c.model, { baseMood: c.base || '' }) : new Doll(c); return new Actor(id, c, h, scene) }

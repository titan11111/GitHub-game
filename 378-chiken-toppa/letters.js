/* millirec 0.3.0 char-cnn（手書きの英小文字を読む小さな部品）。端末の中だけで動き、書いた字はどこにも送らない。
MIT License

Copyright (c) 2026 Robert Wilcox

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

学習データ：EMNIST、UJI Pen Characters v2 (CC BY 4.0) */
// ../../server/public/wordgpu/cnnjs.mjs
var BITS_OF = { MRCNN1: 8, MRCNN3: 3, MRCNN4: 4, MRCNN5: 5, MRCNN6: 6 };
function reader(buf) {
  const dv = new DataView(buf.buffer ? buf.buffer : buf, buf.byteOffset || 0, buf.byteLength);
  const u8 = new Uint8Array(dv.buffer, dv.byteOffset, dv.byteLength);
  let o = 0;
  return {
    u32: () => {
      const v = dv.getUint32(o, true);
      o += 4;
      return v;
    },
    f32s: (n) => {
      const a = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        a[i] = dv.getFloat32(o, true);
        o += 4;
      }
      return a;
    },
    i8s: (n) => {
      const a = new Int8Array(n);
      for (let i = 0; i < n; i++) a[i] = u8[o + i] << 24 >> 24;
      o += n;
      return a;
    },
    // n-bit two's-complement fields packed LSB-first, padded to a whole byte
    ibits: (n, bits) => {
      if (bits === 8) {
        const a2 = new Int8Array(n);
        for (let i = 0; i < n; i++) a2[i] = u8[o + i] << 24 >> 24;
        o += n;
        return a2;
      }
      const a = new Int8Array(n), mask = (1 << bits) - 1, sign = 1 << bits - 1;
      for (let i = 0; i < n; i++) {
        const bp = i * bits, byte = o + (bp >> 3), sh = bp & 7;
        let v = (u8[byte] | u8[byte + 1] << 8) >> sh & mask;
        a[i] = v & sign ? v - (1 << bits) : v;
      }
      o += n * bits + 7 >> 3;
      return a;
    },
    str: (n) => {
      const s = String.fromCharCode(...u8.subarray(o, o + n));
      o += n;
      return s;
    },
    done: () => o >= dv.byteLength
  };
}
function readLinear(r, bits = 8) {
  const out = r.u32(), inn = r.u32();
  const scale = r.f32s(out), bias = r.f32s(out), q = r.ibits(out * inn, bits);
  const w = new Float32Array(out * inn);
  for (let o = 0; o < out; o++) for (let i = 0; i < inn; i++) w[o * inn + i] = q[o * inn + i] * scale[o];
  return { out, in: inn, w, bias };
}
function parseModel(buf) {
  const r = reader(buf);
  const magic = r.str(6);
  const bits = BITS_OF[magic];
  if (!bits) throw new Error("not an MRCNN1/3/4/5/6 model");
  const version = r.u32();
  if (version !== 1) throw new Error("unknown model version " + version);
  const size = r.u32(), dim = r.u32(), nConv = r.u32();
  const convs = [];
  for (let L = 0; L < nConv; L++) {
    const cout = r.u32(), cin = r.u32(), k = r.u32(), pool = r.u32();
    const scale = r.f32s(cout), bias = r.f32s(cout), q = r.ibits(cout * cin * k * k, bits);
    const w = new Float32Array(q.length);
    const per = cin * k * k;
    for (let o = 0; o < cout; o++) for (let i = 0; i < per; i++) w[o * per + i] = q[o * per + i] * scale[o];
    convs.push({ cout, cin, k, pool, w, bias });
  }
  const lin = readLinear(r, bits);
  return { size, dim, convs, lin, bits };
}
function expandToInt8(buf) {
  const u8 = new Uint8Array(buf.buffer ? buf.buffer : buf, buf.byteOffset || 0, buf.byteLength);
  const magic = String.fromCharCode(...u8.subarray(0, 6));
  const bits = BITS_OF[magic];
  if (!bits) throw new Error("not an MRCNN model");
  if (bits === 8) return u8;
  const r = reader(buf);
  r.str(6);
  const version = r.u32(), size = r.u32(), dim = r.u32(), nConv = r.u32();
  const parts = [];
  const u32 = (v) => {
    const b = new Uint8Array(4);
    new DataView(b.buffer).setUint32(0, v, true);
    return b;
  };
  const f32s = (a) => new Uint8Array(a.buffer, a.byteOffset, a.byteLength);
  parts.push(new TextEncoder().encode("MRCNN1"), u32(version), u32(size), u32(dim), u32(nConv));
  for (let L = 0; L < nConv; L++) {
    const cout = r.u32(), cin = r.u32(), k = r.u32(), pool = r.u32();
    const scale2 = r.f32s(cout), bias2 = r.f32s(cout), q2 = r.ibits(cout * cin * k * k, bits);
    parts.push(u32(cout), u32(cin), u32(k), u32(pool), f32s(scale2), f32s(bias2), new Uint8Array(q2.buffer, q2.byteOffset, q2.length));
  }
  const out = r.u32(), inn = r.u32();
  const scale = r.f32s(out), bias = r.f32s(out), q = r.ibits(out * inn, bits);
  parts.push(u32(out), u32(inn), f32s(scale), f32s(bias), new Uint8Array(q.buffer, q.byteOffset, q.length));
  const total = parts.reduce((a, p) => a + p.length, 0);
  const res = new Uint8Array(total);
  let o = 0;
  for (const p of parts) {
    res.set(p, o);
    o += p.length;
  }
  return res;
}
function parseHead(buf) {
  return readLinear(reader(buf));
}
function conv3(c, inp, res, out) {
  const { cout, cin, w, bias } = c;
  const plane = res * res, rm1 = res - 1;
  for (let co = 0; co < cout; co++) {
    const ob = co * plane, b = bias[co], wb = co * cin * 9;
    out.fill(b, ob, ob + plane);
    for (let ci = 0; ci < cin; ci++) {
      const ib = ci * plane, wc = wb + ci * 9;
      const w0 = w[wc], w1 = w[wc + 1], w2 = w[wc + 2];
      const w3 = w[wc + 3], w4 = w[wc + 4], w5 = w[wc + 5];
      const w6 = w[wc + 6], w7 = w[wc + 7], w8 = w[wc + 8];
      for (let y = 1; y < rm1; y++) {
        const r0 = ib + (y - 1) * res, r1 = ib + y * res, r2 = ib + (y + 1) * res, orow = ob + y * res;
        out[orow] += w1 * inp[r0] + w2 * inp[r0 + 1] + w4 * inp[r1] + w5 * inp[r1 + 1] + w7 * inp[r2] + w8 * inp[r2 + 1];
        for (let x = 1; x < rm1; x++) {
          out[orow + x] += w0 * inp[r0 + x - 1] + w1 * inp[r0 + x] + w2 * inp[r0 + x + 1] + w3 * inp[r1 + x - 1] + w4 * inp[r1 + x] + w5 * inp[r1 + x + 1] + w6 * inp[r2 + x - 1] + w7 * inp[r2 + x] + w8 * inp[r2 + x + 1];
        }
        out[orow + rm1] += w0 * inp[r0 + rm1 - 1] + w1 * inp[r0 + rm1] + w3 * inp[r1 + rm1 - 1] + w4 * inp[r1 + rm1] + w6 * inp[r2 + rm1 - 1] + w7 * inp[r2 + rm1];
      }
      {
        const r1 = ib, r2 = ib + res, orow = ob;
        out[orow] += w4 * inp[r1] + w5 * inp[r1 + 1] + w7 * inp[r2] + w8 * inp[r2 + 1];
        for (let x = 1; x < rm1; x++) {
          out[orow + x] += w3 * inp[r1 + x - 1] + w4 * inp[r1 + x] + w5 * inp[r1 + x + 1] + w6 * inp[r2 + x - 1] + w7 * inp[r2 + x] + w8 * inp[r2 + x + 1];
        }
        out[orow + rm1] += w3 * inp[r1 + rm1 - 1] + w4 * inp[r1 + rm1] + w6 * inp[r2 + rm1 - 1] + w7 * inp[r2 + rm1];
      }
      {
        const r0 = ib + (rm1 - 1) * res, r1 = ib + rm1 * res, orow = ob + rm1 * res;
        out[orow] += w1 * inp[r0] + w2 * inp[r0 + 1] + w4 * inp[r1] + w5 * inp[r1 + 1];
        for (let x = 1; x < rm1; x++) {
          out[orow + x] += w0 * inp[r0 + x - 1] + w1 * inp[r0 + x] + w2 * inp[r0 + x + 1] + w3 * inp[r1 + x - 1] + w4 * inp[r1 + x] + w5 * inp[r1 + x + 1];
        }
        out[orow + rm1] += w0 * inp[r0 + rm1 - 1] + w1 * inp[r0 + rm1] + w3 * inp[r1 + rm1 - 1] + w4 * inp[r1 + rm1];
      }
    }
    const end = ob + plane;
    for (let i = ob; i < end; i++) if (out[i] < 0) out[i] = 0;
  }
}
function pool2(inp, res, ch, out) {
  const r2 = res >> 1;
  for (let c = 0; c < ch; c++) {
    const ib = c * res * res, ob = c * r2 * r2;
    for (let y = 0; y < r2; y++) {
      const r0 = ib + (y << 1) * res, r1 = r0 + res, orow = ob + y * r2;
      for (let x = 0; x < r2; x++) {
        const i0 = r0 + (x << 1), i1 = r1 + (x << 1);
        let m = inp[i0], b = inp[i0 + 1], d = inp[i1], e = inp[i1 + 1];
        if (b > m) m = b;
        if (d > m) m = d;
        if (e > m) m = e;
        out[orow + x] = m;
      }
    }
  }
}
function embed(model, img) {
  const S = model.size;
  if (!model._bufA) {
    let maxLen = S * S, r = S;
    for (const c of model.convs) {
      if (c.cout * r * r > maxLen) maxLen = c.cout * r * r;
      if (c.pool) r >>= 1;
    }
    model._bufA = new Float32Array(maxLen);
    model._bufB = new Float32Array(maxLen);
    model._gap = new Float32Array(model.lin.in);
  }
  let cur = model._bufA, nxt = model._bufB, res = S, ch = 1;
  cur.set(img);
  for (const c of model.convs) {
    conv3(c, cur, res, nxt);
    let t = cur;
    cur = nxt;
    nxt = t;
    ch = c.cout;
    if (c.pool) {
      pool2(cur, res, ch, nxt);
      t = cur;
      cur = nxt;
      nxt = t;
      res >>= 1;
    }
  }
  const plane = res * res, invPlane = 1 / plane;
  const gap = model._gap;
  for (let c = 0; c < ch; c++) {
    let s = 0, off = c * plane;
    for (let j = 0; j < plane; j++) s += cur[off + j];
    gap[c] = s * invPlane;
  }
  const { lin } = model, lw = lin.w, lb = lin.bias, linIn = lin.in;
  const e = new Float32Array(lin.out);
  for (let o = 0; o < lin.out; o++) {
    let s = lb[o], off = o * linIn;
    for (let j = 0; j < linIn; j++) s += lw[off + j] * gap[j];
    e[o] = s;
  }
  return e;
}
function unit(e) {
  let n = 0;
  for (let i = 0; i < e.length; i++) n += e[i] * e[i];
  n = 1 / (Math.sqrt(n) + 1e-9);
  const out = new Float32Array(e.length);
  for (let i = 0; i < e.length; i++) out[i] = e[i] * n;
  return out;
}
function logits(head, e) {
  const out = new Float32Array(head.out);
  for (let o = 0; o < head.out; o++) {
    let s = head.bias[o];
    for (let j = 0; j < head.in; j++) {
      const v = e[j];
      if (v > 0) s += head.w[o * head.in + j] * v;
    }
    out[o] = s;
  }
  return out;
}
function softmax(z) {
  let m = -Infinity;
  for (const v of z) if (v > m) m = v;
  const out = new Float32Array(z.length);
  let s = 0;
  for (let i = 0; i < z.length; i++) {
    out[i] = Math.exp(z[i] - m);
    s += out[i];
  }
  for (let i = 0; i < z.length; i++) out[i] /= s;
  return out;
}
var _planeBuf = null;
function strokePlane(strokes, box = 120, lw = 7, pad = 10) {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const s of strokes) for (const p of s) {
    if (p.x < minX) minX = p.x;
    if (p.x > maxX) maxX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.y > maxY) maxY = p.y;
  }
  const W = box + 2 * pad;
  const ink = _planeBuf && _planeBuf.length === W * W ? _planeBuf : _planeBuf = new Float32Array(W * W);
  ink.fill(0);
  if (!(minX <= maxX)) return { ink, W, iMinX: 0, iMaxX: -1, iMinY: 0, iMaxY: -1 };
  const sc = box / Math.max(maxX - minX, maxY - minY, 1);
  const r = lw * 0.5, rOut = r + 0.5, rIn = r - 0.5, rOut2 = rOut * rOut, rIn2 = rIn * rIn;
  let iMinX = W, iMaxX = -1, iMinY = W, iMaxY = -1;
  const drawSeg = (ax, ay, bx, by) => {
    const x0 = Math.max(0, Math.floor(Math.min(ax, bx) - rOut)), x1 = Math.min(W - 1, Math.ceil(Math.max(ax, bx) + rOut));
    const y0 = Math.max(0, Math.floor(Math.min(ay, by) - rOut)), y1 = Math.min(W - 1, Math.ceil(Math.max(ay, by) + rOut));
    const vx = bx - ax, vy = by - ay, l2 = vx * vx + vy * vy, invL2 = l2 > 1e-6 ? 1 / l2 : 0;
    for (let y = y0; y <= y1; y++) {
      const py = y + 0.5 - ay, row = y * W;
      for (let x = x0; x <= x1; x++) {
        const cur = ink[row + x];
        if (cur >= 1) continue;
        const px = x + 0.5 - ax;
        let t = (px * vx + py * vy) * invL2;
        if (t < 0) t = 0;
        else if (t > 1) t = 1;
        const dx = px - t * vx, dy = py - t * vy, d2 = dx * dx + dy * dy;
        if (d2 >= rOut2) continue;
        const v = d2 <= rIn2 ? 1 : rOut - Math.sqrt(d2);
        if (v > cur) {
          ink[row + x] = v;
          if (v > 0.15) {
            if (x < iMinX) iMinX = x;
            if (x > iMaxX) iMaxX = x;
            if (y < iMinY) iMinY = y;
            if (y > iMaxY) iMaxY = y;
          }
        }
      }
    }
  };
  for (const s of strokes) {
    if (!s.length) continue;
    let ax = (s[0].x - minX) * sc + pad, ay = (s[0].y - minY) * sc + pad;
    if (s.length === 1) {
      drawSeg(ax, ay, ax, ay);
      continue;
    }
    for (let i = 1; i < s.length; i++) {
      const bx = (s[i].x - minX) * sc + pad, by = (s[i].y - minY) * sc + pad;
      drawSeg(ax, ay, bx, by);
      ax = bx;
      ay = by;
    }
  }
  return { ink, W, iMinX, iMaxX, iMinY, iMaxY };
}
function normalizePlane({ ink, W, iMinX, iMaxX, iMinY, iMaxY }, size = 32, inkBox = Math.round(size * 0.75)) {
  const out = new Float32Array(size * size);
  if (iMaxX < 0) return out;
  const cw = iMaxX - iMinX + 1, ch = iMaxY - iMinY + 1;
  const s = inkBox / Math.max(ch, cw);
  const nh = Math.max(1, Math.round(ch * s)), nw = Math.max(1, Math.round(cw * s));
  const fx = cw / nw, fy = ch / nh;
  const oy = size - nh >> 1, ox = size - nw >> 1;
  for (let y = 0; y < nh; y++) {
    const y0 = y * fy, y1 = (y + 1) * fy, iy0 = Math.floor(y0), iy1 = Math.min(ch, Math.ceil(y1));
    const outRow = (y + oy) * size + ox;
    for (let x = 0; x < nw; x++) {
      const x0 = x * fx, x1 = (x + 1) * fx, ix0 = Math.floor(x0), ix1 = Math.min(cw, Math.ceil(x1));
      let ss = 0, wsum = 0;
      for (let yy = iy0; yy < iy1; yy++) {
        const wy = Math.min(y1, yy + 1) - Math.max(y0, yy);
        if (wy <= 0) continue;
        const srcRow = (yy + iMinY) * W + iMinX;
        for (let xx = ix0; xx < ix1; xx++) {
          const wx = Math.min(x1, xx + 1) - Math.max(x0, xx);
          if (wx <= 0) continue;
          const wxy = wx * wy;
          ss += ink[srcRow + xx] * wxy;
          wsum += wxy;
        }
      }
      out[outRow + x] = wsum > 0 ? ss / wsum : 0;
    }
  }
  return out;
}

// ../../library/src/assetbase.js
function assetBaseOf(base) {
  let s = base ? String(base) : "";
  if (!s) return typeof location !== "undefined" ? new URL("./", location.href).href : "";
  if (!s.endsWith("/")) s += "/";
  return typeof location !== "undefined" ? new URL(s, location.href).href : s;
}
var asStrokes = (s) => Array.isArray(s) && s.length && !Array.isArray(s[0]) ? [s] : s;
var notServed = (url2, what, base, recognizer) => new Error(`millirec: ${url2} is not ${what} \u2014 the package files are not served at ${base}; copy node_modules/millirec/dist/${recognizer}/ and pass assetBase (see README "Serving the files")`);
async function fetchAsset(url2, { as = "json", what, base, recognizer }) {
  const fail = (detail) => {
    const e = notServed(url2, what, base, recognizer);
    if (detail) e.message += ` (${detail})`;
    return e;
  };
  let r;
  try {
    r = await fetch(url2);
  } catch (e) {
    throw fail(e && e.message);
  }
  const type = r.headers && r.headers.get("content-type") || "";
  if (!r.ok) throw fail(`HTTP ${r.status}`);
  if (as === "json") {
    try {
      return await r.json();
    } catch (e) {
      throw fail(/html/i.test(type) ? "an HTML page" : e && e.message);
    }
  }
  const buf = await r.arrayBuffer();
  const head = String.fromCharCode(...new Uint8Array(buf, 0, Math.min(buf.byteLength, 16))).trimStart().toLowerCase();
  if (head.startsWith("<!doctype") || head.startsWith("<html")) throw fail("an HTML page");
  return buf;
}

// ../../library/src/char-cnn-core.js
var finitePoints = (strokes) => strokes.every((st) => Array.isArray(st) && st.every((p) => p && Number.isFinite(p.x) && Number.isFinite(p.y)));
function scriptBase() {
  const src = typeof document !== "undefined" && document.currentScript && document.currentScript.src || "";
  return src ? src.slice(0, src.lastIndexOf("/") + 1) : "";
}
var ASSET_BASE = scriptBase();
var BIN = {"lowercase-tiny.bin": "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", "lowercase-tiny.head.bin": "GgAAABAAAACf4hM9hXH0PPwoCD1+9A49qqIkPRGhFD3Hzi89gq78PGxVJj2Gmxs94bcUPZ9vIj34hD09yXsfPY5ALT2H2QU9qacJPS31/zxZEhk9XPEcPU2zIj3+ExM99yk3PRzrJz2Dhi89nVkXPWhKWL95iy+/QVVhP2HlHz+M+la+1EEav0PYMD/iS0u+BFQzPc/zkT7GoPo+cmguv3Osxj/QeDq/HLW4PCX1RL5CwIK+cYYkv1fBgr3nI+I7h7z8u0LFP7/KR5g/stYZvxSq7j3wA1O+sn+mzqAkuDHe/JewEiN0J9UJrXfO3oGHpgN0eB5BluHFSc+T68t7yr4Rq4mrf82DplUKCs3swH+JO6gQsq2c0O3p3L3M9SVVu4QbUoYnQoHCgU+xeDQB9cpNXT+aGJKI20Atx4Fbz6K8yhHywbDiSU9ogylT3KOas2eh/DSbu4Hg7oFU0jZVxUUNq+y4mvsNo6ovftXjBcGpfxiMnND/7UqBraGgHLuY2RODZ1IcLOKBOPDiNLz353oSy2DB0/HSHgXBvUzJEei2vrPFCP6BMkkjrPEfhKXdf93ooAycOjqCGyG6soGw5gIIX7P7T9dVpooJE1KBpczfuSRMtYN3Z5I5/Mlwf8Woup/xtR/rFuxsC3mOG45q2AiBoLm2sGXBdRvtopXOGPrWLH+lwpm/25K7Sg4W3GLOgdWBMHcWoT/q0ZM8LPiEQVe1+rIwTeKBCKRuOJyxv4E6s/cLuHzvKVaBpTSVHSE2h8+y+6PsyUP7miWB8uexTDJW4Ko31TvDEKxWA7xVtAg4gf/0BY+ZHd21kN/TEk8a6sJEhX+YMuA=", "lowercase-base-p25.bin": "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", "lowercase-base-p25.head.bin": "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"};
var fetchBuf = async (u) => Uint8Array.from(atob(BIN[u.split("/").pop()]), (c) => c.charCodeAt(0)).buffer;
var DESTROYED = "millirec: recognizer destroyed";
var TEACH_SHARPNESS = 18;
var NEAR_GAIN = 8;
var NEAR_FLOOR = 0.6;
var unitOf = (e) => {
  let n = 0;
  for (let i = 0; i < e.length; i++) n += e[i] * e[i];
  n = Math.sqrt(n) || 1;
  const o = new Float32Array(e.length);
  for (let i = 0; i < e.length; i++) o[i] = e[i] / n;
  return o;
};
var MillirecCharCnnCore = class {
  static async create(opts = {}) {
    const g = typeof window !== "undefined" ? window : globalThis;
    const config = { ...g.MILLIREC_CNN || {}, ...opts };
    if (!config.stages || !config.stages.length) throw new Error("MillirecCharCnn: no stages configured");
    if (typeof fetch === "undefined" || typeof document === "undefined" && typeof OffscreenCanvas === "undefined") {
      throw new Error("millirec: char-cnn needs a browser (fetch, and a canvas or OffscreenCanvas); importing is SSR-safe but call create() on the client");
    }
    const inst = new this(config);
    await inst.ready;
    if (config.examples) await inst.teach(config.examples);
    return inst;
  }
  constructor(config) {
    this.config = config;
    this.base = assetBaseOf(config.assetBase || ASSET_BASE);
    this.classes = typeof config.classes === "string" ? config.classes.split("") : config.classes;
    this.stages = [];
    this.ready = this.load();
  }
  async load() {
    const { base, config } = this;
    const loadKernel = async () => {
      const url2 = base + config.kernel;
      try {
        return (await import(
          /* @vite-ignore */
          /* webpackIgnore: true */
          url2
        )).default;
      } catch (e) {
        const err = notServed(url2, "the char-cnn kernel", base, "char-cnn");
        err.message += ` (${e && e.message})`;
        throw err;
      }
    };
    const [factory, wasmBinary, ...files] = await Promise.all([
      config.kernel ? loadKernel() : null,
      config.kernel ? fetchBuf(base + config.kernel.replace(/\.m?js$/, ".wasm"), base).catch(() => null) : null,
      ...config.stages.map((st) => Promise.all([fetchBuf(base + st.model, base), fetchBuf(base + st.head, base)]))
    ]);
    if (this.destroyed) return;
    for (const [i, st] of config.stages.entries()) {
      const [modelBuf, headBuf] = files[i];
      const head = parseHead(headBuf);
      const stage = { theta: st.theta == null ? null : st.theta, head, headNorm: st.headNorm !== false, size: 0 };
      if (factory) {
        const M = await factory(wasmBinary ? { wasmBinary } : {});
        if (this.destroyed) return;
        const bytes = expandToInt8(new Uint8Array(modelBuf));
        const ptr = M._malloc(bytes.byteLength);
        M.HEAPU8.set(bytes, ptr);
        const loaded = M._cnnLoad(ptr, bytes.byteLength);
        M._free(ptr);
        if (!loaded) throw new Error(`kernel rejected ${st.model} (channel widths must be multiples of four)`);
        const size = M._cnnSize(), dim = M._cnnDim();
        stage.size = size;
        stage.embed = (img) => {
          const ip = M._cnnInputPtr(1) >> 2;
          M.HEAPF32.set(img, ip);
          M._cnnRun(1);
          const o = M._cnnEmbedPtr(1) >> 2;
          return M.HEAPF32.slice(o, o + dim);
        };
        stage.logits = (img) => logits(stage.head, stage.embed(img));
      } else {
        const model = parseModel(modelBuf);
        stage.size = model.size;
        stage.embed = (img) => {
          const e = embed(model, img);
          return stage.headNorm ? unit(e) : e;
        };
        stage.logits = (img) => logits(stage.head, stage.embed(img));
      }
      this.stages.push(stage);
    }
  }
  /** Which engine this is (createRecognizer() picks one). */
  get engine() {
    return "char-cnn";
  }
  /** drawn strokes ([[{x,y},...],...]) -> the model input raster at `size`.
   *  The 140x140 stroke plane is computed once per recognize() call and shared
   *  by every stage; only the resample differs per size. */
  raster(strokes, size) {
    if (this._planeFor !== strokes) {
      this._plane = strokePlane(strokes);
      this._planeFor = strokes;
    }
    return normalizePlane(this._plane, size, Math.round(size * 0.75));
  }
  /**
   * -> [{char, prob} x3] (best first) with `.stage` = index of the model that decided, or null.
   * `only` (an array or Set of characters) restricts the answer to those: the softmax is taken over them alone, so a box
   * that can hold one of two letters gets the likelier of the two however the rest of the alphabet scores — and the
   * cascade runs to its last stage, since an early exit is judged on the whole alphabet's margin.
   */
  async recognize(strokes, { only = null } = {}) {
    strokes = asStrokes(strokes);
    if (!strokes || !strokes.length || !finitePoints(strokes)) return null;
    await this.ready;
    if (this.destroyed || !this.stages.length) return null;
    this._planeFor = null;
    const keep = only ? new Set(only) : null;
    if (this.taught) return this.nearest(strokes, keep);
    let z = null, used = 0;
    for (let s = 0; s < this.stages.length; s++) {
      const st = this.stages[s];
      if ((this.personal || keep) && s < this.stages.length - 1) continue;
      if (st.near) {
        const e = st.embed(this.raster(strokes, st.size)), q = unitOf(e), best = new Float32Array(this.classes.length);
        for (const [c, x] of st.near) {
          let d = -NEAR_FLOOR;
          for (let i = 0; i < q.length; i++) d += q[i] * x[i];
          if (d > best[c]) best[c] = d;
        }
        z = logits(st.head, e).map((v, c) => v + NEAR_GAIN * best[c]);
      } else z = st.logits(this.raster(strokes, st.size));
      used = s;
      if (st.theta == null || s === this.stages.length - 1) break;
      let b = -Infinity, b2 = -Infinity;
      for (const v of z) {
        if (v > b) {
          b2 = b;
          b = v;
        } else if (v > b2) b2 = v;
      }
      if (b - b2 >= st.theta) break;
    }
    let idx = [...z.keys()];
    if (keep) {
      idx = idx.filter((c) => keep.has(this.classes[c]));
      if (!idx.length) {
        const out2 = [];
        out2.stage = used;
        return out2;
      }
    }
    const p = softmax(idx.map((c) => z[c]));
    const order = [...p.keys()].sort((a, b) => p[b] - p[a]).slice(0, 3);
    const out = order.map((i) => ({ char: this.classes[idx[i]], prob: p[i] }));
    out.stage = used;
    return out;
  }
  /** recognize() once teach() has run: the drawing against every taught example, in the last stage's feature space. */
  nearest(strokes, keep) {
    const last = this.stages.length - 1, st = this.stages[last];
    const q = unitOf(st.embed(this.raster(strokes, st.size)));
    const names = [...this.taught.keys()].filter((c) => !keep || keep.has(c));
    const out = [];
    if (names.length) {
      const sim = names.map((c) => {
        let b = -2;
        for (const e of this.taught.get(c)) {
          let d = 0;
          for (let i = 0; i < q.length; i++) d += q[i] * e[i];
          if (d > b) b = d;
        }
        return b;
      });
      const p = softmax(sim.map((v) => v * TEACH_SHARPNESS));
      for (const i of [...p.keys()].sort((a, b) => p[b] - p[a]).slice(0, 3)) out.push({ char: names[i], prob: p[i] });
    }
    out.stage = last;
    return out;
  }
  /**
   * TEACH: read symbols of your own from a few drawings of each, with no training. `examples` is
   * `{ name: [drawing, …] }` — names are any strings (a letter, 'star', an emoji), a drawing is strokes as for
   * recognize(). Each drawing is kept as what the last stage's network makes of it; from then on recognize() answers
   * AMONG THE TAUGHT NAMES ONLY, by the nearest example. Three drawings of each is a good start, five is better;
   * draw the variants people really use. `{ add: true }` keeps what was taught before (new drawings of a known name
   * are added to it). Returns { classes, n } or null (nothing usable). forget() goes back to the shipped classes.
   * Works best on an option whose last stage is the larger network (`accurate`, the default, or `fast`).
   */
  teach(examples, opts) {
    const run = (this.teaching || Promise.resolve()).then(() => this.learn(examples, opts));
    this.teaching = run.catch(() => {
    });
    return run;
  }
  async learn(examples, { add = false } = {}) {
    await this.ready;
    if (this.destroyed || !this.stages.length) return null;
    const taught = add && this.taught ? new Map([...this.taught].map(([c, list]) => [c, list.slice()])) : /* @__PURE__ */ new Map();
    for (const [name, list] of Object.entries(examples || {})) {
      for (const drawing of list || []) {
        const strokes = asStrokes(drawing);
        if (!strokes || !strokes.length) continue;
        const e = unitOf(await this.embedding(strokes));
        if (this.destroyed) return null;
        if (!taught.has(name)) taught.set(name, []);
        taught.get(name).push(e);
      }
    }
    if (!taught.size) {
      if (!add) this.taught = null;
      return null;
    }
    this.taught = taught;
    return { classes: [...taught.keys()], n: [...taught.values()].reduce((a, l) => a + l.length, 0) };
  }
  /** Drop everything teach() learned: recognize() reads the shipped classes again. */
  forget() {
    this.taught = null;
  }
  /** The last stage's (unit) embedding of drawn strokes — what the head reads. */
  async embedding(strokes) {
    strokes = asStrokes(strokes);
    if (!strokes || !strokes.length) throw new TypeError("MillirecCharCnn: embedding() needs at least one stroke");
    if (!finitePoints(strokes)) throw new TypeError("MillirecCharCnn: embedding() got a point that is not a finite number");
    await this.ready;
    if (this.destroyed || !this.stages.length) throw new Error(DESTROYED);
    this._planeFor = null;
    const st = this.stages[this.stages.length - 1];
    return st.embed(this.raster(strokes, st.size));
  }
  /**
   * PERSONALIZE: lean toward one player's hand from their own samples (`{ 'A': [strokes…], … }`); one of each already
   * helps. Two things, both in the last stage's feature space:
   *   - its head (a softmax over the frozen embedding) is refit on the samples, anchored to the shipped head with a pull
   *     of prior/n. The softmax is taken over the SAMPLED classes only, so they are told apart better without gaining on
   *     the letters the player has not saved;
   *   - from then on a class gains a bonus for looking like the player's closest sample of it (NEAR_GAIN).
   * Plain gradient descent on the mean cross-entropy: a few hundred steps over a few hundred samples is ~100 ms. While
   * a personal head is in place the cascade always runs to the last stage (the tiny head is the shipped one).
   * Returns { n, classes } or null (nothing usable). `depersonalize()` restores the shipped reading.
   */
  async personalize(samples, { steps = 250, lr = 0.5, prior = 0.1 } = {}) {
    await this.ready;
    if (this.destroyed || !this.stages.length) return null;
    const st = this.stages[this.stages.length - 1];
    const H0 = st.head0 || (st.head0 = st.head);
    const X = [], Y = [];
    for (const [cls, list] of Object.entries(samples || {})) {
      const c = this.classes.indexOf(cls);
      if (c < 0) continue;
      for (const drawing of list || []) {
        const strokes = asStrokes(drawing);
        if (!strokes || !strokes.length) continue;
        X.push(await this.embedding(strokes));
        Y.push(c);
      }
    }
    if (this.destroyed) return null;
    if (!X.length) {
      st.head = H0;
      st.near = null;
      this.personal = null;
      return null;
    }
    const head = { in: H0.in, out: H0.out, w: Float32Array.from(H0.w), bias: Float32Array.from(H0.bias) };
    const own = [...new Set(Y)], n = X.length, gW = new Float32Array(head.w.length), gB = new Float32Array(head.out);
    for (let step = 0; step < steps; step++) {
      gW.fill(0);
      gB.fill(0);
      for (let i = 0; i < n; i++) {
        const x = X[i], z = logits(head, x), p = softmax(own.map((c) => z[c]));
        for (let k = 0; k < own.length; k++) {
          const o = own[k], g = (p[k] - (o === Y[i] ? 1 : 0)) / n;
          if (!g) continue;
          gB[o] += g;
          const wb = o * head.in;
          for (let j = 0; j < head.in; j++) {
            const v = x[j];
            if (v > 0) gW[wb + j] += g * v;
          }
        }
      }
      const a = prior / n;
      for (let k = 0; k < head.w.length; k++) head.w[k] -= lr * (gW[k] + a * (head.w[k] - H0.w[k]));
      for (let o = 0; o < head.out; o++) head.bias[o] -= lr * (gB[o] + a * (head.bias[o] - H0.bias[o]));
    }
    st.head = head;
    st.near = X.map((x, i) => [Y[i], unitOf(x)]);
    this.personal = { n, classes: own.map((c) => this.classes[c]).sort() };
    return this.personal;
  }
  /** Let go of the models and kernels; recognize() and personalize() return null afterwards, embedding() throws. */
  destroy() {
    this.destroyed = true;
    this.stages = [];
    this.personal = null;
    this.taught = null;
    this._plane = null;
    this._planeFor = null;
  }
  depersonalize() {
    const st = this.stages[this.stages.length - 1];
    if (st && st.head0) {
      st.head = st.head0;
      st.near = null;
    }
    this.personal = null;
  }
};
if (typeof window !== "undefined" && false) window.MillirecCharCnn = MillirecCharCnnCore;

// src/here.js
var url = (import.meta.url || "").replace(/[?#].*$/, "");
var HERE = url.slice(0, url.lastIndexOf("/") + 1);
function nodeFileUrl(url2, spec) {
  const g = globalThis;
  const node = typeof g.process !== "undefined" && g.process.versions && g.process.versions.node && typeof g.Deno === "undefined" && typeof g.Bun === "undefined";
  if (url2.startsWith("file:") && node && typeof document === "undefined" && typeof WorkerGlobalScope === "undefined") {
    throw new Error(`millirec: cannot fetch ${url2} outside a browser \u2014 in Node, import the JSON instead: import x from '${spec}' with { type: 'json' }`);
  }
}

// src/options.js
var OPTIONS = ["accurate", "fast", "small", "digits", "digits-fast", "digits-small", "lowercase", "lowercase-fast", "lowercase-small", "all", "all-fast", "all-small"];
async function loadOption(name, { assetBase = HERE } = {}) {
  if (!OPTIONS.includes(name)) throw new Error(`millirec: no CNN option "${name}" (one of ${OPTIONS.join(", ")})`);
  const base = assetBaseOf(assetBase);
  const url2 = new URL(`options/${name}.json`, base).href;
  nodeFileUrl(url2, `millirec/char-cnn/options/${name}.json`);
  return fetchAsset(url2, { what: `the ${name} CNN option`, base, recognizer: "char-cnn" });
}
async function withOption(opts) {
  if (typeof opts === "string") opts = { option: opts };
  opts = opts || {};
  if (typeof fetch === "undefined") throw new Error("millirec: char-cnn needs fetch to load its model files");
  const assetBase = assetBaseOf(opts.assetBase || HERE);
  const preset = opts.stages ? {} : await loadOption(opts.option || "accurate", { assetBase });
  return { ...preset, ...opts, assetBase };
}

// src/char-cnn-core.js
var MillirecCharCnnCore2 = class extends MillirecCharCnnCore {
  /** opts: option (one of OPTIONS: 'accurate', 'fast', 'small', 'digits', 'lowercase', 'all', each set also -fast and -small; default 'accurate') or your own
   *  { classes, stages, kernel }, plus assetBase (default: this module's folder).
   *  A string is the option's name: create('fast') = create({ option: 'fast' }). */
  static async create(opts = {}) {
    return super.create(await withOption(opts));
  }
};
export {
  MillirecCharCnnCore2 as MillirecCharCnnCore,
  OPTIONS,
  loadOption
};

const j={
  "classes": "abcdefghijklmnopqrstuvwxyz",
  "stages": [
    {
      "model": "options/lowercase-fast/lowercase-tiny.bin",
      "head": "options/lowercase-fast/lowercase-tiny.head.bin",
      "theta": 0.724
    },
    {
      "model": "options/lowercase-fast/lowercase-base-p25.bin",
      "head": "options/lowercase-fast/lowercase-base-p25.head.bin"
    }
  ],
  "kernel": null
};
let R; export const letters=()=>R??=MillirecCharCnnCore2.create({...j,option:"lowercase-fast",assetBase:"./"});

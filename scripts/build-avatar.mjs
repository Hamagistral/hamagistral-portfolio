// Sculpts the About-section avatar and writes public/models/avatar.glb.
//   node scripts/build-avatar.mjs
// Each part is a signed distance function (negative = inside), meshed with
// surface nets, simplified, and stored quantized. Units: head is ~2 wide,
// y up, face towards +z. meshoptimizer is installed through @types/three.
import { writeFileSync } from "node:fs";
import { MeshoptEncoder, MeshoptSimplifier } from "meshoptimizer";

const { min, max, abs, sin, cos, exp, hypot, PI, atan2, floor } = Math;
const clamp = (x, a = 0, b = 1) => min(b, max(a, x));
const mix = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const deg = PI / 180;
const smin = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k * 0.25; };
const smax = (a, b, k) => -smin(-a, -b, k);
const gauss = (x, w) => exp(-(x * x) / (w * w));

function ellipsoid(x, y, z, rx, ry, rz) {
  const k0 = hypot(x / rx, y / ry, z / rz);
  if (k0 < 1e-6) return -min(rx, ry, rz);
  return (k0 * (k0 - 1)) / hypot(x / (rx * rx), y / (ry * ry), z / (rz * rz));
}
// Tapered capsule
function cone(x, y, z, a, b, ra, rb) {
  const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
  const t = clamp(((x - a[0]) * dx + (y - a[1]) * dy + (z - a[2]) * dz) / (dx * dx + dy * dy + dz * dz));
  return hypot(x - a[0] - dx * t, y - a[1] - dy * t, z - a[2] - dz * t) - mix(ra, rb, t);
}
// Piecewise-linear lookup
function lut(pts, x) {
  if (x <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++)
    if (x <= pts[i][0]) return mix(pts[i - 1][1], pts[i][1], smooth(pts[i - 1][0], pts[i][0], x));
  return pts.at(-1)[1];
}

// ---------------------------------------------------------------- head
// All positions are measured from public/3d_hamagistral.png:
// x = (px - 970) / 300, y = (960 - py) / 300 at 1932 px.
const SKULL = { y: 0.7, z: -0.14, rx: 0.985, ry: 1.26, rz: 1.1 };
const skull = (x, y, z) => ellipsoid(x, y - SKULL.y, z - SKULL.z, SKULL.rx, SKULL.ry, SKULL.rz);
function headBase(x, y, z) {
  let d = smin(skull(x, y, z), ellipsoid(x, y + 0.11, z - 0.1, 0.965, 1.09, 0.86), 0.25);
  // The underside rises from the chin back to the ear, which is what makes a jawline
  d = smax(d, (y + 0.42) * -0.79 + (max(z, -0.3) + 0.3) * -0.61 - 0.5 * smooth(-0.25, -0.75, z), 0.2);
  return smin(d, ellipsoid(x, y + 0.95, z - 0.53, 0.35, 0.24, 0.33), 0.35); // chin
}
const lipY = (x) => -0.51 + 0.095 * (x / 0.45) ** 2;

function ear(ax, y, z) {
  // Disc tilted so its face looks outward and forward
  const px = ax - 1.05, py = y - 0.13, pz = z + 0.1;
  const a = 0.8, c = cos(a), s = sin(a);
  const w = px * c - pz * s, n = px * s + pz * c;
  const v = py - w * 0.15;
  const taper = 1 - 0.26 * smooth(0.1, -0.42, v);
  const d = ellipsoid(w / taper, v, n, 0.27, 0.42, 0.1);
  return smax(d, -ellipsoid(w / taper + 0.01, v - 0.04, n - 0.11, 0.175, 0.29, 0.115), 0.07);
}

// The neck is part of the head mesh, so nape and jaw flow into it. It is round
// about the axis the head turns on, so turning never opens a seam at the collar.
const AXIS_Z = -0.12;
const ringY = (x, z) => -1.43 - 0.45 * smooth(-0.4, 0.75, z); // collar height
// Round at the collar, slimmer in front under the chin.
const neckR = (x, y, z) => hypot(x, (z - AXIS_Z) / (z > AXIS_Z ? mix(1, 0.74, smooth(-1.6, -1.05, y)) : 1));
const neck = (x, y, z) =>
  smax((neckR(x, y, z) - spline([[-2.0, 0.84], [-1.75, 0.81], [-1.45, 0.735], [-1.15, 0.645], [-0.8, 0.61], [-0.5, 0.6]], y)) * 0.9, max(y + 0.3, ringY(x, z) - 0.15 - y), 0.05);

function headSdf(x, y, z) {
  const ax = abs(x);
  let d = headBase(x, y, z);
  if (z > 0.1) {
    const fz = smooth(0.1, 0.5, z);
    d -= fz * 0.035 * gauss(ax - 0.52, 0.27) * gauss(y + 0.18, 0.24); // cheeks
    d += fz * 0.02 * gauss(ax - 0.47, 0.25) * gauss(y - 0.44, 0.2); // sockets
    // Nose
    let n = cone(x, y, z, [0, 0.55, 0.9], [0, 0.02, 1.09], 0.07, 0.14);
    n = smin(n, ellipsoid(ax - 0.14, y + 0.04, z - 0.98, 0.1, 0.09, 0.13), 0.16);
    d = smin(d, n, 0.22);
    // Smile
    const dy = y - lipY(x), out = smooth(0.45, 0.08, ax);
    d -= fz * out * (0.052 * gauss(dy + 0.085, 0.075) + 0.022 * gauss(dy - 0.05, 0.05));
    d += fz * 0.024 * gauss(dy, 0.024) * smooth(0.48, 0.36, ax);
    d += fz * 0.018 * gauss(ax - 0.48, 0.05) * gauss(y + 0.4, 0.06);
    d += fz * 0.014 * gauss(dy + 0.22, 0.07) * gauss(x, 0.3);
  }
  d = smin(d, neck(x, y, z), 0.12);
  return smin(d, ear(ax, y, z), 0.08);
}

// ---------------------------------------------------------------- hair
// Catmull-Rom through [angle, height] points
function spline(pts, x) {
  let i = 0;
  while (i < pts.length - 2 && x > pts[i + 1][0]) i++;
  const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], h = x1 - x0, t = clamp((x - x0) / h);
  const slope = (k) => { const a = pts[max(0, k - 1)], b = pts[min(pts.length - 1, k + 1)]; return (b[1] - a[1]) / (b[0] - a[0]); };
  const m0 = slope(i) * h, m1 = slope(i + 1) * h, t2 = t * t, t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * y0 + (t3 - 2 * t2 + t) * m0 + (3 * t2 - 2 * t3) * y1 + (t3 - t2) * m1;
}
// Hairline height by azimuth from the front: temples, sideburns, over the ear, nape
const LINE = [
  [-1, 1.6], [0, 1.6], [22, 1.59], [38, 1.56], [50, 1.52], [60, 1.44], [68, 1.28], [75, 0.98], [81, 0.62], [87, 0.49], [95, 0.6],
  [106, 0.5], [122, 0.05], [142, -0.38], [165, -0.52], [180, -0.54],
];
// The cap: a single height field over the scalp. Its shallow locks show on the
// back and sides; the front is covered by the traced locks further down.
// Locks follow arcs around a pivot at the front left of the hairline: they rise
// on the wearer's left (right in the picture), cross the top and sweep down to
// the other side. Each one overlaps the next, like shingles.
const PIVOT = { u: -0.62, v: 1.02 };
const LOCK_SIZE = [0.8, 1.05, 0.85, 1.15, 0.9, 1.1, 0.8, 1.0, 0.9];
const LOCK_W = 0.235;
function capSdf(x, y, z) {
  const base = headBase(x, y, z);
  if (base > 0.8) return base - 0.55;
  let nx = x / SKULL.rx, ny = (y - SKULL.y) / SKULL.ry, nz = (z - SKULL.z) / SKULL.rz;
  const l = hypot(nx, ny, nz) || 1;
  nx /= l; ny /= l; nz /= l;
  const az = atan2(abs(x), z - SKULL.z) / deg;
  const u = Math.asin(clamp(nx, -1, 1)), v = atan2(nz, max(ny, 0.02)); // sideways, forward
  const top = smooth(1.08, 1.5, y), front = smooth(-0.3, 0.75, nz);

  const du = u - PIVOT.u, dv = PIVOT.v - v;
  const r = hypot(du, dv), th = atan2(dv, du); // 0 on the right, PI/2 at the crown, PI on the left
  const c = r / LOCK_W + 0.75 * th + 0.24 * sin(3.1 * th + 1.7 * r) + 0.1 * sin(6.3 * th - 2 * r);
  const k = floor(c), f = c - k;
  const size = LOCK_SIZE[((k % 9) + 9) % 9] * (0.86 + 0.14 * sin(2.3 * th + k * 1.9));
  const body = (smooth(0, 0.5, f) * (1 - smooth(0.62, 1, f))) ** 0.6;
  const strand = 0.5 - 0.5 * cos(2 * PI * f * 3);
  const fade = smooth(-1.35, -0.35, v);
  const locks = (body * size * 0.1 - body * strand * 0.012) * top * mix(0.3, 1, fade) * (1 - 0.9 * smooth(0.0, 0.4, v));

  const line = spline(LINE, az) - 0.04 * smooth(-0.35, -0.8, x) * top;
  const grow = smooth(-0.05, 0.3, y - line);
  const side = 0.06 + 0.105 * smooth(-0.6, 0.55, y);
  const lift = 0.05 * gauss(u - 0.12, 0.55) * gauss(v - 0.25, 0.6);
  const vol = side * mix(0.35, 1, grow) + (0.02 + 0.045 * front + lift + 0.09 * gauss(abs(u) - 0.68, 0.36) * smooth(-1.2, 0, v)) * top * mix(0.15, 1, grow);
  return max(smax(base - vol - locks, (line - y) * 0.75, 0.08), -base - 0.1);
}

// Front locks, traced over public/3d_hamagistral.png in its pixels (1932 px wide).
// [radius, points from the hairline end to the root]
const TRACED = [
  [0.112, [[1262, 585], [1292, 520], [1284, 450], [1240, 385]]],
  [0.129, [[1222, 545], [1262, 470], [1245, 395], [1190, 340], [1120, 305]]],
  [0.138, [[1160, 500], [1200, 425], [1180, 350], [1110, 300], [1020, 275]]],
  [0.138, [[1085, 482], [1122, 410], [1095, 340], [1025, 292], [930, 278]]],
  [0.133, [[1015, 470], [1042, 400], [1015, 335], [945, 295], [850, 295]]],
  [0.120, [[985, 462], [968, 390], [915, 335], [840, 320], [760, 345]]],
  [0.112, [[966, 484], [900, 412], [820, 378], [745, 390], [685, 440]]],
  [0.107, [[950, 484], [880, 450], [800, 440], [730, 462], [672, 512]]],
  [0.112, [[850, 468], [775, 488], [712, 520], [668, 545]]],
  [0.103, [[690, 575], [655, 540], [648, 480], [680, 415]]],
];
const LOCKS = TRACED.map(([radius, px]) => {
  const at = px.map((p, i) => [i, p]);
  const nodes = Array.from({ length: 15 }, (_, i) => {
    const t = i / 14, k = t * (px.length - 1);
    const x = (spline(at.map(([j, p]) => [j, p[0]]), k) - 970) / 300;
    const y = (960 - spline(at.map(([j, p]) => [j, p[1]]), k)) / 300;
    // Drop the point onto the cap, seen from the front
    let p = [x, y, 1.7];
    for (let s = 0; s < 80 && p[2] > -0.2 && capSdf(...p) > 0.004; s++) p[2] -= max(capSdf(...p) * 0.6, 0.004);
    for (let s = 0; s < 12; s++) { const g = grad(capSdf, ...p, 0.02), d = capSdf(...p) / max(g[3], 0.5); p = p.map((c, j) => c - g[j] * d); }
    const r = radius * mix(0.5, 1, smooth(0, 0.28, t)) * mix(1, 0.45, smooth(0.6, 1, t));
    const n = grad(capSdf, ...p, 0.12);
    // Mostly proud of the cap, dipping into it at the hairline
    const inset = mix(0.45, 0.12, smooth(0, 0.25, t)) + 0.5 * smooth(0.65, 1, t);
    return { p: p.map((c, j) => c - n[j] * r * inset), n, r };
  });
  for (let pass = 0; pass < 6; pass++) for (const key of ["p", "n"]) {
    const old = nodes.map((a) => a[key]);
    for (let i = 1; i < 14; i++) nodes[i][key] = old[i].map((c, j) => (old[i - 1][j] + 2 * c + old[i + 1][j]) / 4);
  }
  nodes.forEach((a, i) => { // sideways direction, for the strands
    const q = nodes[min(i + 1, 14)].p, o = nodes[max(i - 1, 0)].p, t = q.map((c, j) => c - o[j]);
    const b = [t[1] * a.n[2] - t[2] * a.n[1], t[2] * a.n[0] - t[0] * a.n[2], t[0] * a.n[1] - t[1] * a.n[0]], l = hypot(...b) || 1;
    a.b = b.map((c) => c / l);
  });
  const mid = nodes[7].p;
  return { nodes, mid, reach: max(...nodes.map((a) => hypot(...a.p.map((c, j) => c - mid[j])) + a.r)) };
});
function lockSdf({ nodes, mid, reach }, x, y, z) {
  const far = hypot(x - mid[0], y - mid[1], z - mid[2]) - reach;
  if (far > 0.12) return far;
  let best = 1e9, side = 0, rad = 1;
  for (let i = 0; i < nodes.length - 1; i++) {
    const a = nodes[i], c = nodes[i + 1];
    const dx = c.p[0] - a.p[0], dy = c.p[1] - a.p[1], dz = c.p[2] - a.p[2];
    const t = clamp(((x - a.p[0]) * dx + (y - a.p[1]) * dy + (z - a.p[2]) * dz) / (dx * dx + dy * dy + dz * dz || 1));
    const ex = x - a.p[0] - dx * t, ey = y - a.p[1] - dy * t, ez = z - a.p[2] - dz * t;
    const r = mix(a.r, c.r, t), d = hypot(ex, ey, ez) - r;
    if (d < best) { best = d; rad = r; side = ex * mix(a.b[0], c.b[0], t) + ey * mix(a.b[1], c.b[1], t) + ez * mix(a.b[2], c.b[2], t); }
  }
  return best + 0.045 * rad * (0.5 - 0.5 * cos((side / rad) * PI * 2.2)) * smooth(0.04, 0.1, rad);
}
function hairSdf(x, y, z) {
  const cap = capSdf(x, y, z);
  if (cap > 0.5) return cap - 0.15;
  let locks = 1e9;
  for (const lock of LOCKS) locks = smin(locks, lockSdf(lock, x, y, z), 0.01);
  return smin(cap, locks, 0.05);
}
// Darker in the gaps between two locks
function hairColor(x, y, z) {
  let a = 1e9, b = 1e9;
  for (const lock of LOCKS) {
    const d = lockSdf(lock, x, y, z);
    if (d < a) { b = a; a = d; } else if (d < b) b = d;
  }
  const v = mix(1, mix(0.38, 1.0, smooth(0.0, 0.075, b - a)), smooth(0.05, 0.01, a));
  return [v, v, v];
}

// ---------------------------------------------------------------- brows, glasses
const march = (f, x, y, z = 2) => { // first hit coming in from the front
  for (let i = 0; i < 90; i++) z -= f(x, y, z) * 0.7;
  return z;
};
const browPts = Array.from({ length: 15 }, (_, i) => {
  const t = i / 14, x = mix(0.3, 0.79, t), y = 0.785 + 0.14 * t - 0.2 * t * t;
  return { p: [x, y, march(headSdf, x, y) - 0.005], r: mix(0.074, 0.034, t ** 1.7) };
});
function browSdf(x, y, z) {
  const ax = abs(x);
  let d = 1e9;
  for (let i = 0; i < browPts.length - 1; i++)
    d = smin(d, cone(ax, y, z, browPts[i].p, browPts[i + 1].p, browPts[i].r, browPts[i + 1].r), 0.03);
  return d;
}

export const LENS = { x: 0.56, y: 0.44, r: 0.385, z: 1.15 };
const wrap = (x) => LENS.z - 0.16 * x * x;
function glassesSdf(x, y, z) {
  const ax = abs(x);
  const zz = z - wrap(ax);
  const px = ax - LENS.x, py = y - LENS.y;
  // Acetate rims: rounded box section, heavier along the top
  const box = (a, b, ha, hb) => hypot(max(abs(a) - ha, 0), max(abs(b) - hb, 0)) - 0.014;
  let d = box(hypot(px, py) - LENS.r, zz, 0.008 + 0.018 * smooth(0.02, 0.34, py), 0.016);
  const by = LENS.y + 0.2 - 1.3 * ax * ax;
  d = smin(d, max(box(y - by, zz, 0.022, 0.014), ax - 0.17), 0.07);
  // End pieces sweep up out of the rim to the hinge
  d = smin(d, cone(ax, y, zz * 1.3, [0.83, 0.7, 0], [1.08, 0.625, 0], 0.026, 0.048), 0.05);
  d = smin(d, cone(ax, y, z, [1.085, 0.615, wrap(1.08) - 0.01], [1.1, 0.58, 0.0], 0.034, 0.028), 0.015);
  d = smin(d, cone(ax, y, z, [1.1, 0.58, 0.0], [1.02, 0.4, -0.24], 0.028, 0.026), 0.02);
  return d;
}
const rivetSdf = (x, y, z) => cone(abs(x), y, z, [1.0, 0.62, wrap(1.0) + 0.024], [1.05, 0.622, wrap(1.05) + 0.024], 0.013, 0.013);

// ---------------------------------------------------------------- crew-neck T-shirt
const RING = { rx: 0.87, rz: 0.84, z: -0.12 };
const ringD = (x, z) => (hypot(x / RING.rx, (z - RING.z) / RING.rz) - 1) * 0.85;
function shirtSdf(x, y, z) {
  const ax = abs(x);
  let d = ellipsoid(x, y + 2.8, z + 0.1, 1.75, 1.3, 0.98);
  d = smin(d, cone(ax, y, z, [0.5, -2.02, -0.15], [1.72, -2.45, -0.15], 0.5, 0.6), 0.4);
  d = smin(d, cone(ax, y, z, [1.72, -2.47, -0.15], [2.2, -4.2, -0.05], 0.6, 0.5), 0.2);
  d = smin(d, ellipsoid(x, y + 3.65, z + 0.05, 1.65, 1.6, 1.0), 0.3);
  const rd = ringD(x, z), ry = ringY(x, z);
  // Yoke: carries the fabric up to the collar all the way round
  const yoke = (rd - lut([[-3.1, -0.3], [-2.5, 0.1], [-1.9, 0.06], [-1.4, 0.0]], y)) * 0.8;
  d = smin(d, max(yoke, -3 - y), 0.2);
  d = smax(d, (y - ry - 0.02) * 0.8, 0.05);
  // Collar band with a shallow seam below it
  const c = hypot(max(abs(rd - 0.012) - 0.012, 0), max(abs(y - ry + 0.035) - 0.07, 0)) - 0.036;
  d = smin(d, c * 0.85, 0.018);
  // Rounded off at the bottom like a bust
  return smax(d, ellipsoid(x, min(y + 2.3, 0), z + 0.1, 2.12, 0.9, 1.12), 0.35);
}

// ---------------------------------------------------------------- meshing
function surfaceNets(f, lo, hi, h) {
  const n = lo.map((l, i) => floor((hi[i] - l) / h) + 2);
  const [nx, ny, nz] = n;
  const val = new Float32Array(nx * ny * nz);
  const id = (i, j, k) => i + nx * (j + ny * k);
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++)
    val[id(i, j, k)] = f(lo[0] + i * h, lo[1] + j * h, lo[2] + k * h);
  const vert = new Int32Array(val.length).fill(-1);
  const P = [], I = [];
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let m = 0, sx = 0, sy = 0, sz = 0;
    const v = (c) => val[id(i + (c & 1), j + ((c >> 1) & 1), k + (c >> 2))];
    for (let c = 0; c < 8; c++) for (const b of [1, 2, 4]) {
      if (c & b) continue;
      const a0 = v(c), a1 = v(c | b);
      if (a0 < 0 === a1 < 0) continue;
      const t = a0 / (a0 - a1);
      sx += (c & 1) + (b === 1 ? t : 0); sy += ((c >> 1) & 1) + (b === 2 ? t : 0); sz += (c >> 2) + (b === 4 ? t : 0);
      m++;
    }
    if (!m) continue;
    vert[id(i, j, k)] = P.length / 3;
    P.push(lo[0] + (i + sx / m) * h, lo[1] + (j + sy / m) * h, lo[2] + (k + sz / m) * h);
  }
  const stride = [1, nx, nx * ny];
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const o = id(i, j, k);
    for (let a = 0; a < 3; a++) {
      const s0 = val[o] < 0, s1 = val[o + stride[a]] < 0;
      if (s0 === s1) continue;
      const u = stride[(a + 1) % 3], w = stride[(a + 2) % 3];
      const q = [vert[o - u - w], vert[o - w], vert[o], vert[o - u]];
      if (s0) I.push(q[0], q[1], q[2], q[0], q[2], q[3]);
      else I.push(q[0], q[2], q[1], q[0], q[3], q[2]);
    }
  }
  return { P: new Float32Array(P), I: new Uint32Array(I) };
}
function grad(f, x, y, z, e = 0.004) {
  const g = [f(x + e, y, z) - f(x - e, y, z), f(x, y + e, z) - f(x, y - e, z), f(x, y, z + e) - f(x, y, z - e)];
  const l = hypot(...g) || 1;
  return [g[0] / l, g[1] / l, g[2] / l, l / (2 * e)];
}

const lin = (hex) => [1, 3, 5].map((i) => { const c = parseInt(hex.slice(i, i + 2), 16) / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
const blend = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const SKIN = lin("#eeb096"), BLUSH = lin("#e38468"), LIP = lin("#dd8a7b"), CREASE = lin("#9a4d40");
function skinColor(x, y, z) {
  const ax = abs(x);
  let c = blend(SKIN, BLUSH, 0.3 * smooth(-0.95, -1.35, y));
  if (z > 0.1) {
    const fz = smooth(0.1, 0.5, z), dy = y - lipY(x);
    c = blend(c, BLUSH, fz * 0.3 * gauss(ax - 0.58, 0.26) * gauss(y + 0.12, 0.2));
    c = blend(c, BLUSH, fz * 0.32 * gauss(x, 0.22) * gauss(y + 0.02, 0.15) * smooth(0.95, 1.15, z));
    const k = smooth(0.42, 0.33, ax), h = smooth(0.45, 0.05, ax);
    c = blend(c, LIP, 0.8 * fz * k * smooth(-0.05 - 0.11 * h, -0.02 - 0.09 * h, dy) * smooth(0.03 + 0.05 * h, 0.01 + 0.03 * h, dy));
    c = blend(c, CREASE, 0.6 * fz * gauss(dy, 0.017) * smooth(0.48, 0.38, ax));
  }
  return blend(c, BLUSH, 0.6 * smooth(1.02, 1.15, ax) * smooth(-0.4, 0.1, y) * smooth(-1.2, -1, y));
}

const WHITE = () => [1, 1, 1], EVEN = [1, 1, 1], WARM = [1, 1.3, 1.45];
const parts = [
  { name: "head", f: headSdf, lo: [-1.45, -2.05, -1.4], hi: [1.45, 2.1, 1.45], h: 0.0185, keep: 0.14, color: skinColor, tint: WARM },
  { name: "hair", f: hairSdf, lo: [-1.45, -0.7, -1.6], hi: [1.45, 2.6, 1.5], h: 0.016, keep: 0.16, soft: 0.6, color: hairColor, tint: EVEN },
  { name: "brows", f: browSdf, lo: [-1.0, 0.55, 0.4], hi: [1.0, 1.0, 1.3], h: 0.014, keep: 0.3 },
  { name: "glasses", f: glassesSdf, lo: [-1.25, -0.05, -0.4], hi: [1.25, 0.95, 1.3], h: 0.012, keep: 0.22 },
  { name: "rivets", f: rivetSdf, lo: [-1.12, 0.57, 0.9], hi: [1.12, 0.67, 1.1], h: 0.007, keep: 0.5 },
  { name: "shirt", f: shirtSdf, lo: [-2.8, -3.85, -1.4], hi: [2.8, -1.2, 1.3], h: 0.032, keep: 0.2, color: WHITE, tint: EVEN },
];
const scene = (x, y, z, hair) => min(headSdf(x, y, z), hair(x, y, z), shirtSdf(x, y, z));
const occlusion = (p, n, hair) => {
  let o = 0, w = 0;
  for (const [h, k] of [[0.05, 0.6], [0.12, 0.8], [0.25, 1], [0.5, 1.2]]) {
    o += k * clamp((h - scene(p[0] + n[0] * h, p[1] + n[1] * h, p[2] + n[2] * h, hair)) / h);
    w += k;
  }
  return 1 - 0.8 * (o / w);
};

await MeshoptSimplifier.ready;
await MeshoptEncoder.ready;
const bin = [];
let offset = 0; // in the file
let rawOffset = 0; // once decoded in the browser
const views = [], accessors = [], meshes = [], nodes = [];
function push(arr, count, componentType, type, extra = {}, target = 34962, byteStride) {
  const raw = new Uint8Array(arr.buffer, arr.byteOffset, arr.byteLength);
  const size = byteStride ?? arr.BYTES_PER_ELEMENT;
  // Vertex format 0 is the one every decoder reads
  const buf = Buffer.from(byteStride
    ? MeshoptEncoder.encodeVertexBufferLevel(raw, count, size, 3, 0)
    : MeshoptEncoder.encodeIndexBuffer(raw, count, size));
  const pad = (4 - (buf.length % 4)) % 4;
  views.push({
    buffer: 1, byteOffset: rawOffset, byteLength: raw.length, target, ...(byteStride && { byteStride }),
    extensions: { EXT_meshopt_compression: { buffer: 0, byteOffset: offset, byteLength: buf.length, byteStride: size, count, mode: byteStride ? "ATTRIBUTES" : "TRIANGLES" } },
  });
  rawOffset += raw.length + ((4 - (raw.length % 4)) % 4);
  bin.push(buf, Buffer.alloc(pad));
  offset += buf.length + pad;
  accessors.push({ bufferView: views.length - 1, componentType, count, type, ...extra });
  return accessors.length - 1;
}

for (const part of parts) {
  const raw = surfaceNets(part.f, part.lo, part.hi, part.h);
  for (let v = 0; v < raw.P.length; v += 3) { // snap onto the exact surface
    const [x, y, z] = raw.P.subarray(v, v + 3);
    const g = grad(part.f, x, y, z);
    const s = clamp(part.f(x, y, z) / max(g[3], 0.5), -part.h * 0.5, part.h * 0.5);
    for (let k = 0; k < 3; k++) raw.P[v + k] -= g[k] * s;
  }
  const target = floor((raw.I.length * part.keep) / 3) * 3;
  const [idx, err] = MeshoptSimplifier.simplify(raw.I, raw.P, 3, target, 0.002);
  const [remap, count] = MeshoptEncoder.reorderMesh(idx, true, true);
  const P = new Float32Array(count * 3);
  for (let v = 0; v < remap.length; v++) if (remap[v] !== 0xffffffff) P.set(raw.P.subarray(v * 3, v * 3 + 3), remap[v] * 3);

  const lo = [0, 1, 2].map((k) => { let m = 1e9; for (let i = k; i < P.length; i += 3) m = min(m, P[i]); return m; });
  const hi = [0, 1, 2].map((k) => { let m = -1e9; for (let i = k; i < P.length; i += 3) m = max(m, P[i]); return m; });
  const mid = lo.map((l, k) => (l + hi[k]) / 2);
  const ext = max(...lo.map((l, k) => (hi[k] - l) / 2));
  const qp = new Int16Array(count * 4), qn = new Int16Array(count * 4), qc = new Uint8Array(count * 4);
  for (let v = 0; v < count; v++) {
    const p = [...P.subarray(v * 3, v * 3 + 3)];
    const n = grad(part.f, ...p, part.h * (part.soft ?? 0.35));
    for (let k = 0; k < 3; k++) {
      qp[v * 4 + k] = Math.round(((p[k] - mid[k]) / ext) * 32767);
      qn[v * 4 + k] = Math.round(n[k] * 32767);
    }
    if (part.color) {
      const c = part.color(...p), ao = occlusion(p, n, part.f === hairSdf ? hairSdf : capSdf);
      for (let k = 0; k < 3; k++) qc[v * 4 + k] = Math.round(255 * clamp(c[k] * ao ** part.tint[k]));
      qc[v * 4 + 3] = 255;
    }
  }
  const pmin = [32767, 32767, 32767], pmax = [-32767, -32767, -32767];
  for (let v = 0; v < count; v++) for (let k = 0; k < 3; k++) {
    pmin[k] = min(pmin[k], qp[v * 4 + k]); pmax[k] = max(pmax[k], qp[v * 4 + k]);
  }
  const attributes = {
    // min/max are written in normalized units, which is what three.js reads
    POSITION: push(qp, count, 5122, "VEC3", { normalized: true, min: pmin, max: pmax }, 34962, 8),
    NORMAL: push(qn, count, 5122, "VEC3", { normalized: true }, 34962, 8),
  };
  if (part.color) attributes.COLOR_0 = push(qc, count, 5121, "VEC4", { normalized: true }, 34962, 4);
  const small = count < 65535;
  const indices = push(small ? new Uint16Array(idx) : idx, idx.length, small ? 5123 : 5125, "SCALAR", {}, 34963);
  meshes.push({ name: part.name, primitives: [{ attributes, indices }] });
  nodes.push({ name: part.name, mesh: meshes.length - 1, translation: mid, scale: [ext, ext, ext] });
  console.log(part.name.padEnd(8), "verts", count, "tris", idx.length / 3, "err", err.toFixed(5));
}

const json = Buffer.from(JSON.stringify({
  asset: { version: "2.0", generator: "scripts/build-avatar.mjs" },
  extensionsUsed: ["KHR_mesh_quantization", "EXT_meshopt_compression"], extensionsRequired: ["KHR_mesh_quantization", "EXT_meshopt_compression"],
  scene: 0, scenes: [{ nodes: nodes.map((_, i) => i) }], nodes, meshes, accessors, bufferViews: views,
  buffers: [{ byteLength: offset }, { byteLength: rawOffset, extensions: { EXT_meshopt_compression: { fallback: true } } }],
}));
const jpad = Buffer.alloc((4 - (json.length % 4)) % 4, 0x20);
const u32 = (...v) => Buffer.from(new Uint32Array(v).buffer);
const out = Buffer.concat([
  u32(0x46546c67, 2, 12 + 8 + json.length + jpad.length + 8 + offset),
  u32(json.length + jpad.length, 0x4e4f534a), json, jpad, u32(offset, 0x004e4942), ...bin,
]);
writeFileSync(new URL("../public/models/avatar.glb", import.meta.url), out);
console.log((out.length / 1024).toFixed(0) + " KB, eye surface z " + march(headSdf, 0.49, 0.44).toFixed(3) + ", yaw " + atan2(...((g) => [g[0], g[2]])(grad(headSdf, 0.49, 0.44, march(headSdf, 0.49, 0.44), 0.05))).toFixed(2));

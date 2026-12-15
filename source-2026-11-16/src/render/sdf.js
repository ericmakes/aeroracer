// Signed-distance modelling for the machines: hulls are smooth unions of
// volumes (so every part fillets into its neighbour), with cut intakes and
// recesses, polygonised by surface nets. This is what makes them read as
// sculpted bodies instead of parts stuck together.
import * as THREE from 'three';

export const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
export const smax = (a, b, k) => -smin(-a, -b, k);
/** ellipsoid (iq's bound) */
export function ell(x, y, z, cx, cy, cz, rx, ry, rz) {
  const px = x - cx, py = y - cy, pz = z - cz;
  const k0 = Math.hypot(px / rx, py / ry, pz / rz), k1 = Math.hypot(px / (rx * rx), py / (ry * ry), pz / (rz * rz));
  return k1 > 1e-9 ? k0 * (k0 - 1) / k1 : -Math.min(rx, ry, rz);
}
export function cap(x, y, z, ax, ay, az, bx, by, bz, r) {
  const pax = x - ax, pay = y - ay, paz = z - az, bax = bx - ax, bay = by - ay, baz = bz - az;
  const h = Math.max(0, Math.min(1, (pax * bax + pay * bay + paz * baz) / (bax * bax + bay * bay + baz * baz)));
  return Math.hypot(pax - bax * h, pay - bay * h, paz - baz * h) - r;
}
/** capsule whose radius tapers from ra at a to rb at b */
export function cone(x, y, z, ax, ay, az, bx, by, bz, ra, rb) {
  const pax = x - ax, pay = y - ay, paz = z - az, bax = bx - ax, bay = by - ay, baz = bz - az;
  const h = Math.max(0, Math.min(1, (pax * bax + pay * bay + paz * baz) / (bax * bax + bay * bay + baz * baz)));
  return Math.hypot(pax - bax * h, pay - bay * h, paz - baz * h) - (ra + (rb - ra) * h);
}
export function box(x, y, z, cx, cy, cz, hx, hy, hz, r) {
  const qx = Math.abs(x - cx) - hx + r, qy = Math.abs(y - cy) - hy + r, qz = Math.abs(z - cz) - hz + r;
  return Math.hypot(Math.max(qx, 0), Math.max(qy, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qy, qz), 0) - r;
}

/**
 * Surface nets over [min,max] at cell size h. f(x,y,z) < 0 is inside.
 * paint(x,y,z,nx,ny,nz) -> [r,g,b] gives per-vertex colour.
 */
export function polygonise(f, min, max, h, paint) {
  const nx = Math.ceil((max[0] - min[0]) / h) + 1, ny = Math.ceil((max[1] - min[1]) / h) + 1, nz = Math.ceil((max[2] - min[2]) / h) + 1;
  const V = new Float32Array(nx * ny * nz);
  let i = 0;
  for (let z = 0; z < nz; z++) for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) V[i++] = f(min[0] + x * h, min[1] + y * h, min[2] + z * h);
  const at = (x, y, z) => V[(z * ny + y) * nx + x];
  const cellIdx = new Int32Array((nx - 1) * (ny - 1) * (nz - 1)).fill(-1), cix = (x, y, z) => (z * (ny - 1) + y) * (nx - 1) + x;
  const pos = [], idx = [];
  const C = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1]];
  const E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  const cv = new Float32Array(8);
  for (let z = 0; z < nz - 1; z++) for (let y = 0; y < ny - 1; y++) for (let x = 0; x < nx - 1; x++) {
    let mask = 0;
    for (let c = 0; c < 8; c++) { cv[c] = at(x + C[c][0], y + C[c][1], z + C[c][2]); if (cv[c] < 0) mask |= 1 << c; }
    if (mask === 0 || mask === 255) continue;
    let sx = 0, sy = 0, sz = 0, n = 0;
    for (const [a, b] of E) {
      const va = cv[a], vb = cv[b]; if ((va < 0) === (vb < 0)) continue;
      const t = va / (va - vb);
      sx += C[a][0] + (C[b][0] - C[a][0]) * t; sy += C[a][1] + (C[b][1] - C[a][1]) * t; sz += C[a][2] + (C[b][2] - C[a][2]) * t; n++;
    }
    cellIdx[cix(x, y, z)] = pos.length / 3;
    pos.push(min[0] + (x + sx / n) * h, min[1] + (y + sy / n) * h, min[2] + (z + sz / n) * h);
  }
  // one quad per sign-changing grid edge, joining the four cells around it
  const quad = (a, b, c, d, flip) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (flip) idx.push(a, c, b, a, d, c); else idx.push(a, b, c, a, c, d); };
  for (let z = 1; z < nz - 1; z++) for (let y = 1; y < ny - 1; y++) for (let x = 1; x < nx - 1; x++) {
    const v0 = at(x, y, z) < 0;
    if (v0 !== (at(x + 1, y, z) < 0)) quad(cellIdx[cix(x, y - 1, z - 1)], cellIdx[cix(x, y, z - 1)], cellIdx[cix(x, y, z)], cellIdx[cix(x, y - 1, z)], !v0);
    if (v0 !== (at(x, y + 1, z) < 0)) quad(cellIdx[cix(x - 1, y, z - 1)], cellIdx[cix(x - 1, y, z)], cellIdx[cix(x, y, z)], cellIdx[cix(x, y, z - 1)], !v0);
    if (v0 !== (at(x, y, z + 1) < 0)) quad(cellIdx[cix(x - 1, y - 1, z)], cellIdx[cix(x, y - 1, z)], cellIdx[cix(x, y, z)], cellIdx[cix(x - 1, y, z)], !v0);
  }
  const nV = pos.length / 3, nrm = new Float32Array(nV * 3), col = new Float32Array(nV * 3), uv = new Float32Array(nV * 2), e = h * 0.5;
  for (let v = 0; v < nV; v++) {
    let x = pos[v * 3], y = pos[v * 3 + 1], z = pos[v * 3 + 2];
    let gx = f(x + e, y, z) - f(x - e, y, z), gy = f(x, y + e, z) - f(x, y - e, z), gz = f(x, y, z + e) - f(x, y, z - e);
    const l = Math.hypot(gx, gy, gz) || 1; gx /= l; gy /= l; gz /= l;
    // pull the vertex onto the true surface: removes the faceting of plain surface nets
    const d = f(x, y, z); x -= gx * d; y -= gy * d; z -= gz * d; pos[v * 3] = x; pos[v * 3 + 1] = y; pos[v * 3 + 2] = z;
    nrm.set([gx, gy, gz], v * 3);
    const c = paint ? paint(x, y, z, gx, gy, gz) : [1, 1, 1]; col.set(c, v * 3);
    // planar UVs for the panel-line normal map: sides project from the side, decks from above
    uv.set([z * 0.42, (Math.abs(gy) > 0.62 ? x : y) * 0.42], v * 2);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nrm, 3));
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(idx);
  return g;
}

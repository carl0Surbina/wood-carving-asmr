/* Surface-nets mesher for one chunk of the log's signed-distance grid.
   Input block covers global samples [c0 - PAD, c0 + CS + PAD) on each axis (S = CS + 2*PAD).
   Owned edges start at samples [c0, c0 + CS); vertices live in cubes [c0 - 1, c0 + CS).
   Positions/normals are computed only from global data, so neighbouring chunks agree exactly (no seams).
   Normals: SDF gradient (central differences of the trilinear field). aAO: short SDF occlusion probe. */
self.onmessage = (e) => {
  const m = e.data, r = mesh(m);
  self.postMessage({ ci: m.ci, ver: m.ver, ms: r.ms, pos: r.pos, nor: r.nor, ao: r.ao, idx: r.idx, buf: m.data }, [r.pos.buffer, r.nor.buffer, r.ao.buffer, r.idx.buffer, m.data.buffer]);
};
function mesh({ data: F, S, PAD, CS, h, org, c0 }) {
  const t0 = performance.now();
  const SS = S * S, I = (x, y, z) => x + S * y + SS * z;
  const tri = (x, y, z) => {                 // trilinear sample in local sample coordinates
    let x0 = Math.floor(x), y0 = Math.floor(y), z0 = Math.floor(z);
    x0 = Math.max(0, Math.min(S - 2, x0)); y0 = Math.max(0, Math.min(S - 2, y0)); z0 = Math.max(0, Math.min(S - 2, z0));
    const fx = Math.min(1, Math.max(0, x - x0)), fy = Math.min(1, Math.max(0, y - y0)), fz = Math.min(1, Math.max(0, z - z0));
    const i = I(x0, y0, z0);
    const a = F[i] + (F[i + 1] - F[i]) * fx, b = F[i + S] + (F[i + S + 1] - F[i + S]) * fx;
    const c = F[i + SS] + (F[i + SS + 1] - F[i + SS]) * fx, d = F[i + SS + S] + (F[i + SS + S + 1] - F[i + SS + S]) * fx;
    const ab = a + (b - a) * fy, cd = c + (d - c) * fy; return ab + (cd - ab) * fz;
  };
  const NC = CS + 1, L0 = PAD - 1;             // cubes local [L0, L0 + NC)
  const vmap = new Int32Array(NC * NC * NC).fill(-1);
  const pos = [], nor = [], ao = [], idx = [];
  const v = new Float32Array(8);
  const EDGES = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  const CO = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1]];
  const ox = org[0] + (c0[0] - PAD) * h, oy = org[1] + (c0[1] - PAD) * h, oz = org[2] + (c0[2] - PAD) * h;
  for (let cz = 0; cz < NC; cz++) for (let cy = 0; cy < NC; cy++) for (let cx = 0; cx < NC; cx++) {
    const lx = L0 + cx, ly = L0 + cy, lz = L0 + cz; let mask = 0;
    for (let k = 0; k < 8; k++) { const o = CO[k]; v[k] = F[I(lx + o[0], ly + o[1], lz + o[2])]; if (v[k] < 0) mask |= 1 << k; }
    if (mask === 0 || mask === 255) continue;
    let sx = 0, sy = 0, sz = 0, n = 0;
    for (const [a, b] of EDGES) {
      const va = v[a], vb = v[b]; if ((va < 0) === (vb < 0)) continue;
      const t = va / (va - vb), A = CO[a], B = CO[b];
      sx += A[0] + (B[0] - A[0]) * t; sy += A[1] + (B[1] - A[1]) * t; sz += A[2] + (B[2] - A[2]) * t; n++;
    }
    const px = lx + sx / n, py = ly + sy / n, pz = lz + sz / n;
    let gx = tri(px + 1, py, pz) - tri(px - 1, py, pz), gy = tri(px, py + 1, pz) - tri(px, py - 1, pz), gz = tri(px, py, pz + 1) - tri(px, py, pz - 1);
    const gl = Math.hypot(gx, gy, gz) || 1; gx /= gl; gy /= gl; gz /= gl;
    // ambient occlusion: how much of a short probe along the normal is still inside / close to wood
    let occ = 0;
    for (const [k, w] of [[1.2, 0.55], [2.6, 0.35], [4.2, 0.25]]) { const s = tri(px + gx * k, py + gy * k, pz + gz * k) / h; occ += Math.max(0, k - s) / k * w; }
    vmap[cx + NC * (cy + NC * cz)] = pos.length / 3;
    pos.push(ox + px * h, oy + py * h, oz + pz * h); nor.push(gx, gy, gz); ao.push(Math.max(0.25, 1 - occ * 0.95));
  }
  const V = (cx, cy, cz) => (cx < 0 || cy < 0 || cz < 0 || cx >= NC || cy >= NC || cz >= NC) ? -1 : vmap[cx + NC * (cy + NC * cz)];
  for (let z = PAD; z < PAD + CS; z++) for (let y = PAD; y < PAD + CS; y++) for (let x = PAD; x < PAD + CS; x++) {
    const v0 = F[I(x, y, z)], in0 = v0 < 0;
    const cx = x - L0, cy = y - L0, cz = z - L0;
    // x-edge: cubes (x, y-1..y, z-1..z); plane order y,z
    if (in0 !== (F[I(x + 1, y, z)] < 0)) quad(V(cx, cy - 1, cz - 1), V(cx, cy, cz - 1), V(cx, cy, cz), V(cx, cy - 1, cz), in0);
    // y-edge: cubes (x-1..x, y, z-1..z); plane order z,x
    if (in0 !== (F[I(x, y + 1, z)] < 0)) quad(V(cx - 1, cy, cz - 1), V(cx - 1, cy, cz), V(cx, cy, cz), V(cx, cy, cz - 1), in0);
    // z-edge: cubes (x-1..x, y-1..y, z); plane order x,y
    if (in0 !== (F[I(x, y, z + 1)] < 0)) quad(V(cx - 1, cy - 1, cz), V(cx, cy - 1, cz), V(cx, cy, cz), V(cx - 1, cy, cz), in0);
  }
  function quad(a, b, c, d, fwd) {
    if (a < 0 || b < 0 || c < 0 || d < 0) return;
    if (fwd) idx.push(a, b, c, a, c, d); else idx.push(a, c, b, a, d, c);
  }
  return { pos: new Float32Array(pos), nor: new Float32Array(nor), ao: new Float32Array(ao), idx: new Uint32Array(idx), ms: performance.now() - t0 };
}

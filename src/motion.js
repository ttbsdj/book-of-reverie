export const clamp = (n, a, b) => Math.max(a, Math.min(n, b));
export const mix = (a, b, t) => a + (b - a) * t;
export const smooth = t => (t = clamp(t, 0, 1), t * t * (3 - 2 * t));
export const range = (t, a, b) => smooth((t-a)/(b-a));
export const damp = (a, b, rate, dt) => mix(a, b, 1 - Math.exp(-rate * dt));
export function seeded(seed) {
  return () => {
    seed = Math.imul(1664525, seed) + 1013904223 | 0;
    return (seed >>> 0) / 4294967296;
  };
}

// 水平面上的圆形角色，沿家具和墙面自然滑动。子步进避免低帧率穿过薄障碍。
export const RADIUS = .234;
export function move(p, dx, dz, world, doorOpen) {
  const n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / .095));
  const r = RADIUS;
  const { limits: [mx, mz], blocks, gate } = world;
  for (let i = 0; i < n; i++) {
    p.x += dx/n; p.z += dz/n;
    for (let pass = 0; pass < 3; pass++) {
      p.x = clamp(p.x, -mx + r, mx - r);
      const insideGate = gate && doorOpen && Math.abs(p.x - gate.x) < gate.half - r;
      p.z = clamp(p.z, -mz + (insideGate ? -.36 : r), mz - r);
      for (const b of blocks) {
        if(b.disabled)continue;
        let ax = p.x - b.x, az = p.z - b.z;
        if (!b.r) {
          ax -= clamp(ax, -b.w, b.w);
          az -= clamp(az, -b.d, b.d);
        }
        const margin = r + (b.r || 0);
        const d2 = ax*ax + az*az;
        if (d2 < margin*margin && d2 > 1e-12) {
          const m = margin / Math.sqrt(d2) - 1;
          p.x += ax*m;
          p.z += az*m;
        }
      }
      world.constrain?.(p);
    }
  }
  return !!(gate && doorOpen && p.z < -mz + .055 && Math.abs(p.x - gate.x) < gate.half - r);
}

export function walkVector(yaw, right, forward) {
  const len = Math.max(1, Math.hypot(right, forward));
  return [(right*Math.cos(yaw) - forward*Math.sin(yaw))/len,
          (-forward*Math.cos(yaw) - right*Math.sin(yaw))/len];
}

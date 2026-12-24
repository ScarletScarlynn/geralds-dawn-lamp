export const LAMP_POSITIONS = [
  { x: 0.15, y: 0.2 },
  { x: 0.85, y: 0.25 },
  { x: 0.25, y: 0.6 },
  { x: 0.75, y: 0.65 },
  { x: 0.5, y: 0.85 },
  { x: 0.1, y: 0.85 },
  { x: 0.9, y: 0.8 },
  { x: 0.5, y: 0.15 }
];

export function createGerald() {
  return { x: 0.5, y: 0.55, vx: 0, vy: 0, angle: 0, angularVelocity: 0, radius: 0.05 };
}

export function nudge(state, dx, dy) {
  return { ...state, vx: state.vx + dx, vy: state.vy + dy };
}

export function step(state, dt, timeSec) {
  dt = Math.max(0, Math.min(dt, 0.05));
  let { x, y, vx, vy, angle, angularVelocity, radius } = state;
  x += vx * dt;
  y += vy * dt;
  const velocityDamping = Math.pow(0.92, dt * 60);
  vx *= velocityDamping;
  vy *= velocityDamping;
  const sway = Math.sin(timeSec * 2.7) * 0.04;
  const angleDamping = Math.pow(0.88, dt * 60);
  angle += (sway - angle) * dt * 2 + angularVelocity * dt;
  angularVelocity *= angleDamping;
  const r = radius || 0.05;
  if (x < r) { x = r; vx = Math.abs(vx) * 0.5; }
  if (x > 1 - r) { x = 1 - r; vx = -Math.abs(vx) * 0.5; }
  if (y < r) { y = r; vy = Math.abs(vy) * 0.5; }
  if (y > 1 - r) { y = 1 - r; vy = -Math.abs(vy) * 0.5; }
  return { x, y, vx, vy, angle, angularVelocity, radius };
}

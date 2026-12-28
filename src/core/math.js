export const TAU = Math.PI * 2;
export const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
export const lerp = (a, b, t) => a + (b - a) * t;
export const inverseLerp = (a, b, value) => a === b ? 0 : (value - a) / (b - a);
export const mapRange = (value, inMin, inMax, outMin, outMax) => lerp(outMin, outMax, inverseLerp(inMin, inMax, value));
export const damp = (current, target, smoothing, dtMs) => lerp(current, target, 1 - Math.exp(-Math.max(0, smoothing) * Math.max(0, dtMs) / 1000));
export const smoothstep = (edge0, edge1, value) => {
  const t = clamp(inverseLerp(edge0, edge1, value), 0, 1);
  return t * t * (3 - 2 * t);
};
export const wrap = (value, min, max) => {
  const range = max - min;
  return range <= 0 ? min : ((((value - min) % range) + range) % range) + min;
};
export const randomRange = (min, max, random = Math.random) => min + (max - min) * random();
export const randomInt = (min, max, random = Math.random) => Math.floor(randomRange(min, max + 1, random));
export const distance = (ax, ay, bx, by) => Math.hypot(bx - ax, by - ay);
export const normalize = (x, y) => {
  const length = Math.hypot(x, y) || 1;
  return { x: x / length, y: y / length, length };
};
export const moveTowards = (current, target, maxDelta) => {
  const delta = target - current;
  if (Math.abs(delta) <= maxDelta) return target;
  return current + Math.sign(delta) * maxDelta;
};
export const approachAngle = (current, target, maxDelta) => {
  let delta = ((target - current + Math.PI) % TAU + TAU) % TAU - Math.PI;
  delta = clamp(delta, -maxDelta, maxDelta);
  return current + delta;
};
export const seededRandom = (seed = 1) => {
  let state = (Number(seed) >>> 0) || 1;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
};

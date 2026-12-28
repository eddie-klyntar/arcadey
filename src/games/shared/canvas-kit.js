export function roundedRect(ctx, x, y, w, h, radius = 8) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
}
export function fillText(ctx, value, x, y, size = 14, color = "#ffffff", align = "center", weight = 700) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.font = weight + " " + size + "px system-ui, sans-serif";
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.fillText(String(value), x, y);
  ctx.restore();
}
export function clear(ctx, W, H, color = "#101827") {
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, W, H);
}
export function circle(ctx, x, y, radius, color, stroke = null, lineWidth = 1) {
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
}
export function randomInt(min, max, random = Math.random) {
  return Math.floor(min + random() * (max - min + 1));
}
export function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

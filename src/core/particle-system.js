import { clamp, randomRange } from "./math.js";

export class ParticleSystem {
  constructor({ maxParticles = 1600, random = Math.random } = {}) {
    this.maxParticles = maxParticles;
    this.random = random;
    this.particles = [];
  }

  emit(x, y, options = {}) {
    const count = Math.max(0, Math.min(300, Math.floor(options.count ?? 12)));
    const speed = options.speed ?? 150;
    const spread = options.spread ?? Math.PI * 2;
    const angle = options.angle ?? 0;
    const colors = Array.isArray(options.colors) && options.colors.length ? options.colors : [options.color || "#ffffff"];
    for (let i = 0; i < count; i += 1) {
      const direction = angle + randomRange(-spread / 2, spread / 2, this.random);
      const velocity = randomRange(speed * 0.35, speed, this.random);
      const life = randomRange(options.lifeMin ?? 260, options.lifeMax ?? 620, this.random);
      this.particles.push({
        x, y,
        vx: Math.cos(direction) * velocity,
        vy: Math.sin(direction) * velocity,
        life, maxLife: life,
        size: randomRange(options.sizeMin ?? 2, options.sizeMax ?? 5, this.random),
        color: colors[Math.floor(this.random() * colors.length)],
        gravity: options.gravity ?? 260,
        drag: options.drag ?? 0.985,
        rotation: this.random() * Math.PI * 2,
        spin: randomRange(-5, 5, this.random),
        shape: options.shape || "circle"
      });
    }
    if (this.particles.length > this.maxParticles) {
      this.particles.splice(0, this.particles.length - this.maxParticles);
    }
    return this.particles.length;
  }

  burst(x, y, colors, count = 24, options = {}) {
    return this.emit(x, y, { ...options, colors, count, spread: Math.PI * 2 });
  }

  trail(x, y, color = "#ffffff", options = {}) {
    return this.emit(x, y, { count: options.count ?? 2, colors: [color], speed: options.speed ?? 28, spread: Math.PI, lifeMin: 120, lifeMax: 240, gravity: options.gravity ?? 0, sizeMin: 1.5, sizeMax: 3, ...options });
  }

  update(dtMs) {
    const dt = Math.max(0, Number(dtMs) || 0) / 1000;
    for (let i = this.particles.length - 1; i >= 0; i -= 1) {
      const p = this.particles[i];
      p.life -= dtMs;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      p.vx *= Math.pow(p.drag, dt * 60);
      p.vy = p.vy * Math.pow(p.drag, dt * 60) + p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rotation += p.spin * dt;
    }
  }

  draw(ctx) {
    if (!ctx || !this.particles.length) return;
    ctx.save();
    for (const p of this.particles) {
      const alpha = clamp(p.life / p.maxLife, 0, 1);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.translate(p.x, p.y);
      if (p.shape === "square") {
        ctx.rotate(p.rotation);
        ctx.fillRect(-p.size, -p.size, p.size * 2, p.size * 2);
        ctx.rotate(-p.rotation);
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, p.size * (0.55 + alpha * 0.45), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.translate(-p.x, -p.y);
    }
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  clear() {
    this.particles.length = 0;
  }

  get size() {
    return this.particles.length;
  }
}

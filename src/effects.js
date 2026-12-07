export class Effects {
  constructor(limit = 160) {
    this.limit = limit;
    this.particles = [];
  }

  burst(x, y, color = "#f1d58d", count = 12) {
    for (let i = 0; i < count && this.particles.length < this.limit; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 35 + Math.random() * 75;
      this.particles.push({
        x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
        life: 0.35 + Math.random() * 0.45, size: 2 + Math.random() * 3, color
      });
    }
  }

  update(deltaTime) {
    for (const particle of this.particles) {
      particle.life -= deltaTime;
      particle.x += particle.vx * deltaTime;
      particle.y += particle.vy * deltaTime;
      particle.vy += 45 * deltaTime;
    }
    this.particles = this.particles.filter((particle) => particle.life > 0);
  }

  render(renderer) {
    for (const particle of this.particles) {
      renderer.circle(particle.x, particle.y, particle.size,
        particle.color, null);
    }
  }
}

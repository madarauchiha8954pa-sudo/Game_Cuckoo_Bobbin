import { Pendulum } from "./pendulum.js";

export class Player {
  constructor() {
    this.pendulum = new Pendulum(480, 95, 215);
    this.x = 480;
    this.y = 310;
  }

  update(deltaTime, input) {
    this.pendulum.update(deltaTime, input);
    const bob = this.pendulum.bobPosition;
    this.x = Math.max(70, Math.min(890, bob.x));
    this.y = Math.max(150, Math.min(390, bob.y));
  }

  resolveCircleCollision(obstacle, obstacleRadius, playerRadius = 24) {
    const pendulum = this.pendulum;
    const combinedRadius = playerRadius + obstacleRadius;
    const distanceToObstacle = (angle) => {
      const x = pendulum.anchorX + Math.sin(angle) * pendulum.length;
      const y = pendulum.anchorY + Math.cos(angle) * pendulum.length;
      return Math.hypot(x - obstacle.x, y - obstacle.y);
    };

    if (distanceToObstacle(pendulum.angle) >= combinedRadius) return false;

    let resolvedAngle = null;
    for (let offset = 0.005; offset <= pendulum.maxAngle - pendulum.minAngle; offset += 0.005) {
      const candidates = [
        pendulum.angle - offset,
        pendulum.angle + offset
      ];
      for (const candidate of candidates) {
        if (candidate < pendulum.minAngle || candidate > pendulum.maxAngle) continue;
        if (distanceToObstacle(candidate) >= combinedRadius + 0.5) {
          resolvedAngle = candidate;
          break;
        }
      }
      if (resolvedAngle !== null) break;
    }

    if (resolvedAngle === null) return false;

    const normalX = this.x - obstacle.x;
    const normalY = this.y - obstacle.y;
    const tangentX = Math.cos(pendulum.angle) * pendulum.length;
    const tangentY = -Math.sin(pendulum.angle) * pendulum.length;
    if ((tangentX * pendulum.angularVelocity * normalX) +
      (tangentY * pendulum.angularVelocity * normalY) < 0) {
      pendulum.angularVelocity *= -0.55;
    }

    pendulum.angle = resolvedAngle;
    const resolvedPosition = pendulum.bobPosition;
    this.x = resolvedPosition.x;
    this.y = resolvedPosition.y;
    return true;
  }

  render(renderer) {
    const p = this.pendulum;
    renderer.line([
      { x: p.anchorX, y: p.anchorY },
      { x: this.x, y: this.y }
    ], "#b18b54", 3);
    renderer.sprite((ctx) => {
      ctx.fillStyle = "#caa35e";
      ctx.beginPath();
      ctx.moveTo(-18, -24);
      ctx.lineTo(18, -24);
      ctx.lineTo(14, 23);
      ctx.lineTo(-14, 23);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#f1d58d";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = "#38220f";
      ctx.beginPath();
      ctx.arc(0, 0, 7, 0, Math.PI * 2);
      ctx.fill();
    }, this.x, this.y);
  }
}

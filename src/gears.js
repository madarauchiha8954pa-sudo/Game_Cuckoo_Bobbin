export class GearPlatforms {
  constructor() {
    this.platforms = [
      { x: 365, y: 220, radius: 54, angle: 0, speed: 0.38, direction: 1 },
      { x: 595, y: 220, radius: 54, angle: 0, speed: 0.52, direction: -1 },
      { x: 480, y: 330, radius: 48, angle: 0, speed: 0.28, direction: 1 }
    ];
  }

  update(deltaTime) {
    for (const gear of this.platforms) gear.angle += gear.speed * gear.direction * deltaTime;
  }

  resolvePlayerCollision(player) {
    let collided = false;
    for (const gear of this.platforms) {
      if (player.resolveCircleCollision(gear, gear.radius * 0.86)) collided = true;
    }
    return collided;
  }

  render(renderer) {
    for (const gear of this.platforms) {
      renderer.sprite((ctx) => {
        ctx.fillStyle = "#806238";
        ctx.strokeStyle = "#dfbd70";
        ctx.lineWidth = 4;
        ctx.beginPath();
        for (let i = 0; i < 24; i++) {
          const a = i / 24 * Math.PI * 2;
          const r = i % 2 === 0 ? gear.radius : gear.radius * 0.82;
          const x = Math.cos(a) * r;
          const y = Math.sin(a) * r;
          i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 0, gear.radius * 0.42, 0, Math.PI * 2);
        ctx.fillStyle = "#291a0e";
        ctx.fill();
      }, gear.x, gear.y, gear.angle);
    }
  }
}

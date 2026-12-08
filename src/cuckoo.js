export class CuckooWeights {
  constructor(count, ropeAnchorY = 60) {
    this.ropeAnchorY = ropeAnchorY;
    this.weights = Array.from({ length: count }, (_, index) => ({
      x: 200 + index * 280,
      y: 180,
      baseY: 355 + (index % 2) * 5,
      radius: 27,
      speed: 0.65 + index * 0.22,
      phase: index * 1.7,
      direction: index % 2 ? -1 : 1
    }));
  }

  update(deltaTime) {
    for (const weight of this.weights) {
      weight.phase += weight.speed * deltaTime * weight.direction;
      weight.x = 150 + ((weight.phase * 95) % 660 + 660) % 660;
      weight.y = weight.baseY + Math.sin(weight.phase * 1.8) * 15;
    }
  }

  render(renderer) {
    for (const weight of this.weights) {
      renderer.line([
        { x: weight.x, y: this.ropeAnchorY },
        { x: weight.x, y: weight.y - 16 }
      ], "#9b8159", 3);
      renderer.sprite((ctx) => {
        ctx.fillStyle = "#9e6c3a";
        ctx.strokeStyle = "#d1ae70";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-18, -18);
        ctx.quadraticCurveTo(0, -30, 18, -18);
        ctx.lineTo(14, 22);
        ctx.quadraticCurveTo(0, 32, -14, 22);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, -12, 5, 0, Math.PI * 2);
        ctx.fillStyle = "#f4dda2";
        ctx.fill();
      }, weight.x, weight.y);
    }
  }
}

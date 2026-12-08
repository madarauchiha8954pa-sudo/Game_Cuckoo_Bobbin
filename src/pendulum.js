export class Pendulum {
  constructor(anchorX, anchorY, length = 150) {
    this.anchorX = anchorX;
    this.anchorY = anchorY;
    this.length = length;
    this.angle = 0.15;
    this.angularVelocity = 0;
    this.minAngle = -1.05;
    this.maxAngle = 1.05;
  }

  update(deltaTime, input) {
    const gravity = -4.1;
    const acceleration = gravity * Math.sin(this.angle);
    this.angularVelocity += acceleration * deltaTime;
    this.angularVelocity *= Math.pow(0.992, deltaTime * 60);

    if (input.down("KeyA", "ArrowLeft")) this.angularVelocity -= 1.7 * deltaTime;
    if (input.down("KeyD", "ArrowRight")) this.angularVelocity += 1.7 * deltaTime;
    if (input.down("KeyW", "ArrowUp")) this.angularVelocity -= 0.8 * deltaTime;
    if (input.down("KeyS", "ArrowDown")) this.angularVelocity += 0.8 * deltaTime;

    this.angle += this.angularVelocity * deltaTime;
    this.angle = Math.max(this.minAngle, Math.min(this.maxAngle, this.angle));
  }

  get bobPosition() {
    return {
      x: this.anchorX + Math.sin(this.angle) * this.length,
      y: this.anchorY + Math.cos(this.angle) * this.length
    };
  }
}

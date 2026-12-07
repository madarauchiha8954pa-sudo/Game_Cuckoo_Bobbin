export class Game {
  constructor(canvas, ui) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.ui = ui;
    this.lastTime = 0;
  }

  start() {
    requestAnimationFrame((time) => this.loop(time));
  }

  loop(time) {
    const deltaTime = Math.min((time - this.lastTime) / 1000 || 0, 0.033);
    this.lastTime = time;
    this.update(deltaTime);
    this.render();
    requestAnimationFrame((nextTime) => this.loop(nextTime));
  }

  update(_deltaTime) {}

  render() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
  }
}

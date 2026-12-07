import { Renderer } from "./renderer.js";
import { Input } from "./input.js";
import { StateManager, GameState } from "./state.js";

export class Game {
  constructor(canvas, ui) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.ui = ui;
    this.lastTime = 0;
    this.renderer = new Renderer(canvas);
    this.input = new Input();
    this.states = new StateManager();
    this.levelIndex = 0;
    this.timeRemaining = 90;
    this.threadRemaining = 100;
    this.combo = 0;
    this.seamProgress = 0;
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
    this.renderer.clear();
    const ctx = this.ctx;
    const gradient = ctx.createLinearGradient(0, 0, 0, this.canvas.height);
    gradient.addColorStop(0, "#24150f");
    gradient.addColorStop(1, "#080606");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
  }
}

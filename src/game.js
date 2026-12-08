import { Renderer } from "./renderer.js";
import { Input } from "./input.js";
import { StateManager, GameState } from "./state.js";
import { LEVELS } from "./levels.js";
import { Player } from "./player.js";
import { Bobbin } from "./bobbin.js";
import { ThreadSystem } from "./thread.js";
import { CuckooWeights } from "./cuckoo.js";
import { AudioEngine } from "./audio.js";
import { GearPlatforms } from "./gears.js";
import { Progress } from "./progress.js";
import { Effects } from "./effects.js";

export class Game {
  static WIND_RANGE = 164;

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
    this.failureReason = "";
    this.combo = 0;
    this.seamProgress = 0;
    this.collisionCooldown = 0;
    this.player = new Player();
    this.bobbin = new Bobbin();
    this.thread = new ThreadSystem(LEVELS[this.levelIndex].thread);
    this.patternIndex = 0;
    this.patternStep = 0;
    this.score = 0;
    this.feedback = "";
    this.tutorialStep = 0;
    this.cuckooWeights = new CuckooWeights(0);
    this.audio = new AudioEngine();
    this.gearPlatforms = new GearPlatforms();
    this.transferReady = false;
    this.progress = new Progress();
    this.menuMode = null;
    this.tickCooldown = 0;
    this.effects = new Effects();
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

  update(deltaTime) {
    const click = this.input.clicks[0];
    this.effects.update(deltaTime);
    if (this.input.consume("KeyM")) this.audio.setMuted(!this.audio.muted);
    if (this.states.state === GameState.MENU) {
      if (this.input.consume("Digit1")) this.levelIndex = 0;
      if (this.input.consume("Digit2") && this.progress.isUnlocked(1)) this.levelIndex = 1;
      if (this.input.consume("Digit3") && this.progress.isUnlocked(2)) this.levelIndex = 2;
      if (this.input.consume("Enter")) {
        this.audio.unlock();
        this.states.setForStart(GameState.INTRO);
      }
      if (click) {
        this.audio.unlock();
        if (this.hit(click, 210, 390, 170, 54)) this.levelIndex = 0;
        if (this.hit(click, 395, 390, 170, 54) && this.progress.isUnlocked(1)) this.levelIndex = 1;
        if (this.hit(click, 580, 390, 170, 54) && this.progress.isUnlocked(2)) this.levelIndex = 2;
        if (this.hit(click, 380, 460, 200, 48)) this.states.setForStart(GameState.INTRO);
      }
    } else if (this.states.state === GameState.INTRO) {
      const advance = this.input.consume("Enter") || (click && this.hit(click, 380, 450, 200, 48));
      if (advance) {
        if (this.levelIndex === 0 && this.tutorialStep < 3) this.tutorialStep++;
        else {
          this.startLevel();
          this.states.setForStart(GameState.PLAYING);
        }
      }
    } else if (this.states.state === GameState.PLAYING) {
      if (this.input.consume("Escape") || this.input.consume("KeyP")) {
        this.states.transition(GameState.PAUSED);
      } else {
        this.player.update(deltaTime, this.input);
        this.bobbin.update(deltaTime);
        this.collisionCooldown = Math.max(0, this.collisionCooldown - deltaTime);
        if (LEVELS[this.levelIndex].weightsEnabled) {
          this.cuckooWeights.update(deltaTime);
          for (const weight of this.cuckooWeights.weights) {
            if (this.player.resolveCircleCollision(weight, weight.radius) && this.collisionCooldown <= 0) {
              this.collisionCooldown = 1.2;
              this.combo = 0;
              this.feedback = "Cuckoo collision";
              this.audio.error();
            }
          }
          if (LEVELS[this.levelIndex].gearsEnabled) {
            this.gearPlatforms.update(deltaTime);
            if (this.gearPlatforms.resolvePlayerCollision(this.player) && this.collisionCooldown <= 0) {
              this.collisionCooldown = 1.2;
              this.combo = 0;
              this.feedback = "Gear interference";
              this.audio.error();
            }
          }
        }
        this.thread.setRoute([
          { x: this.player.x, y: this.player.y },
          this.bobbin.node(this.bobbin.selected)
        ]);
        this.thread.release(deltaTime * 0.4);
        if (this.input.consume("KeyE") || this.input.consume("Space")) {
          const nearest = this.bobbin.nodes.reduce((best, node) =>
            Math.hypot(this.player.x - node.x, this.player.y - node.y) <
            Math.hypot(this.player.x - best.x, this.player.y - best.y) ? node : best
          );
          if (Math.hypot(this.player.x - nearest.x, this.player.y - nearest.y) <= Game.WIND_RANGE) {
            this.bobbin.select(nearest.id);
            this.registerWinding(nearest.id);
          } else {
            this.feedback = `Swing closer to node ${nearest.id}`;
          }
        }
        if (this.levelIndex === 2 && this.input.consume("KeyT")) {
          if (this.thread.consume(2.2, 1.25)) {
            this.thread.tension = Math.min(1, this.thread.tension + 0.12);
            this.transferReady = true;
            this.feedback = "Thread transferred";
            this.score += 60;
            this.audio.success(this.combo + 1);
          } else {
            this.feedback = "Not enough thread to transfer";
            this.audio.error();
          }
        }
        this.threadRemaining = (this.thread.remaining / this.thread.capacity) * 100;
        this.timeRemaining -= deltaTime;
        this.tickCooldown -= deltaTime;
        if (this.timeRemaining <= 15 && this.tickCooldown <= 0) {
          this.tickCooldown = 1;
          this.audio.tone(280, 0.05, 0.03);
        }
        if (this.states.state === GameState.PLAYING && this.timeRemaining <= 0) {
          this.failureReason = "Time ran out";
          this.states.setForStart(GameState.GAME_OVER);
        } else if (this.states.state === GameState.PLAYING && this.thread.remaining <= 0) {
          this.failureReason = "Thread spool empty";
          this.states.setForStart(GameState.GAME_OVER);
        }
      }
    } else if (this.states.state === GameState.PAUSED) {
      if (this.input.consume("Enter") || (click && this.hit(click, 380, 330, 200, 44))) {
        this.states.transition(GameState.PLAYING);
      } else if (click && this.hit(click, 380, 380, 200, 44)) {
        this.startLevel();
        this.states.transition(GameState.PLAYING);
      } else if (click && this.hit(click, 380, 430, 200, 44)) {
        this.states.transition(GameState.MENU);
      }
    } else if (this.states.state === GameState.COMPLETED) {
      if (this.input.consume("Enter") || (click && this.hit(click, 380, 350, 200, 44))) {
        this.states.setForStart(GameState.MENU);
      } else if (click && this.hit(click, 380, 400, 200, 44)) {
        this.startLevel();
        this.states.setForStart(GameState.PLAYING);
      }
    } else if (this.states.state === GameState.GAME_OVER) {
      if (this.input.consume("Enter") || (click && this.hit(click, 380, 350, 200, 44))) {
        this.startLevel();
        this.states.setForStart(GameState.PLAYING);
      }
      else if (click && this.hit(click, 380, 400, 200, 44)) this.states.setForStart(GameState.MENU);
    }
    this.input.endFrame();
  }

  render() {
    this.renderer.clear();
    const ctx = this.ctx;
    if (this.levelIndex === 0) this.drawAttic();
    else if (this.levelIndex === 1) this.drawClockwork();
    else this.drawGrandClockwork();

    if (this.states.state === GameState.MENU) this.drawMenu();
    else if (this.states.state === GameState.INTRO) this.drawIntroduction();
    else if (this.states.state === GameState.PLAYING) {
      this.player.render(this.renderer);
      const foregroundNode = this.levelIndex === 2 ? "B" : null;
      this.bobbin.render(this.renderer, foregroundNode);
      this.thread.render(this.renderer);
      if (LEVELS[this.levelIndex].gearsEnabled) {
        this.gearPlatforms.render(this.renderer);
      }
      this.effects.render(this.renderer);
      if (LEVELS[this.levelIndex].weightsEnabled) {
        this.cuckooWeights.render(this.renderer);
      }
      if (foregroundNode) this.bobbin.renderNode(this.renderer, foregroundNode);
      this.drawHud();
    } else if (this.states.state === GameState.PAUSED) this.drawPause();
    else if (this.states.state === GameState.COMPLETED) this.drawCompletion();
    else if (this.states.state === GameState.GAME_OVER) this.drawGameOver();
  }

  startLevel() {
    const level = LEVELS[this.levelIndex];
    this.bobbin.configure(level.nodeCount || 2);
    this.timeRemaining = level.time;
    this.threadRemaining = level.thread;
    this.failureReason = "";
    this.thread = new ThreadSystem(level.thread);
    this.cuckooWeights = new CuckooWeights(level.weightCount, level.ropeAnchorY);
    this.patternIndex = 0;
    this.patternStep = 0;
    this.score = 0;
    this.combo = 0;
    this.seamProgress = 0;
    this.transferReady = false;
  }

  registerWinding(id) {
    const pattern = LEVELS[this.levelIndex].patterns[this.patternIndex];
    if (this.levelIndex === 2 && id === "C" && !this.transferReady) {
      this.patternStep = 0;
      const penaltyPaid = this.thread.consume(6.5, 1.8);
      this.combo = 0;
      this.score = Math.max(0, this.score - 120);
      this.feedback = penaltyPaid ? "Transfer required" : "Transfer required; thread too low for penalty";
      this.audio.error();
      return;
    }
    if (pattern[this.patternStep] === id) {
      if (!this.thread.consume(1.4)) {
        this.failureReason = "Not enough thread to wind";
        this.feedback = this.failureReason;
        this.states.setForStart(GameState.GAME_OVER);
        this.audio.error();
        return;
      }
      this.patternStep++;
      if (this.levelIndex === 2 && id === "C") this.transferReady = false;
      this.combo++;
      const tier = 1 + Math.floor(this.combo / 4) * 0.25;
      this.timeRemaining += 1.2 * tier;
      this.score += Math.round(100 * tier);
      this.feedback = "Clean pass";
      this.audio.success(this.combo);
      this.effects.burst(this.player.x, this.player.y, "#f1d58d", 8);
      if (this.patternStep === pattern.length) {
        this.patternIndex = (this.patternIndex + 1) % LEVELS[this.levelIndex].patterns.length;
        this.patternStep = 0;
        this.score += 500;
        this.timeRemaining += 3;
        this.seamProgress++;
        this.feedback = "Seam complete";
        this.effects.burst(480, 330, "#eac46f", 28);
        if (this.seamProgress >= LEVELS[this.levelIndex].seamGoal) {
          this.states.setForStart(GameState.COMPLETED);
          this.saveProgress();
        }
      }
    } else {
      this.patternStep = 0;
      const penaltyPaid = this.thread.consume(5.5, 1.8);
      this.score = Math.max(0, this.score - 75);
      this.combo = 0;
      this.feedback = penaltyPaid ? "Tension spoiled" : "Tension spoiled; thread too low for penalty";
      this.audio.error();
    }
  }

  saveProgress() {
    this.progress.complete(this.levelIndex, this.score);
  }

  drawAttic() {
    const ctx = this.ctx;
    const gradient = ctx.createLinearGradient(0, 0, 0, this.canvas.height);
    gradient.addColorStop(0, "#321e13");
    gradient.addColorStop(0.65, "#1a100b");
    gradient.addColorStop(1, "#0b0806");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    ctx.fillStyle = "#24150f";
    ctx.fillRect(0, 60, 960, 390);
    ctx.strokeStyle = "#70472b";
    ctx.lineWidth = 6;
    for (let x = 30; x < 960; x += 150) {
      ctx.beginPath();
      ctx.moveTo(x, 70);
      ctx.lineTo(x - 25, 450);
      ctx.stroke();
    }
    this.drawBench();
    this.drawAmbientGears();
  }

  drawClockwork() {
    const ctx = this.ctx;
    const gradient = ctx.createLinearGradient(0, 0, 0, 540);
    gradient.addColorStop(0, "#20182a");
    gradient.addColorStop(1, "#09080b");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 960, 540);
    ctx.fillStyle = "#17101c";
    ctx.fillRect(0, 55, 960, 395);
    ctx.strokeStyle = "#5d5268";
    ctx.lineWidth = 5;
    for (let x = 60; x < 960; x += 210) {
      ctx.beginPath();
      ctx.moveTo(x, 60);
      ctx.lineTo(x + 80, 450);
      ctx.stroke();
    }
    this.drawBench();
    this.drawAmbientGears();
  }

  drawGrandClockwork() {
    const ctx = this.ctx;
    const gradient = ctx.createLinearGradient(0, 0, 960, 540);
    gradient.addColorStop(0, "#38240e");
    gradient.addColorStop(0.5, "#17100b");
    gradient.addColorStop(1, "#090704");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 960, 540);

    ctx.fillStyle = "#24170e";
    ctx.beginPath();
    ctx.moveTo(330, 405);
    ctx.lineTo(330, 80);
    ctx.quadraticCurveTo(480, 25, 630, 80);
    ctx.lineTo(630, 405);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#a57a3f";
    ctx.lineWidth = 8;
    ctx.stroke();

    ctx.fillStyle = "#c69a50";
    ctx.beginPath();
    ctx.arc(480, 190, 78, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#1b130c";
    ctx.beginPath();
    ctx.arc(480, 190, 64, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#d9b766";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(480, 190, 64, 0, Math.PI * 2);
    ctx.stroke();

    const time = performance.now() / 1000;
    const hourAngle = time * 0.08;
    ctx.save();
    ctx.translate(480, 190);
    ctx.rotate(hourAngle);
    ctx.strokeStyle = "#d8bd78";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -48);
    ctx.stroke();
    ctx.restore();

    this.drawGear(365, 105, 48, time * 0.25);
    this.drawGear(595, 105, 48, time * -0.28);
    this.drawGear(760, 330, 64, time * 0.18);
    this.drawGear(180, 320, 58, time * -0.16);
    this.drawBench();
  }

  drawBench() {
    const ctx = this.ctx;
    ctx.fillStyle = "#2d190d";
    ctx.fillRect(0, 420, 960, 120);
    ctx.fillStyle = "#70462a";
    ctx.fillRect(0, 410, 960, 18);
    ctx.strokeStyle = "#a77a48";
    ctx.lineWidth = 3;
    ctx.strokeRect(18, 428, 924, 76);
  }

  drawAmbientGears() {
    const time = performance.now() / 1000;
    [[90, 105, 42], [820, 145, 58], [720, 370, 34], [190, 350, 28]].forEach(([x, y, r], index) => {
      this.drawGear(x, y, r, time * (index % 2 ? -0.28 : 0.28));
    });
  }

  drawGear(x, y, radius, angle) {
    const ctx = this.ctx;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.fillStyle = "#9a7040";
    ctx.strokeStyle = "#d3ad65";
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const r = i % 2 === 0 ? radius : radius * 0.78;
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.32, 0, Math.PI * 2);
    ctx.fillStyle = "#24150f";
    ctx.fill();
    ctx.restore();
  }

  drawMenu() {
    this.renderer.text("CUCKOO BOBBIN", 480, 150, 62, "#f2cb78", "center");
    this.renderer.text("1 Attic   2 Unsynchronized   3 Grand Clockwork", 480, 220, 22, "#e8d8b6", "center");
    const locked = [
      this.progress.isUnlocked(1) ? null : "2 Clock",
      this.progress.isUnlocked(2) ? null : "3 Grand"
    ].filter(Boolean);
    this.renderer.text(locked.length ? `Locked: ${locked.join("  |  ")}` : "All levels unlocked",
      480, 252, 16, "#b89d70", "center");
    this.renderer.text("A / D move  -  W / S swing  -  E wind", 480, 302, 18, "#b89d70", "center");
    this.renderer.text("Press Enter to open the selected clock", 480, 332, 18, "#b89d70", "center");
    this.drawButton("1 Attic", 210, 390, 170, 54);
    this.drawButton("2 Clock", 395, 390, 170, 54);
    this.drawButton("3 Grand", 580, 390, 170, 54);
    this.drawButton("Play", 380, 460, 200, 48);
  }

  drawIntroduction() {
    const level = LEVELS[this.levelIndex];
    this.renderer.text(level.name, 480, 210, 44, "#f2cb78", "center");
    if (this.levelIndex === 0) {
      const lessons = [
        "Use A / D or Arrow Keys to swing the bobbin",
        "Move close to node A or B, then press E",
        "Follow the bracketed seam pattern; clean passes extend time"
      ];
      this.renderer.text(`Tutorial ${this.tutorialStep + 1} / 4`, 480, 258, 18, "#b89d70", "center");
      if (this.tutorialStep < 3) {
        this.renderer.text(lessons[this.tutorialStep], 480, 292, 22, "#e8d8b6", "center");
        this.renderer.text("Press Enter", 480, 340, 18, "#b89d70", "center");
      } else {
        this.renderer.text("Thread is limited. Mistakes consume extra thread.", 480, 292, 22, "#e8d8b6", "center");
        this.renderer.text("Press Enter to begin winding", 480, 340, 18, "#b89d70", "center");
      }
    } else if (this.levelIndex === 1) {
      this.renderer.text("Unsynchronized weights are active", 480, 280, 22, "#e8d8b6", "center");
      this.renderer.text("Press Enter to begin", 480, 330, 18, "#b89d70", "center");
    } else {
      this.renderer.text("Three nodes, rotating gears and thread transfer", 480, 280, 22, "#e8d8b6", "center");
      this.renderer.text("Press Enter to begin", 480, 330, 18, "#b89d70", "center");
      this.renderer.text("Press T to transfer thread", 480, 355, 16, "#b89d70", "center");
    }
    this.drawButton("Continue", 380, 450, 200, 48);
  }

  drawPause() {
    this.renderer.text("PAUSED", 480, 250, 44, "#f2cb78", "center");
    this.renderer.text("Press Enter to resume", 480, 300, 20, "#e8d8b6", "center");
    this.drawButton("Resume", 380, 330, 200, 44);
    this.drawButton("Restart", 380, 380, 200, 44);
    this.drawButton("Main Menu", 380, 430, 200, 44);
  }

  drawHud() {
    this.renderer.text(`Thread ${Math.max(0, Math.round(this.threadRemaining))}%`, 24, 32, 18);
    this.renderer.text(`Time ${Math.max(0, Math.ceil(this.timeRemaining))}`, 936, 32, 18, "#f7dea5", "right");
    const pattern = LEVELS[this.levelIndex].patterns[this.patternIndex];
    this.renderer.text(`Seam: ${pattern.map((id, i) => i === this.patternStep ? `[${id}]` : id).join("  ")}`,
      480, 32, 18, "#f7dea5", "center");
    const tier = 1 + Math.floor(this.combo / 4) * 0.25;
    this.renderer.text(`Combo ${this.combo}  x${tier.toFixed(2)}`, 24, 62, 16, "#e8c978");
    this.renderer.text(this.audio.muted ? "Sound muted (M)" : "Sound on (M)", 936, 92, 14, "#b89d70", "right");
    if (this.levelIndex === 2) {
      this.renderer.text(this.transferReady ? "Transfer ready" : "Transfer needed for C", 936, 62, 16,
        this.transferReady ? "#f1d58d" : "#d99a62", "right");
    }
    this.renderer.text(this.feedback, 480, 390, 20, "#f1d58d", "center");
  }

  drawCompletion() {
    this.renderer.text("THREAD COMPLETE", 480, 210, 48, "#f2cb78", "center");
    this.renderer.text(`Score ${this.score}`, 480, 270, 26, "#e8d8b6", "center");
    this.renderer.text("Press Enter to return", 480, 320, 20, "#b89d70", "center");
    this.drawButton("Continue", 380, 350, 200, 44);
    this.drawButton("Replay", 380, 400, 200, 44);
  }

  drawGameOver() {
    this.renderer.text("THE CLOCK HAS STOPPED", 480, 210, 42, "#d7b66f", "center");
    this.renderer.text(this.failureReason || "The clockwork has stopped", 480, 255, 20, "#e8d8b6", "center");
    this.renderer.text(`Score ${this.score}`, 480, 290, 26, "#e8d8b6", "center");
    this.renderer.text("Press Enter to return", 480, 320, 20, "#b89d70", "center");
    this.drawButton("Retry", 380, 350, 200, 44);
    this.drawButton("Main Menu", 380, 400, 200, 44);
  }

  hit(point, x, y, width, height) {
    return point.x >= x && point.x <= x + width && point.y >= y && point.y <= y + height;
  }

  drawButton(label, x, y, width, height) {
    const ctx = this.ctx;
    ctx.save();
    ctx.fillStyle = "rgba(46, 31, 18, 0.92)";
    ctx.strokeStyle = "#d1ad68";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(x, y, width, height, 8);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    this.renderer.text(label, x + width / 2, y + height / 2, 18, "#f3dea9", "center");
  }
}

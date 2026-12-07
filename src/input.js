export class Input {
  constructor() {
    this.keys = new Set();
    this.pressed = new Set();
    this.clicks = [];
    window.addEventListener("mousedown", (event) => {
      const canvas = event.target.closest?.("canvas");
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      this.clicks.push({
        x: (event.clientX - rect.left) * canvas.width / rect.width,
        y: (event.clientY - rect.top) * canvas.height / rect.height
      });
    });
    window.addEventListener("keydown", (event) => {
      if (!this.keys.has(event.code)) this.pressed.add(event.code);
      this.keys.add(event.code);
      if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Space"].includes(event.code)) {
        event.preventDefault();
      }
    });
    window.addEventListener("keyup", (event) => this.keys.delete(event.code));
  }

  down(...codes) {
    return codes.some((code) => this.keys.has(code));
  }

  consume(code) {
    if (!this.pressed.has(code)) return false;
    this.pressed.delete(code);
    return true;
  }

  endFrame() {
    this.pressed.clear();
    this.clicks.length = 0;
  }
}

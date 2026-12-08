export class ThreadSystem {
  constructor(capacity) {
    this.capacity = capacity;
    this.remaining = capacity;
    this.tension = 0;
    this.route = [];
  }

  canConsume(amount, tensionMultiplier = 1) {
    const cost = amount * tensionMultiplier;
    return Number.isFinite(cost) && cost >= 0 && cost <= this.remaining;
  }

  consume(amount, tensionMultiplier = 1) {
    if (!this.canConsume(amount, tensionMultiplier)) return false;
    const cost = amount * tensionMultiplier;
    this.remaining = Math.max(0, this.remaining - cost);
    this.tension = Math.max(0, Math.min(1, this.tension + 0.08 * tensionMultiplier));
    return true;
  }

  release(amount = 0.12) {
    this.tension = Math.max(0, this.tension - amount);
  }

  setRoute(points) {
    this.route = points.map((point) => ({ x: point.x, y: point.y }));
  }

  render(renderer) {
    renderer.line(this.route, this.tension > 0.75 ? "#d99a62" : "#d8c29a", 3);
  }
}

export class Bobbin {
  constructor() {
    this.nodes = [
      { id: "A", x: 300, y: 345, active: true, pulse: 0 },
      { id: "B", x: 660, y: 345, active: false, pulse: 0 }
    ];
    this.selected = "A";
  }

  update(deltaTime) {
    for (const node of this.nodes) {
      node.active = node.id === this.selected;
      node.pulse = (node.pulse + deltaTime * 3) % (Math.PI * 2);
    }
  }

  select(id) {
    if (!this.nodes.some((node) => node.id === id)) return false;
    this.selected = id;
    return true;
  }

  node(id) {
    return this.nodes.find((node) => node.id === id);
  }

  render(renderer) {
    for (const node of this.nodes) {
      const halo = 10 + Math.sin(node.pulse) * 3;
      renderer.circle(node.x, node.y, 39 + halo * 0.18, "#24150f", node.active ? "#f1d58d" : "#806442", 4);
      renderer.circle(node.x, node.y, 24, "#9b7446", "#d7b66f", 3);
      renderer.sprite((ctx) => {
        ctx.fillStyle = node.active ? "#f2cf80" : "#b59a67";
        ctx.fillRect(-5, -28, 10, 56);
        ctx.beginPath();
        ctx.arc(0, -31, 8, 0, Math.PI * 2);
        ctx.fill();
      }, node.x, node.y);
      renderer.text(node.id, node.x, node.y + 58, 22, node.active ? "#ffe5a3" : "#bba978", "center");
    }
  }
}

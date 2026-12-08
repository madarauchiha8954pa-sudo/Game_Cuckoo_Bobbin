export class Bobbin {
  constructor() {
    this.elapsed = 0;
    this.nodes = [
      { id: "A", x: 300, y: 345, active: true, pulse: 0 },
      { id: "B", x: 660, y: 345, active: false, pulse: 0 }
    ];
    this.selected = "A";
  }

  configure(nodeCount) {
    if (nodeCount >= 3) {
      this.elapsed = 0;
      this.nodes = [
        { id: "A", x: 270, y: 350, active: true, pulse: 0 },
        { id: "B", x: 480, y: 325, baseY: 325, active: false, pulse: 0 },
        { id: "C", x: 690, y: 350, active: false, pulse: 0 }
      ];
    } else {
      this.elapsed = 0;
      this.nodes = [
        { id: "A", x: 300, y: 345, active: true, pulse: 0 },
        { id: "B", x: 660, y: 345, active: false, pulse: 0 }
      ];
    }
    this.selected = "A";
  }

  update(deltaTime) {
    this.elapsed += deltaTime;
    for (const node of this.nodes) {
      node.active = node.id === this.selected;
      node.pulse = (node.pulse + deltaTime * 3) % (Math.PI * 2);
      if (node.id === "B" && this.nodes.length >= 3) {
        node.y = node.baseY + 9 * (1 - Math.cos(this.elapsed * 1.1));
      }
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

  render(renderer, deferredNodeId = null) {
    if (this.nodes.length > 2) {
      renderer.line([this.nodes[0], this.nodes[1], this.nodes[2]], "#c7a96d", 2);
    } else {
      renderer.line([this.nodes[0], this.nodes[1]], "#c7a96d", 2);
    }
    for (const node of this.nodes) {
      if (node.id !== deferredNodeId) this.renderNode(renderer, node);
    }
  }

  renderNode(renderer, nodeOrId) {
    const node = typeof nodeOrId === "string" ? this.node(nodeOrId) : nodeOrId;
    if (!node) return;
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

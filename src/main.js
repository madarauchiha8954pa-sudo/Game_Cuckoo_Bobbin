import { Game } from "./game.js";

const canvas = document.querySelector("#game");
const ui = document.querySelector("#ui");

try {
  const game = new Game(canvas, ui);
  game.start();
  window.cuckooBobbin = game;
} catch (error) {
  console.error("Cuckoo Bobbin failed to start", error);
  document.body.innerHTML = '<p style="color:#f5d79b;padding:2rem">The clockwork could not be started. Please refresh the page.</p>';
}

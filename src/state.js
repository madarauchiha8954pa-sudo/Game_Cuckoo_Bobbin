export const GameState = Object.freeze({
  MENU: "menu",
  INTRO: "intro",
  PLAYING: "playing",
  PAUSED: "paused",
  COMPLETED: "level_completed",
  GAME_OVER: "game_over"
});

export class StateManager {
  constructor() {
    this.state = GameState.MENU;
  }

  canTransition(next) {
    const allowed = {
      [GameState.MENU]: [GameState.INTRO],
      [GameState.INTRO]: [GameState.PLAYING],
      [GameState.PLAYING]: [GameState.PAUSED, GameState.COMPLETED, GameState.GAME_OVER],
      [GameState.PAUSED]: [GameState.PLAYING, GameState.MENU],
      [GameState.COMPLETED]: [GameState.INTRO, GameState.MENU],
      [GameState.GAME_OVER]: [GameState.INTRO, GameState.MENU]
    };
    return (allowed[this.state] || []).includes(next);
  }

  transition(next) {
    if (!this.canTransition(next)) {
      throw new Error(`Invalid state transition: ${this.state} -> ${next}`);
    }
    this.state = next;
  }

  setForStart(next) {
    if (!Object.values(GameState).includes(next)) throw new Error(`Unknown state: ${next}`);
    this.state = next;
  }
}

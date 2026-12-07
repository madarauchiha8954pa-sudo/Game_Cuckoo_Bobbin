export class Progress {
  constructor(storage = localStorage) {
    this.storage = storage;
    this.data = { unlockedLevel: 1, completed: [false, false, false], highScore: 0 };
    this.load();
  }

  load() {
    try {
      const saved = this.storage.getItem("cuckooBobbinProgress");
      if (!saved) return;
      const parsed = JSON.parse(saved);
      if (!parsed || typeof parsed !== "object") return;
      const unlocked = Number(parsed.unlockedLevel);
      if (Number.isInteger(unlocked) && unlocked >= 1 && unlocked <= 3) {
        this.data.unlockedLevel = unlocked;
      }
      if (Array.isArray(parsed.completed) && parsed.completed.length === 3) {
        this.data.completed = parsed.completed.map(Boolean);
      }
      if (Number.isFinite(parsed.highScore) && parsed.highScore >= 0) {
        this.data.highScore = parsed.highScore;
      }
    } catch (error) {
      console.warn("Saved progress could not be loaded", error);
      this.data = { unlockedLevel: 1, completed: [false, false, false], highScore: 0 };
    }
  }

  complete(levelIndex, score) {
    this.data.completed[levelIndex] = true;
    this.data.unlockedLevel = Math.max(this.data.unlockedLevel, Math.min(3, levelIndex + 2));
    this.data.highScore = Math.max(this.data.highScore, score);
    this.save();
  }

  isUnlocked(levelIndex) {
    return levelIndex + 1 <= this.data.unlockedLevel;
  }

  save() {
    try {
      this.storage.setItem("cuckooBobbinProgress", JSON.stringify(this.data));
    } catch (error) {
      console.warn("Progress could not be saved", error);
    }
  }
}

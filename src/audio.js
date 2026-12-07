export class AudioEngine {
  constructor() {
    this.context = null;
    this.volume = 1;
    this.muted = false;
    this.ambient = null;
    try {
      const saved = JSON.parse(localStorage.getItem("cuckooBobbinAudio") || "{}");
      if (Number.isFinite(saved.volume)) this.volume = Math.max(0, Math.min(1, saved.volume));
      this.muted = Boolean(saved.muted);
    } catch (_error) {}
  }

  unlock() {
    if (!this.context) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (AudioContext) this.context = new AudioContext();
    }
    if (this.context?.state === "suspended") this.context.resume();
    if (!this.ambient && this.context) this.startAmbient();
  }

  startAmbient() {
    const oscillator = this.context.createOscillator();
    const gain = this.context.createGain();
    oscillator.type = "sine";
    oscillator.frequency.value = 55;
    gain.gain.value = this.muted ? 0 : 0.018 * this.volume;
    oscillator.connect(gain).connect(this.context.destination);
    oscillator.start();
    this.ambient = { oscillator, gain };
  }

  setMuted(muted) {
    this.muted = muted;
    if (this.ambient) this.ambient.gain.gain.value = muted ? 0 : 0.018 * this.volume;
    this.save();
  }

  setVolume(volume) {
    this.volume = Math.max(0, Math.min(1, volume));
    if (this.ambient) this.ambient.gain.gain.value = this.muted ? 0 : 0.018 * this.volume;
    this.save();
  }

  save() {
    try {
      localStorage.setItem("cuckooBobbinAudio", JSON.stringify({
        volume: this.volume,
        muted: this.muted
      }));
    } catch (_error) {}
  }

  tone(frequency, duration = 0.08, volume = 0.08) {
    if (!this.context) return;
    const oscillator = this.context.createOscillator();
    const gain = this.context.createGain();
    oscillator.type = "triangle";
    oscillator.frequency.setValueAtTime(frequency, this.context.currentTime);
    gain.gain.setValueAtTime(this.muted ? 0 : volume * this.volume, this.context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.context.currentTime + duration);
    oscillator.connect(gain).connect(this.context.destination);
    oscillator.start();
    oscillator.stop(this.context.currentTime + duration);
  }

  success(combo) {
    this.tone(440 + combo * 35, 0.09, 0.07);
  }

  error() {
    this.tone(110, 0.16, 0.06);
  }
}

const WAVEFORMS = new Set(["sine", "triangle", "square", "sawtooth"]);

export class AudioManager {
  constructor({ enabled = true, masterVolume = 0.75 } = {}) {
    this.enabled = !!enabled;
    this.masterVolume = Math.max(0, Math.min(1, masterVolume));
    this.context = null;
    this.master = null;
    this.unlocked = false;
    this.handleUnlock = () => this.unlock();
    window.addEventListener("pointerdown", this.handleUnlock, { passive: true });
    window.addEventListener("keydown", this.handleUnlock);
  }

  ensureContext() {
    if (this.context) return this.context;
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;
    this.context = new AudioContextClass();
    this.master = this.context.createGain();
    this.master.gain.value = this.masterVolume;
    this.master.connect(this.context.destination);
    return this.context;
  }

  async unlock() {
    const context = this.ensureContext();
    if (!context) return false;
    try {
      if (context.state === "suspended") await context.resume();
      this.unlocked = context.state === "running";
      return this.unlocked;
    } catch (_) {
      return false;
    }
  }

  setEnabled(enabled) {
    this.enabled = !!enabled;
    if (this.master && this.context) {
      this.master.gain.setTargetAtTime(this.enabled ? this.masterVolume : 0, this.context.currentTime, 0.025);
    }
  }

  setVolume(volume) {
    this.masterVolume = Math.max(0, Math.min(1, Number(volume) || 0));
    if (this.master && this.context) {
      this.master.gain.setTargetAtTime(this.enabled ? this.masterVolume : 0, this.context.currentTime, 0.025);
    }
  }

  tone(frequency = 440, duration = 0.06, type = "sine", volume = 0.035, options = {}) {
    if (!this.enabled) return false;
    const context = this.ensureContext();
    if (!context || context.state !== "running") return false;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    const now = context.currentTime;
    const seconds = Math.max(0.008, Math.min(2, Number(duration) || 0.06));
    const wave = WAVEFORMS.has(type) ? type : "sine";
    oscillator.type = wave;
    oscillator.frequency.setValueAtTime(Math.max(20, Math.min(18000, Number(frequency) || 440)), now);
    if (Number.isFinite(options.slideTo)) {
      oscillator.frequency.exponentialRampToValueAtTime(Math.max(20, options.slideTo), now + seconds);
    }
    const peak = Math.max(0.0001, Math.min(1, (Number(volume) || 0.035) * this.masterVolume));
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(peak, now + Math.min(0.012, seconds * 0.25));
    gain.gain.exponentialRampToValueAtTime(0.0001, now + seconds);
    oscillator.connect(gain);
    gain.connect(this.master);
    oscillator.start(now);
    oscillator.stop(now + seconds + 0.01);
    oscillator.onended = () => {
      oscillator.disconnect();
      gain.disconnect();
    };
    return true;
  }

  noise(duration = 0.12, volume = 0.025, options = {}) {
    if (!this.enabled) return false;
    const context = this.ensureContext();
    if (!context || context.state !== "running") return false;
    const seconds = Math.max(0.02, Math.min(1, Number(duration) || 0.12));
    const frames = Math.max(1, Math.floor(context.sampleRate * seconds));
    const buffer = context.createBuffer(1, frames, context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < frames; i += 1) {
      const fade = 1 - i / frames;
      data[i] = (Math.random() * 2 - 1) * fade;
    }
    const source = context.createBufferSource();
    const gain = context.createGain();
    source.buffer = buffer;
    gain.gain.value = Math.max(0.0001, Math.min(1, volume * this.masterVolume));
    source.connect(gain);
    gain.connect(this.master);
    source.start();
    source.stop(context.currentTime + seconds);
    source.onended = () => {
      source.disconnect();
      gain.disconnect();
    };
    return true;
  }

  destroy() {
    window.removeEventListener("pointerdown", this.handleUnlock);
    window.removeEventListener("keydown", this.handleUnlock);
    if (this.context) this.context.close().catch(() => {});
    this.context = null;
    this.master = null;
  }
}

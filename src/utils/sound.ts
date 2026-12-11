class SoundEngine {
  private ctx: AudioContext | null = null;
  public enabled = true;

  private getContext(): AudioContext | null {
    if (!this.enabled) return null;
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.14,
    delay = 0,
    endFreq?: number
  ) {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq) {
      osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
    }

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playSnap() {
    this.playTone(520, 0.08, 'triangle', 0.14, 0, 760);
  }

  playDelete() {
    this.playTone(360, 0.1, 'sine', 0.12, 0, 200);
  }

  playStep() {
    this.playTone(340, 0.09, 'sine', 0.12, 0, 440);
  }

  playJump() {
    this.playTone(280, 0.18, 'triangle', 0.15, 0, 680);
  }

  playStar() {
    this.playTone(784, 0.12, 'sine', 0.14, 0);
    this.playTone(1046.5, 0.18, 'sine', 0.15, 0.09);
  }

  playFire() {
    this.playTone(180, 0.45, 'sawtooth', 0.12, 0, 560);
    this.playTone(320, 0.38, 'triangle', 0.14, 0.08, 140);
    this.playTone(520, 0.3, 'sawtooth', 0.09, 0.2, 220);
  }

  playElectric() {
    this.playTone(1100, 0.08, 'square', 0.09, 0, 1550);
    this.playTone(720, 0.09, 'square', 0.09, 0.07, 1420);
    this.playTone(1320, 0.11, 'sawtooth', 0.1, 0.15, 640);
    this.playTone(980, 0.18, 'square', 0.09, 0.24, 1760);
    this.playTone(440, 0.24, 'sawtooth', 0.08, 0.34, 220);
  }

  playSwift() {
    const notes = [659.25, 783.99, 987.77, 1318.5, 1567.98, 2093];
    notes.forEach((n, i) => {
      this.playTone(n, 0.16, 'triangle', 0.13, i * 0.055);
    });
  }

  playBonk() {
    this.playTone(190, 0.16, 'sawtooth', 0.12, 0, 110);
  }

  playWin() {
    const melody = [
      { f: 523.25, d: 0.12, t: 0 },
      { f: 659.25, d: 0.12, t: 0.11 },
      { f: 783.99, d: 0.12, t: 0.22 },
      { f: 1046.5, d: 0.32, t: 0.34 },
      { f: 783.99, d: 0.12, t: 0.56 },
      { f: 1046.5, d: 0.42, t: 0.68 },
    ];
    melody.forEach((m) => this.playTone(m.f, m.d, 'triangle', 0.16, m.t));
  }
}

export const sound = new SoundEngine();

class SoundEngine {
  private ctx: AudioContext | null = null;
  private gainNode: GainNode | null = null;
  private loopTimer: number | null = null;
  private isPlaying = false;
  private step = 0;
  private currentTrack = 0;

  private ensureContext() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
        this.gainNode = this.ctx.createGain();
        this.gainNode.gain.value = 0.2;
        this.gainNode.connect(this.ctx.destination);
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
  }

  public setVolume(volumePercent: number, muted: boolean) {
    if (!this.gainNode || !this.ctx) return;
    const target = muted ? 0 : Math.max(0, Math.min(1, volumePercent / 100)) * 0.28;
    this.gainNode.gain.setTargetAtTime(target, this.ctx.currentTime, 0.04);
  }

  public playClick(volumePercent: number, muted: boolean) {
    if (muted || volumePercent <= 0) return;
    try {
      this.ensureContext();
      if (!this.ctx || !this.gainNode) return;
      const osc = this.ctx.createOscillator();
      const env = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(520, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(220, this.ctx.currentTime + 0.035);
      env.gain.setValueAtTime(0.08 * (volumePercent / 100), this.ctx.currentTime);
      env.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.04);
      osc.connect(env);
      env.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.045);
    } catch {
      // Ignore autoplay errors
    }
  }

  public playChime(volumePercent: number, muted: boolean) {
    if (muted || volumePercent <= 0) return;
    try {
      this.ensureContext();
      if (!this.ctx) return;
      const notes = [523.25, 659.25, 783.99];
      notes.forEach((freq, idx) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const env = this.ctx.createGain();
        osc.type = 'triangle';
        const start = this.ctx.currentTime + idx * 0.1;
        osc.frequency.setValueAtTime(freq, start);
        env.gain.setValueAtTime(0.1 * (volumePercent / 100), start);
        env.gain.exponentialRampToValueAtTime(0.001, start + 0.35);
        osc.connect(env);
        env.connect(this.ctx.destination);
        osc.start(start);
        osc.stop(start + 0.36);
      });
    } catch {
      // Ignore autoplay errors
    }
  }

  public startTrack(trackIndex: number, volumePercent: number, muted: boolean) {
    this.stop();
    this.currentTrack = trackIndex;
    this.step = 0;
    this.isPlaying = true;
    this.ensureContext();
    this.setVolume(volumePercent, muted);

    const patterns: Array<{ tempoMs: number; notes: number[]; wave: OscillatorType }> = [
      { tempoMs: 280, notes: [261.63, 329.63, 392.0, 523.25, 392.0, 329.63, 293.66, 349.23], wave: 'triangle' },
      { tempoMs: 360, notes: [220.0, 261.63, 329.63, 293.66, 220.0, 392.0, 329.63, 246.94], wave: 'sine' },
      { tempoMs: 220, notes: [293.66, 349.23, 440.0, 587.33, 523.25, 440.0, 349.23, 392.0], wave: 'triangle' },
      { tempoMs: 420, notes: [196.0, 246.94, 293.66, 392.0, 329.63, 293.66, 246.94, 220.0], wave: 'sine' },
    ];

    const p = patterns[trackIndex % patterns.length];
    this.loopTimer = window.setInterval(() => {
      if (!this.isPlaying || !this.ctx || !this.gainNode) return;
      const freq = p.notes[this.step % p.notes.length];
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const env = this.ctx.createGain();
      osc.type = p.wave;
      osc.frequency.setValueAtTime(freq, now);
      env.gain.setValueAtTime(0.001, now);
      env.gain.linearRampToValueAtTime(0.75, now + 0.03);
      env.gain.exponentialRampToValueAtTime(0.001, now + p.tempoMs / 1000 - 0.02);
      osc.connect(env);
      env.connect(this.gainNode);
      osc.start(now);
      osc.stop(now + p.tempoMs / 1000);
      this.step++;
    }, p.tempoMs);
  }

  public stop() {
    this.isPlaying = false;
    if (this.loopTimer !== null) {
      window.clearInterval(this.loopTimer);
      this.loopTimer = null;
    }
  }

  public getTrack() {
    return this.currentTrack;
  }
}

export const soundEngine = new SoundEngine();

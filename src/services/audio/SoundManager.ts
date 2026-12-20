export type SoundKind = 'move' | 'capture' | 'check' | 'chaos' | 'victory';

const SOUND_FREQUENCIES: Readonly<Record<SoundKind, readonly [number, number]>> = {
  move: [320, 0.06],
  capture: [210, 0.09],
  check: [520, 0.12],
  chaos: [440, 0.14],
  victory: [660, 0.22],
};

/**
 * Lightweight Web Audio API sound synthesizer with safe no-op fallback in
 * environments without AudioContext (e.g., jsdom / reduced headless browsers).
 */
export class SoundManager {
  private muted = false;
  private audioContext: AudioContext | null = null;

  isMuted(): boolean {
    return this.muted;
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
  }

  play(kind: SoundKind): boolean {
    if (this.muted) return false;
    const AudioCtx =
      typeof window !== 'undefined' && 'AudioContext' in window ? window.AudioContext : undefined;
    if (!AudioCtx) return false;

    try {
      this.audioContext ??= new AudioCtx();
      const [frequency, duration] = SOUND_FREQUENCIES[kind];
      const oscillator = this.audioContext.createOscillator();
      const gain = this.audioContext.createGain();
      oscillator.type = kind === 'chaos' ? 'triangle' : 'sine';
      oscillator.frequency.setValueAtTime(frequency, this.audioContext.currentTime);
      gain.gain.setValueAtTime(0.06, this.audioContext.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + duration);
      oscillator.connect(gain);
      gain.connect(this.audioContext.destination);
      oscillator.start();
      oscillator.stop(this.audioContext.currentTime + duration);
      return true;
    } catch {
      return false;
    }
  }
}

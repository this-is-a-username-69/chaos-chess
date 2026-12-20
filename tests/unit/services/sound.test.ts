import { describe, expect, it } from 'vitest';
import { SoundManager } from '@/services/audio/SoundManager';

describe('SoundManager', () => {
  it('toggles mute state and safely no-ops without Web Audio API', () => {
    const sound = new SoundManager();
    expect(sound.isMuted()).toBe(false);
    expect(sound.play('move')).toBe(false);

    sound.setMuted(true);
    expect(sound.isMuted()).toBe(true);
    expect(sound.play('capture')).toBe(false);
  });
});

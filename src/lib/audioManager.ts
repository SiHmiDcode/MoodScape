import { Howl } from 'howler';
import type { AmbientSound } from '@/types';

const sources: Record<Exclude<AmbientSound, 'silence'>, string[]> = {
  rain: ['/sounds/rain.wav'],
  forest: ['/sounds/forest.wav'],
  ocean: ['/sounds/ocean.wav'],
  cosmic: ['/sounds/cosmic.wav'],
  fire: ['/sounds/fire.wav'],
};

const cache = new Map<AmbientSound, Howl>();
let muted = false;
let current: AmbientSound = 'silence';

function getHowl(soundKey: AmbientSound) {
  if (soundKey === 'silence') {
    return null;
  }

  const cached = cache.get(soundKey);
  if (cached) {
    return cached;
  }

  const howl = new Howl({
    src: sources[soundKey],
    loop: true,
    volume: 0,
    html5: true,
  });

  cache.set(soundKey, howl);
  return howl;
}

export function setMuted(nextMuted: boolean) {
  muted = nextMuted;
  if (muted) {
    for (const howl of cache.values()) {
      howl.mute(true);
    }
  } else {
    for (const howl of cache.values()) {
      howl.mute(false);
    }
  }
}

export function crossfadeTo(soundKey: AmbientSound, duration = 2000) {
  current = soundKey;

  for (const [key, howl] of cache.entries()) {
    if (key === soundKey) {
      continue;
    }

    const startVolume = howl.volume();
    howl.fade(startVolume, 0, duration);
    window.setTimeout(() => {
      howl.stop();
    }, duration + 120);
  }

  if (soundKey === 'silence' || muted) {
    return;
  }

  const target = getHowl(soundKey);
  if (!target) {
    return;
  }

  if (!target.playing()) {
    target.play();
  }
  target.volume(0);
  target.fade(0, 0.55, duration);
}

export function stopAllAudio(duration = 500) {
  for (const howl of cache.values()) {
    const startVolume = howl.volume();
    howl.fade(startVolume, 0, duration);
    window.setTimeout(() => {
      howl.stop();
    }, duration + 60);
  }
  current = 'silence';
}

export function getCurrentSound() {
  return current;
}

let audioContext = null;

export function ensureAudio() {
  try {
    if (!audioContext) {
      const AudioContextClass = globalThis.AudioContext || globalThis.webkitAudioContext;
      if (!AudioContextClass) return null;
      audioContext = new AudioContextClass();
    }
    if (audioContext.state === 'suspended') {
      audioContext.resume();
    }
    return audioContext;
  } catch {
    return null;
  }
}

function blip(ac, freq, start, duration, type = 'sine', volume = 0.15, endFreq) {
  const oscillator = ac.createOscillator();
  const gain = ac.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(freq, start);
  if (endFreq !== undefined) {
    oscillator.frequency.exponentialRampToValueAtTime(endFreq, start + duration);
  }
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  oscillator.connect(gain);
  gain.connect(ac.destination);
  oscillator.start(start);
  oscillator.stop(start + duration + 0.02);
}

export function playLampLight() {
  const ac = ensureAudio();
  if (!ac) return;
  const now = ac.currentTime;
  blip(ac, 660, now, 0.12, 'sine', 0.2, 880);
  blip(ac, 1320, now + 0.02, 0.10, 'sine', 0.08, 1760);
}

export function playWobbleBonk() {
  const ac = ensureAudio();
  if (!ac) return;
  const now = ac.currentTime;
  blip(ac, 220, now, 0.14, 'square', 0.22, 110);
  blip(ac, 160, now + 0.06, 0.10, 'triangle', 0.1, 80);
}

export function playSunrise() {
  const ac = ensureAudio();
  if (!ac) return;
  const now = ac.currentTime;
  blip(ac, 523.25, now, 0.4, 'sine', 0.18);
  blip(ac, 659.25, now + 0.18, 0.4, 'sine', 0.15);
  blip(ac, 783.99, now + 0.36, 0.7, 'sine', 0.18);
}

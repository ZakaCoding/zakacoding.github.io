const SOUND_PREFERENCE_KEY = 'zakacoding.chat.sound.v1';

let audioContext;

const getAudioContext = () => {
  if (typeof window === 'undefined') return null;
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return null;
  audioContext ||= new AudioContext();
  return audioContext;
};

export const readChatSoundEnabled = () => {
  try {
    return window.localStorage.getItem(SOUND_PREFERENCE_KEY) !== 'off';
  } catch {
    return true;
  }
};

export const saveChatSoundEnabled = (enabled) => {
  try {
    window.localStorage.setItem(SOUND_PREFERENCE_KEY, enabled ? 'on' : 'off');
  } catch {
    // Sound should remain usable when storage is blocked.
  }
};

// Call this from a user gesture so Safari/iOS can unlock the audio context.
export const primeChatSounds = () => {
  const context = getAudioContext();
  if (context?.state === 'suspended') context.resume().catch(() => {});
};

const playTone = ({ frequency, endFrequency, duration, type = 'sine', volume }) => {
  if (!readChatSoundEnabled()) return;
  const context = getAudioContext();
  if (!context || context.state !== 'running') return;

  const oscillator = context.createOscillator();
  const gain = context.createGain();
  const now = context.currentTime;

  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, now);
  oscillator.frequency.exponentialRampToValueAtTime(endFrequency, now + duration);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  oscillator.connect(gain);
  gain.connect(context.destination);
  oscillator.start(now);
  oscillator.stop(now + duration + 0.02);
};

export const playChatSound = (sound) => {
  if (sound === 'send') {
    playTone({ frequency: 520, endFrequency: 760, duration: 0.1, type: 'triangle', volume: 0.045 });
    return;
  }

  if (sound === 'receive') {
    playTone({ frequency: 660, endFrequency: 850, duration: 0.14, type: 'sine', volume: 0.035 });
  }
};

// The home sidebar's chat sounds, synthesised so no audio file ships: a short
// airy swoosh when a message leaves, and a soft two-note bell when one arrives.
const noiseBuffer = (context) => {
  const length = Math.floor(context.sampleRate * 0.3);
  const buffer = context.createBuffer(1, length, context.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) data[i] = Math.random() * 2 - 1;
  return buffer;
};

const playSwoosh = (context) => {
  const now = context.currentTime;
  const source = context.createBufferSource();
  source.buffer = noiseBuffer(context);
  const filter = context.createBiquadFilter();
  filter.type = 'bandpass';
  filter.Q.value = 1.4;
  filter.frequency.setValueAtTime(700, now);
  filter.frequency.exponentialRampToValueAtTime(4200, now + 0.2);
  const gain = context.createGain();
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.09, now + 0.05);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.26);
  source.connect(filter).connect(gain).connect(context.destination);
  source.start(now);
  source.stop(now + 0.3);
};

const playBell = (context, frequency, start, volume) => {
  // A sine with a quiet octave above it reads as a bell; both fade out.
  [[frequency, volume], [frequency * 2.01, volume * 0.18]].forEach(([pitch, level]) => {
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(pitch, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(level, start + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.42);
    oscillator.connect(gain).connect(context.destination);
    oscillator.start(start);
    oscillator.stop(start + 0.45);
  });
};

export const playMessageSound = (sound) => {
  if (!readChatSoundEnabled()) return;
  const context = getAudioContext();
  if (!context || context.state !== 'running') return;
  if (sound === 'send') playSwoosh(context);
  if (sound === 'receive') {
    const now = context.currentTime;
    playBell(context, 1046.5, now, 0.05); // C6
    playBell(context, 1568, now + 0.09, 0.045); // G6
  }
};

type Sound = 'button' | 'dial' | 'clock';

const sounds = {
  button: { notes: [335], interval: 0, duration: .024, volume: .037, wave: 'triangle', cooldown: 95 },
  clock: { notes: [470], interval: 0, duration: .016, volume: .015, wave: 'sine', cooldown: 42 },
  dial: { notes: [392, 330].map(note => note * 2 ** (-1 / 12)), interval: .48, duration: .022, volume: .011, wave: 'triangle', cooldown: 570 },
} satisfies Record<Sound, {
  notes: number[]; interval: number; duration: number; volume: number;
  wave: OscillatorType; cooldown: number;
}>;

let audio: AudioContext | undefined;
let output: GainNode | undefined;

export function setInteractionSoundEnabled(enabled: boolean) {
  if (enabled && !audio) {
    audio = new AudioContext();
    output = audio.createGain();
    output.connect(audio.destination);
  }
  if (!audio || !output) return;

  output.gain.setValueAtTime(enabled ? 1 : 0, audio.currentTime);
  if (enabled && audio.state !== 'running') void audio.resume().catch(() => {});
}
const lastPlayed: Partial<Record<Sound, number>> = {};

export function playInteractionSound(sound: Sound, pitch = 1) {
  if (audio?.state !== 'running' || !output || output.gain.value === 0) return;
  const context = audio;
  const destination = output;
  const effect = sounds[sound];
  const now = performance.now();
  if (now - (lastPlayed[sound] ?? -Infinity) < effect.cooldown) return;
  lastPlayed[sound] = now;

  effect.notes.forEach((frequency, index) => {
    const start = context.currentTime + index * effect.interval;
    const oscillator = context.createOscillator();
    const envelope = context.createGain();
    oscillator.type = effect.wave;
    oscillator.frequency.value = frequency * pitch;
    envelope.gain.setValueAtTime(.0001, start);
    envelope.gain.exponentialRampToValueAtTime(effect.volume, start + (sound === 'button' ? .004 : .001));
    envelope.gain.exponentialRampToValueAtTime(.0001, start + effect.duration);
    oscillator.connect(envelope);
    envelope.connect(destination);
    oscillator.start(start);
    oscillator.stop(start + effect.duration);
  });
}

export function listenForInteractionSounds() {
  const desktop = window.matchMedia('(min-width: 801px) and (hover: hover) and (pointer: fine)');
  if (!window.AudioContext) return;

  function hover(event: PointerEvent) {
    if (!desktop.matches || event.pointerType !== 'mouse' || !(event.target instanceof Element)) return;
    const button = event.target.closest('.button, .header-menu-toggle, .faq-question');
    const dial = event.target.closest('.team-experience');
    const target = button ?? dial;
    if (!target || target.matches(':disabled, [aria-disabled="true"]')) return;
    if (event.relatedTarget instanceof Node && target.contains(event.relatedTarget)) return;
    playInteractionSound(button ? 'button' : 'dial');
  }

  document.addEventListener('pointerover', hover, { passive: true });
  return () => {
    document.removeEventListener('pointerover', hover);
  };
}

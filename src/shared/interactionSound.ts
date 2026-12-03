type Sound = 'button' | 'press' | 'dial' | 'clock' | 'team-turn';

const sounds = {
  button: { notes: [335], interval: 0, duration: .024, volume: .037, wave: 'triangle', cooldown: 95 },
  press: { notes: [445], interval: 0, duration: .034, volume: .043, wave: 'triangle', cooldown: 65 },
  'team-turn': { notes: [465, 440, 415, 392], interval: .068, duration: .021, volume: .016, wave: 'sine', cooldown: 240 },
  clock: { notes: [470], interval: 0, duration: .016, volume: .015, wave: 'sine', cooldown: 42 },
  dial: { notes: [392, 330].map(note => note * 2 ** (-1 / 12)), interval: .48, duration: .022, volume: .011, wave: 'triangle', cooldown: 570 },
} satisfies Record<Sound, {
  notes: number[]; interval: number; duration: number; volume: number;
  wave: OscillatorType; cooldown: number;
}>;

let audio: AudioContext | undefined;
let output: GainNode | undefined;
let soundEnabled = false;
let ambient: { gain: GainNode; voices: AudioScheduledSourceNode[] } | undefined;

export function setInteractionSoundEnabled(enabled: boolean) {
  soundEnabled = enabled;
  if (enabled && (!audio || audio.state === 'closed')) {
    audio = new AudioContext();
    output = audio.createGain();
    output.connect(audio.destination);
    ambient = undefined;
  }
  if (!audio || !output) return;

  const context = audio;
  const now = context.currentTime;
  output.gain.value = enabled ? 1 : 0;

  if (enabled) {
    if (context.state !== 'running') void context.resume().catch(() => {});
    if (ambient) return;

    const gain = context.createGain();
    gain.gain.value = 0;
    gain.gain.setTargetAtTime(.007, now, 1.2);
    gain.connect(context.destination);

    const toneMix = context.createGain();
    toneMix.gain.value = .55;
    toneMix.connect(gain);

    const tones = [261.63, 392].map((frequency, index) => {
      const tone = context.createOscillator();
      tone.type = 'sine';
      tone.frequency.value = frequency;
      const level = context.createGain();
      level.gain.value = index === 0 ? .7 : .3;
      tone.connect(level);
      level.connect(toneMix);
      return tone;
    });

    const swell = context.createOscillator();
    swell.frequency.value = .11;
    const depth = context.createGain();
    depth.gain.value = .4;
    swell.connect(depth);
    depth.connect(toneMix.gain);

    const voices = [...tones, swell];
    voices.forEach(voice => voice.start());
    swell.onended = () => gain.disconnect();
    ambient = { gain, voices };
  } else if (ambient) {
    const { gain, voices } = ambient;
    ambient = undefined;
    gain.gain.setTargetAtTime(0, now, .16);
    voices.forEach(voice => voice.stop(now + .85));
  }
}
const lastPlayed: Partial<Record<Sound, number>> = {};

export function playInteractionSound(sound: Sound, pitch = 1) {
  if (!soundEnabled || audio?.state !== 'running' || !output) return;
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
    const volume = sound === 'team-turn' ? effect.volume * .65 ** index : effect.volume;
    envelope.gain.exponentialRampToValueAtTime(volume, start + (sound === 'button' ? .004 : .001));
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

  function press(event: MouseEvent) {
    if (!desktop.matches || !(event.target instanceof Element)) return;
    const control = event.target.closest('button, a[href], [role="button"], input[type="submit"]');
    if (!control || control.closest(':disabled, [aria-disabled="true"]')) return;
    playInteractionSound('press');
  }

  document.addEventListener('pointerover', hover, { passive: true });
  document.addEventListener('click', press, { capture: true });
  return () => {
    document.removeEventListener('pointerover', hover);
    document.removeEventListener('click', press, true);
  };
}

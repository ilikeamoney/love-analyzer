import * as Tone from 'tone';

export const CHORDS: Record<string, string[]> = {
  'C': ['C4', 'E4', 'G4'],
  'Dm': ['D4', 'F4', 'A4'],
  'Em': ['E4', 'G4', 'B4'],
  'F': ['F4', 'A4', 'C5'],
  'G': ['G4', 'B4', 'D5'],
  'Am': ['A4', 'C5', 'E5'],
  'Bdim': ['B4', 'D5', 'F5'],
  'C2': ['C5', 'E5', 'G5'],
};

export const CHORD_NAMES = Object.keys(CHORDS);

let synthL: Tone.PolySynth | null = null;
let synthR: Tone.PolySynth | null = null;
let filter: Tone.Filter | null = null;
let bitcrusher: Tone.BitCrusher | null = null;
let chorus: Tone.Chorus | null = null;
let reverb: Tone.Reverb | null = null;

export const initAudio = async () => {
  if (Tone.getContext().state !== 'running') {
    await Tone.start();
  }
  
  if (!filter) {
    // Create Lo-Fi effects chain
    filter = new Tone.Filter({
      type: "lowpass",
      frequency: 1200, // Roll off the high frequencies for a muffled sound
      rolloff: -24
    }).toDestination();

    bitcrusher = new Tone.BitCrusher(4).connect(filter); // Add some digital grit

    chorus = new Tone.Chorus({
      frequency: 1.5,
      delayTime: 3.5,
      depth: 0.7,
      feedback: 0.1,
      wet: 0.5
    }).connect(bitcrusher).start();

    reverb = new Tone.Reverb({
      decay: 4,
      preDelay: 0.1,
      wet: 0.4
    }).connect(chorus);
  }

  if (!synthL) {
    synthL = new Tone.PolySynth(Tone.Synth).connect(reverb || Tone.getDestination());
    synthL.set({
      oscillator: { type: 'sawtooth' }, // Sawtooth has more character for filtering
      envelope: { attack: 0.2, decay: 0.5, sustain: 0.4, release: 1.2 } // Slower attack for "swelling" feel
    });
  }
  
  if (!synthR) {
    synthR = new Tone.PolySynth(Tone.Synth).connect(reverb || Tone.getDestination());
    synthR.set({
      oscillator: { type: 'triangle' },
      envelope: { attack: 0.3, decay: 0.6, sustain: 0.3, release: 1.5 }
    });
  }
};

export const playChord = (chordName: string, hand: 'left' | 'right') => {
  const synth = hand === 'left' ? synthL : synthR;
  if (!synth) return;
  const notes = CHORDS[chordName];
  if (notes) {
    synth.triggerAttackRelease(notes, '2n');
  }
};

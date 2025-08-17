export type SequenceType = 'fibonacci' | 'primes' | 'lucas' | 'custom';
export default {}; // Adding a default export to ensure the module is properly recognized

export interface DrumSound {
  name: string;
  audioBuffer: AudioBuffer | null;
}

export interface DrumMapping {
  0: string; // kick
  1: string; // snare
  2: string; // hi-hat
  3: string; // clap
}

export interface BeatCell {
  active: boolean;
  instrument: string;
  value: number;
}
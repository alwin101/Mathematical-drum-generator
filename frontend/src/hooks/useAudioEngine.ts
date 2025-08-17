import { useState, useRef, useEffect, useCallback } from 'react';
import * as Tone from 'tone';

interface AudioBuffers {
  kick: AudioBuffer | null;
  snare: AudioBuffer | null;
  hihat: AudioBuffer | null;
  openHihat: AudioBuffer | null;
  clap: AudioBuffer | null;
  tom: AudioBuffer | null;
  ride: AudioBuffer | null;
  crash: AudioBuffer | null;
  rimshot: AudioBuffer | null;
}

interface UseAudioEngineResult {
  playBeat: () => void;
  stopBeat: () => void;
  exportMidi: () => void;
  exportWav: () => void;
}

const createKickSound = (ctx: BaseAudioContext): AudioBuffer => {
  const sampleRate = ctx.sampleRate;
  const buffer = ctx.createBuffer(1, sampleRate * 0.5, sampleRate);
  const data = buffer.getChannelData(0);

  // Kick drum: sine wave with a rapidly decaying pitch envelope
  for (let i = 0; i < buffer.length; i++) {
    const t = i / sampleRate;
    const frequency = 100 * Math.exp(-10 * t) + 30; // Pitch envelope from 100Hz to 30Hz
    const envelope = Math.exp(-4 * t); // Amplitude envelope
    data[i] = envelope * Math.sin(2 * Math.PI * frequency * t);
  }
  return buffer;
};

const createSnareSound = (ctx: BaseAudioContext): AudioBuffer => {
  const sampleRate = ctx.sampleRate;
  const buffer = ctx.createBuffer(1, sampleRate * 0.5, sampleRate);
  const data = buffer.getChannelData(0);

  // Snare drum: white noise with a short decay, and a sine wave for body
  for (let i = 0; i < buffer.length; i++) {
    const t = i / sampleRate;
    const noise = Math.random() * 2 - 1; // White noise
    const sine = Math.sin(2 * Math.PI * 200 * t); // Sine wave for body

    const noiseEnvelope = Math.exp(-8 * t); // Noise decay
    const sineEnvelope = Math.exp(-5 * t); // Sine decay

    data[i] = 0.7 * noiseEnvelope * noise + 0.3 * sineEnvelope * sine;
  }
  return buffer;
};

const createHiHatSound = (ctx: BaseAudioContext): AudioBuffer => {
  const sampleRate = ctx.sampleRate;
  const buffer = ctx.createBuffer(1, sampleRate * 0.5, sampleRate);
  const data = buffer.getChannelData(0);

  // Hi-hat: band-pass filtered white noise
  for (let i = 0; i < buffer.length; i++) {
    const t = i / sampleRate;
    const noise = Math.random() * 2 - 1;
    const envelope = Math.exp(-15 * t); // Short decay
    data[i] = envelope * noise;
  }
  return buffer;
};

const createOpenHiHatSound = (ctx: BaseAudioContext): AudioBuffer => {
  const sampleRate = ctx.sampleRate;
  const buffer = ctx.createBuffer(1, sampleRate * 0.8, sampleRate);
  const data = buffer.getChannelData(0);

  // Open Hi-hat: longer decay than closed hi-hat
  for (let i = 0; i < buffer.length; i++) {
    const t = i / sampleRate;
    const noise = Math.random() * 2 - 1;
    const envelope = Math.exp(-7 * t); // Longer decay
    data[i] = envelope * noise;
  }
  return buffer;
};

const createClapSound = (ctx: BaseAudioContext): AudioBuffer => {
  const sampleRate = ctx.sampleRate;
  const buffer = ctx.createBuffer(1, sampleRate * 0.6, sampleRate);
  const data = buffer.getChannelData(0);

  // Clap: short bursts of white noise
  const burstDuration = 0.01; // seconds
  const burstInterval = 0.02; // seconds
  const numBursts = 3;

  for (let i = 0; i < buffer.length; i++) {
    const t = i / sampleRate;
    let value = 0;
    for (let b = 0; b < numBursts; b++) {
      const burstStartTime = b * burstInterval;
      const burstEndTime = burstStartTime + burstDuration;
      if (t >= burstStartTime && t < burstEndTime) {
        value += (Math.random() * 2 - 1) * Math.exp(-(t - burstStartTime) * 100); // Fast decay for each burst
      }
    }
    const envelope = Math.exp(-5 * t); // Overall decay
    data[i] = value * envelope;
  }
  return buffer;
};

const createTomSound = (ctx: BaseAudioContext): AudioBuffer => {
  const sampleRate = ctx.sampleRate;
  const buffer = ctx.createBuffer(1, sampleRate * 0.6, sampleRate);
  const data = buffer.getChannelData(0);

  // Tom drum: sine wave with a decaying pitch envelope, lower frequency than kick
  for (let i = 0; i < buffer.length; i++) {
    const t = i / sampleRate;
    const frequency = 80 * Math.exp(-8 * t) + 40; // Pitch envelope from 80Hz to 40Hz
    const envelope = Math.exp(-3 * t); // Amplitude envelope
    data[i] = envelope * Math.sin(2 * Math.PI * frequency * t);
  }
  return buffer;
};

const createRideSound = (ctx: BaseAudioContext): AudioBuffer => {
  const sampleRate = ctx.sampleRate;
  const buffer = ctx.createBuffer(1, sampleRate * 1.5, sampleRate);
  const data = buffer.getChannelData(0);

  // Ride cymbal: metallic noise with a long decay
  for (let i = 0; i < buffer.length; i++) {
    const t = i / sampleRate;
    const noise = Math.random() * 2 - 1;
    const envelope = Math.exp(-2 * t); // Long decay
    data[i] = envelope * noise;
  }
  return buffer;
};

const createCrashSound = (ctx: BaseAudioContext): AudioBuffer => {
  const sampleRate = ctx.sampleRate;
  const buffer = ctx.createBuffer(1, sampleRate * 2, sampleRate);
  const data = buffer.getChannelData(0);

  // Crash cymbal: metallic noise with a very long decay
  for (let i = 0; i < buffer.length; i++) {
    const t = i / sampleRate;
    const noise = Math.random() * 2 - 1;
    const envelope = Math.exp(-1 * t); // Very long decay
    data[i] = envelope * noise;
  }
  return buffer;
};

const createRimshotSound = (ctx: BaseAudioContext): AudioBuffer => {
  const sampleRate = ctx.sampleRate;
  const buffer = ctx.createBuffer(1, sampleRate * 0.5, sampleRate);
  const data = buffer.getChannelData(0);

  // Rimshot: sharp attack with metallic resonance
  for (let i = 0; i < buffer.length; i++) {
    const t = i / sampleRate;

    // Sharp click
    const click = t < 0.002 ? Math.sin(2 * Math.PI * 4000 * t) : 0;

    // Metallic resonance
    const tone1 = Math.sin(2 * Math.PI * 900 * t);
    const tone2 = Math.sin(2 * Math.PI * 1800 * t);

    // Amplitude envelopes
    const clickEnv = Math.exp(-1000 * t);
    const toneEnv = Math.exp(-30 * t);

    data[i] = 0.7 * clickEnv * click + 0.3 * toneEnv * (tone1 + tone2);
  }

  return buffer;
};

export const useAudioEngine = (sequence: number[], bpm: number): UseAudioEngineResult => {
  const audioContextRef = useRef<AudioContext | null>(null);
  const audioBuffersRef = useRef<AudioBuffers>({ 
    kick: null, snare: null, hihat: null, openHihat: null, 
    clap: null, tom: null, ride: null, crash: null, rimshot: null 
  });
  const scheduledNotesRef = useRef<number[]>([]);
  const isPlayingRef = useRef<boolean>(false);
  const [isAudioContextReady, setIsAudioContextReady] = useState(false);

  const loadSamples = useCallback(async () => {
    if (!audioContextRef.current) return;
    const ctx = audioContextRef.current;

    try {
      audioBuffersRef.current = {
        kick: createKickSound(ctx),
        snare: createSnareSound(ctx),
        hihat: createHiHatSound(ctx),
        openHihat: createOpenHiHatSound(ctx),
        clap: createClapSound(ctx),
        tom: createTomSound(ctx),
        ride: createRideSound(ctx),
        crash: createCrashSound(ctx),
        rimshot: createRimshotSound(ctx),
      };
      console.log('All audio samples loaded and audioBuffersRef updated.');
    } catch (error) {
      console.error('Error loading audio samples:', error);
    }
  }, []);

  useEffect(() => {
    const initAudioContext = () => {
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
        console.log('AudioContext initialized:', audioContextRef.current.state);
      }
    };

    const resumeAudioContext = async () => {
      if (audioContextRef.current && audioContextRef.current.state === 'suspended') {
        try {
          await audioContextRef.current.resume();
          console.log('AudioContext resumed:', audioContextRef.current.state);
          setIsAudioContextReady(true);
          console.log('Calling loadSamples after context resumed.');
          loadSamples(); // Load samples only after context is ready
        } catch (error) {
          console.error('Error resuming AudioContext:', error);
        }
      } else if (audioContextRef.current && audioContextRef.current.state === 'running') {
        setIsAudioContextReady(true);
        console.log('Calling loadSamples because context is already running.');
        loadSamples(); // Load samples if context is already running
      }
    };

    initAudioContext();

    // Attempt to resume context on user interaction
    document.addEventListener('click', resumeAudioContext);
    document.addEventListener('keydown', resumeAudioContext);

    return () => {
      document.removeEventListener('click', resumeAudioContext);
      document.removeEventListener('keydown', resumeAudioContext);
      if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
        audioContextRef.current.close().then(() => {
          console.log('AudioContext closed');
        });
      }
    };
  }, [loadSamples]);

  const playSound = useCallback((instrument: keyof AudioBuffers, time: number) => {
    if (!audioContextRef.current || !isAudioContextReady) return null;

    const buffer = audioBuffersRef.current[instrument];
    if (!buffer) {
      console.warn(`Audio buffer for ${instrument} is not loaded.`);
      return null;
    }

    const source = audioContextRef.current.createBufferSource();
    source.buffer = buffer;
    source.connect(audioContextRef.current.destination);
    source.start(time);
    return source;
  }, [isAudioContextReady]);

  const getInstrumentForNumber = useCallback((num: number): keyof AudioBuffers => {
    // Map Fibonacci numbers or other numbers to instruments
    switch (num) {
      case 1: return 'kick';
      case 2: return 'snare';
      case 3: return 'hihat';
      case 5: return 'openHihat';
      case 8: return 'clap';
      case 13: return 'tom';
      case 21: return 'ride';
      case 34: return 'crash';
      case 55: return 'rimshot';
      default: return 'kick'; // Default to kick for unmapped numbers
    }
  }, []);

  // Play the beat sequence
  const playBeat = useCallback(() => {
    console.log('playBeat function called. Sequence:', sequence);
    if (!audioContextRef.current || !isAudioContextReady || sequence.length === 0) {
      console.warn('AudioContext not ready, or sequence is empty. Cannot play beat.');
      return;
    }

    // Ensure all audio buffers are loaded before attempting to play
    const allBuffersLoaded = Object.values(audioBuffersRef.current).every(buffer => buffer !== null);
    if (!allBuffersLoaded) {
      console.warn('Audio buffers not fully loaded. Cannot play beat.');
      return;
    }

    // Stop any currently playing sequence
    stopBeat();

    isPlayingRef.current = true;
    const ctx = audioContextRef.current;
    const startTime = ctx.currentTime;

    // Calculate the base beat duration (quarter note duration)
    const quarterNoteDuration = 60 / bpm;

    // Create a map of time signatures for each number in the sequence
    // Each number represents its own time signature (e.g., 2 = 2/4, 3 = 3/4)
    const timeSignatures = new Map<number, { numerator: number, denominator: number }>();

    sequence.forEach(num => {
      if (num <= 0) return; // Ensure only positive numbers are processed

      let denominator = 4; // Default to quarter note

      // For larger numbers, adjust the denominator to avoid cluttered rhythms
      if (num > 12) {
        denominator = 16; // Use 16th notes for complex meters
      } else if (num === 8) {
        denominator = 8; // Special case for 8/8
      } else if (num % 3 === 0) {
        denominator = 8; // Use 8th notes for triple meters
      }

      timeSignatures.set(num, { numerator: num, denominator });
    });

    // Ensure all beats are scheduled for playback
    sequence.forEach((num, index) => {
      if (num <= 0) return; // Skip invalid beats

      const instrument = getInstrumentForNumber(num);
      console.log('Scheduling instrument: ' + instrument + ' for number: ' + num);

      // Play the sound immediately at start time (parallel playback)
      const source = playSound(instrument, startTime);
      if (source) {
        scheduledNotesRef.current.push(setTimeout(() => {
          // This is just for visual feedback in the UI
          // The actual sound is scheduled by the audio context
        }, startTime * 1000) as unknown as number);
      } else {
        console.warn('Failed to schedule sound for instrument: ' + instrument + ' (number: ' + num + '). Buffer might be null.');
      }
    });

    // For parallel playback, use a single beat duration for loop timing
    // Use a fixed measure length (e.g., 4 quarter notes) for the loop interval
    const loopDuration = quarterNoteDuration * 4; // A full 4/4 measure

    // Schedule loop - wait for the longest beat to complete before repeating
    scheduledNotesRef.current.push(setTimeout(() => {
      if (isPlayingRef.current) {
        playBeat();
      }
    }, loopDuration * 1000) as unknown as number);
  }, [sequence, bpm, playSound]);

  // Stop the beat sequence
  const stopBeat = useCallback(() => {
    console.log('stopBeat function called');
    if (!audioContextRef.current || !isAudioContextReady) return;

    isPlayingRef.current = false;

    // Clear all scheduled timeouts
    scheduledNotesRef.current.forEach(id => clearTimeout(id));
    scheduledNotesRef.current = [];

    // If we had an audio context, cancel all scheduled sounds
    if (audioContextRef.current) {
      audioContextRef.current.resume().then(() => {
        if ('cancelScheduledValues' in audioContextRef.current!.destination) {
          // This is a simplified approach - in a real app you might need more sophisticated cleanup
        }
      });
    }
  }, []);

  const exportMidi = useCallback(() => {
    console.log('Export MIDI functionality not yet implemented.');
    // Implementation for MIDI export would go here
  }, []);

  const exportWav = useCallback(() => {
    console.log('Export WAV functionality not yet implemented.');
    // Implementation for WAV export would go here
    // This would involve rendering the audio context to an AudioBuffer and then encoding it to WAV
    if (!audioContextRef.current || !isAudioContextReady || sequence.length === 0) {
      console.error('AudioContext not ready or sequence is empty for WAV export.');
      return;
    }

    const offlineCtx = new OfflineAudioContext(1, audioContextRef.current.sampleRate * 10, audioContextRef.current.sampleRate); // 10 seconds for example

    // Re-create the entire playback logic in the offline context
    const tempAudioBuffers: AudioBuffers = {
      kick: createKickSound(offlineCtx),
      snare: createSnareSound(offlineCtx),
      hihat: createHiHatSound(offlineCtx),
      openHihat: createOpenHiHatSound(offlineCtx),
      clap: createClapSound(offlineCtx),
      tom: createTomSound(offlineCtx),
      ride: createRideSound(offlineCtx),
      crash: createCrashSound(offlineCtx),
      rimshot: createRimshotSound(offlineCtx),
    };

    const tempPlaySound = (instrument: keyof AudioBuffers, time: number) => {
      const buffer = tempAudioBuffers[instrument];
      if (!buffer) {
        console.warn(`Offline audio buffer for ${instrument} is not loaded.`);
        return null;
      }
      const source = offlineCtx.createBufferSource();
      source.buffer = buffer;
      source.connect(offlineCtx.destination);
      source.start(time);
      return source;
    };

    const quarterNoteDuration = 60 / bpm;
    const loopDuration = quarterNoteDuration * 4; // A full 4/4 measure

    let currentTime = 0;
    const totalDuration = loopDuration * 4; // Render a few loops for example

    while (currentTime < totalDuration) {
      sequence.forEach(num => {
        if (num <= 0) return;
        const instrument = getInstrumentForNumber(num);
        tempPlaySound(instrument, currentTime);
      });
      currentTime += loopDuration;
    }

    offlineCtx.startRendering().then(renderedBuffer => {
      console.log('Rendering completed successfully');
      // Convert the AudioBuffer to a WAV file
      const wavBlob = audioBufferToWav(renderedBuffer);
      const url = URL.createObjectURL(wavBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'fibonacci_beats.wav';
      document.body.appendChild(link);
      link.click();

      // Clean up
      setTimeout(() => URL.revokeObjectURL(url), 100);
    }).catch(err => {
      console.error('Error rendering audio:', err);
    });
  }, [sequence, bpm]);

  return { playBeat, stopBeat, exportMidi, exportWav };
}

// Helper function to convert AudioBuffer to WAV Blob
const audioBufferToWav = (buffer: AudioBuffer): Blob => {
  const numOfChan = buffer.numberOfChannels;
  const totalLength = buffer.length * numOfChan;
  const samples = new Float32Array(totalLength);
  let offset = 0;
  for (let i = 0; i < numOfChan; i++) {
    samples.set(buffer.getChannelData(i), offset);
    offset += buffer.getChannelData(i).length;
  }

  const encoder = new WavEncoder();
  return encoder.encodeWav(samples, buffer.sampleRate, numOfChan);
};

// Basic WAV Encoder (simplified for demonstration)
class WavEncoder {
  encodeWav(samples: Float32Array, sampleRate: number, numChannels: number): Blob {
    const dataLength = samples.length * 2; // 16-bit samples
    const buffer = new ArrayBuffer(44 + dataLength);
    const view = new DataView(buffer);

    this.writeString(view, 0, 'RIFF');
    view.setUint32(4, 36 + dataLength, true);
    this.writeString(view, 8, 'WAVE');
    this.writeString(view, 12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, numChannels, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * numChannels * 2, true);
    view.setUint16(32, numChannels * 2, true);
    view.setUint16(34, 16, true);
    this.writeString(view, 36, 'data');
    view.setUint32(40, dataLength, true);

    this.floatTo16BitPCM(view, 44, samples);

    return new Blob([view], { type: 'audio/wav' });
  }

  private writeString(view: DataView, offset: number, str: string) {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  }

  private floatTo16BitPCM(view: DataView, offset: number, input: Float32Array) {
    for (let i = 0; i < input.length; i++, offset += 2) {
      const s = Math.max(-1, Math.min(1, input[i]));
      view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7FFF, true);
    }
  }
}

// Extend AudioBuffer to add getAudioBuffer method for easier use with decodeAudioData
declare global {
  interface AudioBuffer {
    getAudioBuffer(): AudioBuffer;
  }
}

AudioBuffer.prototype.getAudioBuffer = function() {
  return this;
};
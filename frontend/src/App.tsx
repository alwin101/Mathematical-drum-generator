import { useState, useEffect } from 'react';
import './App.css';
import { motion } from 'framer-motion';
import SequenceSelector from './components/SequenceSelector';
import BeatGrid from './components/BeatGrid';
import Controls from './components/Controls';
import { useAudioEngine } from './hooks/useAudioEngine';
import { useSequence } from './hooks/useSequence';
import type { SequenceType } from './types';

function App() {
  const [sequenceType, setSequenceType] = useState<SequenceType>('fibonacci');
  const [sequenceLength, setSequenceLength] = useState<number>(10);
  const [bpm, setBpm] = useState<number>(120);
  const [customSequence, setCustomSequence] = useState<string>('');
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  
  const { sequence, loading, error } = useSequence(sequenceType, sequenceLength, customSequence);
  console.log('Sequence passed to useAudioEngine:', sequence);
  const { playBeat, stopBeat, exportMidi, exportWav } = useAudioEngine(sequence, bpm);

  // Handle play/stop
  useEffect(() => {
    console.log('App.tsx useEffect triggered. isPlaying:', isPlaying, 'Sequence:', sequence, 'BPM:', bpm);
    if (isPlaying) {
      playBeat();
    } else {
      stopBeat();
    }
    
    return () => {
      stopBeat();
    };
  }, [isPlaying, sequence, bpm, playBeat, stopBeat]);

  // Save settings to localStorage
  useEffect(() => {
    const settings = {
      sequenceType,
      sequenceLength,
      bpm,
      customSequence
    };
    localStorage.setItem('fibonacciBeatsSettings', JSON.stringify(settings));
  }, [sequenceType, sequenceLength, bpm, customSequence]);

  // Load settings from localStorage
  useEffect(() => {
    const savedSettings = localStorage.getItem('fibonacciBeatsSettings');
    if (savedSettings) {
      try {
        const settings = JSON.parse(savedSettings);
        setSequenceType(settings.sequenceType);
        setSequenceLength(settings.sequenceLength);
        setBpm(settings.bpm);
        setCustomSequence(settings.customSequence);
      } catch (e) {
        console.error('Failed to parse saved settings');
      }
    }
  }, []);

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="container mx-auto px-4 py-8 app-container"
      >
        <header className="text-center mb-8">
          <h1 className="app-title">Fibonacci Beats</h1>
          <p className="text-gray-400">Turn mathematical sequences into drum beats</p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1 bg-gray-800 rounded-lg p-6 shadow-lg">
            <SequenceSelector
              sequenceType={sequenceType}
              setSequenceType={setSequenceType}
              sequenceLength={sequenceLength}
              setSequenceLength={setSequenceLength}
              bpm={bpm}
              setBpm={setBpm}
              customSequence={customSequence}
              setCustomSequence={setCustomSequence}
            />
            
            <Controls
              isPlaying={isPlaying}
              setIsPlaying={setIsPlaying}
              exportMidi={exportMidi}
              exportWav={exportWav}
              disabled={loading || error !== null}
            />
          </div>

          <div className="lg:col-span-2 bg-gray-800 rounded-lg p-6 shadow-lg">
            {error ? (
              <div className="text-red-500 text-center p-4">{error}</div>
            ) : loading ? (
              <div className="text-center p-4">Loading sequence...</div>
            ) : (
              <BeatGrid sequence={sequence} isPlaying={isPlaying} bpm={bpm} />
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}

export default App;

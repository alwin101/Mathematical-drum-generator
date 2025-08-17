import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface BeatGridProps {
  sequence: number[];
  isPlaying: boolean;
  bpm: number;
}

const BeatGrid: React.FC<BeatGridProps> = ({ sequence, isPlaying, bpm }) => {
  const [currentBeat, setCurrentBeat] = useState<number>(-1);
  
  // Map sequence numbers to instruments based on their value
  // Each number represents both a time signature and an instrument
  const getInstrument = (num: number): string => {
    // Direct mapping of numbers to instruments
    // 2 = kick (2/4 time)
    // 3 = snare (3/4 time)
    // 4 = hi-hat (4/4 time)
    // 5 = clap (5/4 time)
    // 8 = tom (8/8 time)
    
    switch (num) {
      case 2: return 'Kick';
      case 3: return 'Snare';
      case 4: return 'Hi-hat';
      case 5: return 'Clap';
      case 8: return 'Tom';
      case 13: return 'Ride';
      case 21: return 'Crash';
      case 34: return 'Rimshot';
      default:
        // For other numbers, map based on a simple rule
        if (num % 2 === 0) return 'Kick';
        if (num % 3 === 0) return 'Snare';
        if (num % 5 === 0) return 'Clap';
        if (num % 7 === 0) return 'Tom';
        return 'Hi-hat';
    }
  };

  // Get color based on instrument
  const getColor = (instrument: string): string => {
    switch (instrument) {
      case 'Kick': return 'bg-indigo-600';
      case 'Snare': return 'bg-pink-600';
      case 'Hi-hat': return 'bg-yellow-600';
      case 'Clap': return 'bg-green-600';
      case 'Tom': return 'bg-purple-600';
      case 'Ride': return 'bg-blue-600';
      case 'Crash': return 'bg-orange-600';
      case 'Rimshot': return 'bg-red-600';
      default: return 'bg-gray-600';
    }
  };

  // Get time signature for a specific number
  const getTimeSignature = (num: number): string => {
    if (num <= 0) return '4/4';
    
    // Each number represents its own time signature
    let denominator = 4; // Default to quarter note
    
    // For larger numbers, adjust the denominator to avoid cluttered rhythms
    if (num > 12) {
      denominator = 16; // Use 16th notes for complex meters
    } else if (num === 8) {
      denominator = 8; // Special case for 8/8
    } else if (num % 3 === 0) {
      denominator = 8; // Use 8th notes for triple meters
    }
    
    return `${num}/${denominator}`;
  };
  
  // Get the main time signature from the sequence
  const getMainTimeSignature = (): string => {
    if (sequence.length === 0) return '4/4';
    
    // Use the first number in the sequence as the main time signature
    const firstNum = sequence[0];
    return getTimeSignature(firstNum);
  };

  // Animate all beats simultaneously when playing (parallel playback)
  useEffect(() => {
    if (!isPlaying) {
      setCurrentBeat(-1);
      return;
    }

    // For parallel playback, highlight all beats simultaneously
    // Use the longest time signature duration for the animation cycle
    const maxTimeSignature = Math.max(...sequence.filter(n => n > 0));
    let cycleDuration = 60000 / bpm; // Quarter note duration
    
    if (maxTimeSignature > 12) {
      cycleDuration = 60000 / bpm / 4; // 16th note duration
    } else if (maxTimeSignature === 8) {
      cycleDuration = 60000 / bpm / 2; // 8th note duration
    } else if (maxTimeSignature % 3 === 0) {
      cycleDuration = (60000 / bpm) * 2/3; // Triplet eighth note
    }
    
    // Flash all beats simultaneously on play
    setCurrentBeat(0); // Start the animation
    
    // Create a pulsing animation that repeats based on the longest beat duration
    const interval = setInterval(() => {
      setCurrentBeat(prev => (prev + 1) % 2); // Simple on/off pulse
    }, cycleDuration);

    return () => clearInterval(interval);
  }, [isPlaying, sequence, bpm]);

  if (sequence.length === 0) {
    return <div className="text-center p-4">No sequence data available</div>;
  }

  return (
    <div className="overflow-x-auto">
      <div className="text-sm font-medium text-gray-300 mb-4">
        <div>Sequence: [{sequence.join(', ')}]</div>
        <div className="mt-2">Main Time Signature: {getMainTimeSignature()}</div>
        <div className="mt-1 text-xs flex flex-wrap gap-1">
          {sequence.map((num, index) => (
            <span 
              key={index} 
              className={`px-1 py-0.5 rounded ${currentBeat === index ? 'bg-blue-500 text-white font-bold' : 'bg-gray-700'}`}
            >
              {num}: {getTimeSignature(num)}
            </span>
          ))}
        </div>
      </div>
      
      <div className="grid grid-cols-1 gap-4">
        {/* Instrument labels */}
        <div className="flex space-x-1">
          <div className="w-20 flex-shrink-0"></div>
          {sequence.map((_, index) => (
            <div 
              key={`label-${index}`} 
              className="w-12 text-center text-xs text-gray-400"
            >
              {index + 1}
            </div>
          ))}
        </div>

        {/* Grid rows by instrument */}
        {['Kick', 'Snare', 'Hi-hat', 'Clap', 'Tom', 'Ride', 'Crash', 'Rimshot'].map((instrument) => (
          <div key={instrument} className="flex space-x-1 items-center">
            <div className="w-20 text-sm text-right pr-2">{instrument}</div>
            {sequence.map((num, index) => {
              const isActive = getInstrument(num) === instrument;
              const isPulsing = isPlaying && currentBeat >= 0;
              
              return (
                <motion.div
                  key={`${instrument}-${index}`}
                  className={`w-12 h-12 rounded-md flex items-center justify-center
                    ${isActive ? getColor(instrument) : 'bg-gray-700'}
                    ${isPulsing && isActive ? 'ring-2 ring-white' : ''}
                  `}
                  animate={{
                    scale: isPulsing && isActive ? [1, 1.1, 1] : 1,
                    opacity: isActive ? 1 : 0.3
                  }}
                  transition={{ duration: 0.1 }}
                >
                  {isActive && (
                    <span className="text-xs font-mono">{num}</span>
                  )}
                </motion.div>
              );
            })}
          </div>
        ))}
      </div>

      {/* Current beat indicator */}
      <AnimatePresence>
        {isPlaying && currentBeat >= 0 && (
          <motion.div 
            key="beat-indicator"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="mt-4 text-center text-sm text-gray-300"
          >
            Playing All Beats in Parallel | Active Instruments: {sequence.filter(n => n > 0).length} | 
            Pattern: [{sequence.join(', ')}]
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default BeatGrid;
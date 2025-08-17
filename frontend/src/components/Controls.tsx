import React from 'react';
import { motion } from 'framer-motion';

interface ControlsProps {
  isPlaying: boolean;
  setIsPlaying: (isPlaying: boolean) => void;
  exportMidi: () => void;
  exportWav: () => void;
  disabled: boolean;
}

const Controls: React.FC<ControlsProps> = ({
  isPlaying,
  setIsPlaying,
  exportMidi,
  exportWav,
  disabled,
}) => {
  return (
    <div className="mt-8 space-y-4">
      <motion.button
        whileTap={{ scale: 0.95 }}
        className={`btn ${isPlaying ? 'bg-red-600 hover:bg-red-700' : 'btn-primary'} w-full py-3 text-lg font-bold`}
        onClick={() => setIsPlaying(!isPlaying)}
        disabled={disabled}
      >
        {isPlaying ? 'Stop' : 'Play'}
      </motion.button>

      <div className="grid grid-cols-2 gap-4">
        <motion.button
          whileTap={{ scale: 0.95 }}
          className="btn btn-secondary"
          onClick={exportMidi}
          disabled={disabled}
        >
          Export MIDI
        </motion.button>

        <motion.button
          whileTap={{ scale: 0.95 }}
          className="btn btn-secondary"
          onClick={exportWav}
          disabled={disabled}
        >
          Export WAV
        </motion.button>
      </div>
    </div>
  );
};

export default Controls;
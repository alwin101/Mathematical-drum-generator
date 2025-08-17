import React from 'react';
import type { SequenceType } from '../types';

interface SequenceSelectorProps {
  sequenceType: SequenceType;
  setSequenceType: (type: SequenceType) => void;
  sequenceLength: number;
  setSequenceLength: (length: number) => void;
  bpm: number;
  setBpm: (bpm: number) => void;
  customSequence: string;
  setCustomSequence: (sequence: string) => void;
}

const SequenceSelector: React.FC<SequenceSelectorProps> = ({
  sequenceType,
  setSequenceType,
  sequenceLength,
  setSequenceLength,
  bpm,
  setBpm,
  customSequence,
  setCustomSequence,
}) => {
  return (
    <div className="space-y-6">
      <div>
        <label htmlFor="sequence-type" className="block text-sm font-medium text-gray-300 mb-2">
          Sequence Type
        </label>
        <select
          id="sequence-type"
          value={sequenceType}
          onChange={(e) => setSequenceType(e.target.value as SequenceType)}
          className="select w-full"
        >
          <option value="fibonacci">Fibonacci</option>
          <option value="primes">Primes</option>
          <option value="lucas">Lucas</option>
          <option value="custom">Custom</option>
        </select>
      </div>

      {sequenceType === 'custom' ? (
        <div>
          <label htmlFor="custom-sequence" className="block text-sm font-medium text-gray-300 mb-2">
            Custom Sequence (comma separated numbers)
          </label>
          <textarea
            id="custom-sequence"
            value={customSequence}
            onChange={(e) => setCustomSequence(e.target.value)}
            placeholder="e.g. 3, 1, 4, 1, 5, 9, 2, 6, 5"
            className="input w-full h-24 font-mono"
          />
          <p className="text-xs text-gray-400 mt-1">
            Enter numbers separated by commas. Each number will be mapped to a drum sound based on number mod 4.
          </p>
        </div>
      ) : (
        <div>
          <label htmlFor="sequence-length" className="block text-sm font-medium text-gray-300 mb-2">
            Sequence Length
          </label>
          <div className="flex items-center space-x-2">
            <input
              type="range"
              id="sequence-length"
              min="5"
              max="30"
              value={sequenceLength}
              onChange={(e) => setSequenceLength(parseInt(e.target.value))}
              className="w-full"
            />
            <span className="text-gray-300 w-8 text-center">{sequenceLength}</span>
          </div>
        </div>
      )}

      <div>
        <label htmlFor="bpm" className="block text-sm font-medium text-gray-300 mb-2">
          Tempo (BPM)
        </label>
        <div className="flex items-center space-x-2">
          <input
            type="range"
            id="bpm"
            min="60"
            max="200"
            value={bpm}
            onChange={(e) => setBpm(parseInt(e.target.value))}
            className="w-full"
          />
          <span className="text-gray-300 w-12 text-center">{bpm}</span>
        </div>
      </div>

      <div className="pt-4 border-t border-gray-700">
        <h3 className="text-sm font-medium text-gray-300 mb-2">Mapping Rules</h3>
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="bg-gray-700 p-2 rounded">
            <span className="text-indigo-400 font-medium">mod 0</span> → Kick
          </div>
          <div className="bg-gray-700 p-2 rounded">
            <span className="text-indigo-400 font-medium">mod 1</span> → Snare
          </div>
          <div className="bg-gray-700 p-2 rounded">
            <span className="text-indigo-400 font-medium">mod 2</span> → Hi-hat
          </div>
          <div className="bg-gray-700 p-2 rounded">
            <span className="text-indigo-400 font-medium">mod 3</span> → Clap
          </div>
        </div>
      </div>
    </div>
  );
};

export default SequenceSelector;
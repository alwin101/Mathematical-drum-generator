import { useState, useEffect } from 'react';
import type { SequenceType } from '../types';

const API_BASE_URL = 'http://localhost:5002/api';

export function useSequence(type: SequenceType, length: number, customInput: string) {
  const [sequence, setSequence] = useState<number[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Reset states
    setError(null);
    
    // Handle custom sequence input
    if (type === 'custom') {
      try {
        // Parse custom sequence from comma-separated string
        const customSequence = customInput
          .split(',')
          .map(item => item.trim())
          .filter(item => item !== '')
          .map(item => {
            const num = parseFloat(item);
            if (isNaN(num)) {
              throw new Error(`Invalid number: ${item}`);
            }
            return num;
          });
        
        if (customSequence.length === 0) {
          setSequence([]);
          setError('Please enter at least one number');
        } else {
          setSequence(customSequence);
        }
      } catch (err) {
        setSequence([]);
        setError((err as Error).message);
      }
      return;
    }
    
    // Fetch sequence from API for non-custom types
    const fetchSequence = async () => {
      setLoading(true);
      try {
        // For local development without backend, generate sequences client-side
        if (process.env.NODE_ENV === 'development' && !window.location.hostname.includes('localhost')) {
          // Simulate API delay
          await new Promise(resolve => setTimeout(resolve, 500));
          
          let result: number[] = [];
          
          // Generate sequences client-side
          switch (type) {
            case 'fibonacci':
              result = generateFibonacci(length);
              break;
            case 'primes':
              result = generatePrimes(length);
              break;
            case 'lucas':
              result = generateLucas(length);
              break;
          }
          
          setSequence(result);
        } else {
          // Use actual API
          const response = await fetch(`${API_BASE_URL}/sequence/${type}/${length}`);
          
          if (!response.ok) {
            throw new Error(`API error: ${response.statusText}`);
          }
          
          const data = await response.json();
          setSequence(data.sequence);
        }
      } catch (err) {
        setError(`Failed to fetch sequence: ${(err as Error).message}`);
        setSequence([]);
      } finally {
        setLoading(false);
      }
    };

    fetchSequence();
  }, [type, length, customInput]);

  return { sequence, loading, error };
}

// Client-side sequence generators (fallback when API is not available)
function generateFibonacci(length: number): number[] {
  const sequence: number[] = [];
  
  if (length >= 1) sequence.push(0);
  if (length >= 2) sequence.push(1);
  
  for (let i = 2; i < length; i++) {
    sequence.push(sequence[i - 1] + sequence[i - 2]);
  }
  
  return sequence;
}

function isPrime(num: number): boolean {
  if (num <= 1) return false;
  if (num <= 3) return true;
  if (num % 2 === 0 || num % 3 === 0) return false;
  
  let i = 5;
  while (i * i <= num) {
    if (num % i === 0 || num % (i + 2) === 0) return false;
    i += 6;
  }
  
  return true;
}

function generatePrimes(length: number): number[] {
  const sequence: number[] = [];
  let num = 2;
  
  while (sequence.length < length) {
    if (isPrime(num)) {
      sequence.push(num);
    }
    num++;
  }
  
  return sequence;
}

function generateLucas(length: number): number[] {
  const sequence: number[] = [];
  
  if (length >= 1) sequence.push(2);
  if (length >= 2) sequence.push(1);
  
  for (let i = 2; i < length; i++) {
    sequence.push(sequence[i - 1] + sequence[i - 2]);
  }
  
  return sequence;
}
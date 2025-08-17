/**
 * Generates a Fibonacci sequence of the specified length
 * @param length The number of elements to generate
 * @returns Array of Fibonacci numbers
 */
export function generateFibonacci(length: number): number[] {
  const sequence: number[] = [];
  
  if (length >= 1) sequence.push(0);
  if (length >= 2) sequence.push(1);
  
  for (let i = 2; i < length; i++) {
    sequence.push(sequence[i - 1] + sequence[i - 2]);
  }
  
  return sequence;
}

/**
 * Checks if a number is prime
 * @param num The number to check
 * @returns Boolean indicating if the number is prime
 */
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

/**
 * Generates a sequence of prime numbers of the specified length
 * @param length The number of prime numbers to generate
 * @returns Array of prime numbers
 */
export function generatePrimes(length: number): number[] {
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

/**
 * Generates a Lucas sequence of the specified length
 * Lucas numbers are similar to Fibonacci but start with 2, 1 instead of 0, 1
 * @param length The number of elements to generate
 * @returns Array of Lucas numbers
 */
export function generateLucas(length: number): number[] {
  const sequence: number[] = [];
  
  if (length >= 1) sequence.push(2);
  if (length >= 2) sequence.push(1);
  
  for (let i = 2; i < length; i++) {
    sequence.push(sequence[i - 1] + sequence[i - 2]);
  }
  
  return sequence;
}

/**
 * Parses and validates a custom sequence of numbers
 * @param numbers Array of numbers or strings to parse
 * @returns Array of parsed numbers
 */
export function parseCustomSequence(numbers: (number | string)[]): number[] {
  const sequence: number[] = [];
  
  for (const num of numbers) {
    const parsed = typeof num === 'string' ? parseFloat(num) : num;
    
    if (isNaN(parsed)) {
      throw new Error(`Invalid number in sequence: ${num}`);
    }
    
    sequence.push(parsed);
  }
  
  return sequence;
}
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { generateFibonacci, generatePrimes, generateLucas, parseCustomSequence } from './sequences';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:5174', 'http://localhost:5175', 'http://localhost:5180'],
  methods: ['GET', 'POST'],
  credentials: true
}));
app.use(express.json());

// Routes
app.get('/api/sequence/fibonacci/:length', (req, res) => {
  const length = parseInt(req.params.length);
  if (isNaN(length) || length <= 0 || length > 100) {
    return res.status(400).json({ error: 'Length must be a positive number between 1 and 100' });
  }
  const sequence = generateFibonacci(length);
  res.json({ sequence });
});

app.get('/api/sequence/primes/:length', (req, res) => {
  const length = parseInt(req.params.length);
  if (isNaN(length) || length <= 0 || length > 100) {
    return res.status(400).json({ error: 'Length must be a positive number between 1 and 100' });
  }
  const sequence = generatePrimes(length);
  res.json({ sequence });
});

app.get('/api/sequence/lucas/:length', (req, res) => {
  const length = parseInt(req.params.length);
  if (isNaN(length) || length <= 0 || length > 100) {
    return res.status(400).json({ error: 'Length must be a positive number between 1 and 100' });
  }
  const sequence = generateLucas(length);
  res.json({ sequence });
});

app.post('/api/sequence/custom', (req, res) => {
  const { numbers } = req.body;
  if (!numbers || !Array.isArray(numbers)) {
    return res.status(400).json({ error: 'Invalid input. Expected an array of numbers.' });
  }
  try {
    const sequence = parseCustomSequence(numbers);
    res.json({ sequence });
  } catch (error) {
    res.status(400).json({ error: (error as Error).message });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
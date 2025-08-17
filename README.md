# Fibonacci Beats

A web application that turns mathematical sequences into drum beats. This project allows you to select different mathematical sequences (Fibonacci, Primes, Lucas, or Custom) and maps the numbers to drum sounds to create unique rhythmic patterns.

## Features

- Select from different mathematical sequences (Fibonacci, Primes, Lucas)
- Enter custom sequences
- Adjust sequence length and BPM (tempo)
- Visual beat grid with animations
- Export beats as MIDI or WAV files
- Save/load settings using localStorage

## Project Structure

```
fibonacci-beats/
├── frontend/           # React frontend with Vite
│   ├── src/
│   │   ├── components/ # UI components
│   │   ├── hooks/      # Custom React hooks
│   │   └── types.ts    # TypeScript type definitions
│   ├── public/         # Static assets
│   └── index.html      # HTML entry point
└── backend/            # Node.js/Express API
    └── src/
        └── sequences.ts # Sequence generation logic
```

## Getting Started

### Prerequisites

- Node.js (v14 or later)
- npm or yarn

### Installation

1. Clone the repository

```bash
git clone <repository-url>
cd fibonacci-beats
```

2. Install dependencies for both frontend and backend

```bash
# Install frontend dependencies
cd frontend
npm install

# Install backend dependencies
cd ../backend
npm install
```

### Running the Application

1. Start the backend server

```bash
cd backend
npm run dev
```

2. In a separate terminal, start the frontend development server

```bash
cd frontend
npm run dev
```

3. Open your browser and navigate to `http://localhost:5173`

## How It Works

### Sequence Generation

The application generates mathematical sequences in the following ways:

- **Fibonacci**: Each number is the sum of the two preceding ones (0, 1, 1, 2, 3, 5, 8, 13, ...)
- **Primes**: Sequence of prime numbers (2, 3, 5, 7, 11, 13, 17, ...)
- **Lucas**: Similar to Fibonacci but starts with 2 and 1 (2, 1, 3, 4, 7, 11, 18, ...)
- **Custom**: User-defined sequence of numbers

### Mapping to Drum Sounds

Each number in the sequence is mapped to a drum sound based on the modulo 4 operation:

- `number % 4 = 0` → Kick drum
- `number % 4 = 1` → Snare drum
- `number % 4 = 2` → Hi-hat
- `number % 4 = 3` → Clap

## Extending the Application

### Adding New Sequence Types

1. Add the new sequence type to the `SequenceType` type in `frontend/src/types.ts`
2. Implement the sequence generation function in `backend/src/sequences.ts`
3. Add a new API endpoint in `backend/src/index.ts`
4. Add the new sequence type to the dropdown in `frontend/src/components/SequenceSelector.tsx`
5. Add client-side fallback generation in `frontend/src/hooks/useSequence.ts`

### Adding New Instruments

1. Update the `DrumMapping` interface in `frontend/src/types.ts`
2. Add new instrument sound files or generation functions in `frontend/src/hooks/useAudioEngine.ts`
3. Update the mapping function `getInstrumentForNumber` in `useAudioEngine.ts`
4. Add the new instrument to the beat grid display in `frontend/src/components/BeatGrid.tsx`

## Deployment

The application is ready to be deployed to services like Netlify or Vercel:

1. Build the frontend:

```bash
cd frontend
npm run build
```

2. Build the backend:

```bash
cd backend
npm run build
```

3. Deploy the frontend build directory to a static hosting service
4. Deploy the backend to a Node.js hosting service

## License

MIT
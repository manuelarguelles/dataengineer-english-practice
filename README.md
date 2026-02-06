# DataEngineer English Practice 🎯

A Duolingo-style web application for Data Engineers to practice professional English through real-world scenarios.

![Demo](docs/demo.gif)

## Features

- 📋 **10 Data Engineering Missions** - Real user stories from beginner to advanced
- 🎤 **Speech Recognition** - Practice speaking with Deepgram transcription
- 🔊 **Text-to-Speech** - Listen to pronunciations with ElevenLabs
- 🤖 **AI Evaluation** - Get feedback on your English from Claude AI
- 💾 **Progress Tracking** - XP system with levels and streaks
- 📝 **Code Editor** - Write and explain PySpark solutions

## Tech Stack

- **Frontend**: React + TypeScript + Vite + Tailwind CSS v4
- **Backend**: Node.js + Express
- **APIs**: Deepgram (STT), ElevenLabs (TTS), Anthropic Claude (evaluation)

## Quick Start

### Prerequisites

- Node.js 18+
- npm or yarn
- API keys for Deepgram, ElevenLabs, and Anthropic

### Installation

```bash
# Clone the repository
git clone https://github.com/YOUR_USERNAME/dataengineer-english-practice.git
cd dataengineer-english-practice

# Install dependencies
npm run install:all

# Configure environment
cp server/.env.example server/.env
# Edit server/.env with your API keys

# Start development
npm run dev
```

### Available Scripts

```bash
npm run dev          # Start both frontend and backend
npm run dev:client   # Start frontend only
npm run dev:server   # Start backend only
npm run build        # Build for production
npm run start        # Start production server
```

## Project Structure

```
├── client/              # React frontend
│   ├── src/
│   │   ├── components/  # React components
│   │   ├── hooks/       # Custom hooks (useAudioRecorder, useApi, useProgress)
│   │   └── index.css    # Tailwind styles
│   └── package.json
├── server/              # Express backend
│   ├── src/
│   │   ├── routes/      # API routes (audio, evaluation, missions)
│   │   └── data/        # Mission data
│   └── package.json
└── package.json         # Root package with scripts
```

## API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/missions` | GET | Get all missions |
| `/api/audio/transcribe` | POST | Transcribe audio (Deepgram) |
| `/api/audio/speak` | POST | Generate speech (ElevenLabs) |
| `/api/evaluation/writing` | POST | Evaluate written text (Claude) |
| `/api/evaluation/speaking` | POST | Evaluate speech transcription (Claude) |
| `/api/evaluation/code` | POST | Evaluate code (Claude) |

## Deployment

### Environment Variables

```
DEEPGRAM_API_KEY=xxx
ELEVENLABS_API_KEY=xxx
ANTHROPIC_API_KEY=xxx
PORT=3001
NODE_ENV=production
```

### Docker (recommended)

```bash
docker build -t de-english .
docker run -p 3001:3001 --env-file .env de-english
```

### Manual

```bash
npm run build
npm run start
```

## Missions

| ID | Title | Level | XP |
|----|-------|-------|-----|
| DE-001 | Create Customer Data Pipeline | Beginner | 100 |
| DE-002 | Implement Data Quality Checks | Intermediate | 150 |
| DE-003 | Optimize Slow Running Query | Advanced | 200 |
| DE-004 | Build Real-time Streaming Pipeline | Advanced | 250 |
| DE-005 | Create Data Lakehouse Architecture | Intermediate | 175 |
| DE-006 | Fix Data Skew in Join Operation | Advanced | 225 |
| DE-007 | Implement SCD Type 2 for Dimensions | Intermediate | 150 |
| DE-008 | Set Up CI/CD for Data Pipelines | Beginner | 125 |
| DE-009 | Migrate Legacy ETL to Spark | Intermediate | 175 |
| DE-010 | Design Data Catalog Integration | Beginner | 100 |

## License

MIT

## Author

Built by Manuel with ❤️ and Nix 🥧

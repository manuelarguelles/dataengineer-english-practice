import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

// Cargar .env primero
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
dotenv.config({ path: join(__dirname, '..', '.env') });

// Dynamic imports para asegurar que env esté cargado
const { default: missionsRouter } = await import('./routes/missions.js');
const { default: evaluationRouter } = await import('./routes/evaluation.js');
const { default: audioRouter } = await import('./routes/audio.js');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Routes
app.use('/api/missions', missionsRouter);
app.use('/api/evaluation', evaluationRouter);
app.use('/api/audio', audioRouter);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    message: 'DataEngineer English Practice API',
    apis: {
      deepgram: process.env.DEEPGRAM_API_KEY ? '✅' : '❌',
      elevenlabs: process.env.ELEVENLABS_API_KEY ? '✅' : '❌',
      anthropic: process.env.ANTHROPIC_API_KEY ? '✅' : '❌'
    }
  });
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📊 APIs configured:`);
  console.log(`   - Deepgram: ${process.env.DEEPGRAM_API_KEY ? '✅' : '❌'}`);
  console.log(`   - ElevenLabs: ${process.env.ELEVENLABS_API_KEY ? '✅' : '❌'}`);
  console.log(`   - Anthropic: ${process.env.ANTHROPIC_API_KEY ? '✅' : '❌'}`);
});

import express from 'express';
import multer from 'multer';
import fs from 'fs';
import path from 'path';
import { createClient } from '@deepgram/sdk';

const router = express.Router();

// Configurar multer para guardar archivos temporalmente
const upload = multer({ 
  dest: 'uploads/',
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB max
});

// Inicializar cliente Deepgram de forma lazy
let deepgram = null;
function getDeepgram() {
  if (!deepgram) {
    deepgram = createClient(process.env.DEEPGRAM_API_KEY);
  }
  return deepgram;
}

// Transcribe audio usando Deepgram
router.post('/transcribe', upload.single('audio'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No audio file provided' });
  }
  
  try {
    console.log('📥 Recibido archivo de audio:', req.file.originalname, req.file.size, 'bytes');
    
    // Leer el archivo de audio
    const audioBuffer = fs.readFileSync(req.file.path);
    
    // Transcribir con Deepgram
    const { result, error } = await getDeepgram().listen.prerecorded.transcribeFile(
      audioBuffer,
      {
        model: 'nova-2',
        language: 'en', // Inglés para práctica de Data Engineering
        smart_format: true,
        punctuate: true,
        diarize: false
      }
    );
    
    if (error) {
      console.error('❌ Error Deepgram:', error);
      throw error;
    }
    
    // Extraer transcripción
    const transcript = result.results?.channels?.[0]?.alternatives?.[0]?.transcript || '';
    const confidence = result.results?.channels?.[0]?.alternatives?.[0]?.confidence || 0;
    const words = result.results?.channels?.[0]?.alternatives?.[0]?.words || [];
    
    // Calcular duración aproximada
    const duration = words.length > 0 
      ? words[words.length - 1].end 
      : 0;
    
    console.log('✅ Transcripción completada:', transcript.substring(0, 50) + '...');
    
    // Limpiar archivo temporal
    fs.unlinkSync(req.file.path);
    
    res.json({
      transcription: transcript,
      confidence: confidence,
      duration: Math.round(duration),
      wordCount: words.length
    });
    
  } catch (error) {
    console.error('❌ Error en transcripción:', error);
    
    // Limpiar archivo si existe
    if (req.file?.path && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    
    res.status(500).json({ 
      error: 'Error transcribing audio',
      message: error.message 
    });
  }
});

// Generate TTS usando ElevenLabs
router.post('/speak', async (req, res) => {
  const { text, voice = 'Rachel' } = req.body;
  
  if (!text) {
    return res.status(400).json({ error: 'No text provided' });
  }
  
  try {
    console.log('🔊 Generando TTS para:', text.substring(0, 50) + '...');
    
    // Voice IDs de ElevenLabs
    const voiceIds = {
      'Rachel': '21m00Tcm4TlvDq8ikWAM',
      'Adam': 'pNInz6obpgDQGcFmaJgB',
      'Emily': 'LcfcDJNUP1GQjkzn1xUU',
      'Josh': 'TxGEqnHWrfWFTfGW9XjX'
    };
    
    const voiceId = voiceIds[voice] || voiceIds['Rachel'];
    
    const response = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`,
      {
        method: 'POST',
        headers: {
          'xi-api-key': process.env.ELEVENLABS_API_KEY,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          text: text,
          model_id: 'eleven_turbo_v2_5',
          voice_settings: {
            stability: 0.5,
            similarity_boost: 0.75,
            style: 0.3,
            use_speaker_boost: true
          }
        })
      }
    );
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ Error ElevenLabs:', response.status, errorText);
      throw new Error(`ElevenLabs API error: ${response.status}`);
    }
    
    // Obtener el audio como buffer
    const audioBuffer = await response.arrayBuffer();
    
    console.log('✅ Audio generado:', audioBuffer.byteLength, 'bytes');
    
    // Enviar como audio
    res.set({
      'Content-Type': 'audio/mpeg',
      'Content-Length': audioBuffer.byteLength
    });
    res.send(Buffer.from(audioBuffer));
    
  } catch (error) {
    console.error('❌ Error en TTS:', error);
    res.status(500).json({ 
      error: 'Error generating speech',
      message: error.message 
    });
  }
});

export default router;

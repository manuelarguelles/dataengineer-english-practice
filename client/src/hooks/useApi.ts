import { useState, useCallback } from 'react';

// Use environment variable or default to localhost
const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

interface TranscriptionResult {
  transcription: string;
  confidence: number;
  duration: number;
  wordCount: number;
}

interface EvaluationResult {
  score: number;
  feedback: {
    grammar?: { score: number; notes: string };
    clarity?: { score: number; notes: string };
    technicalAccuracy?: { score: number; notes: string };
    professionalTone?: { score: number; notes: string };
    fluency?: { score: number; notes: string };
    communication?: { score: number; notes: string };
  };
  suggestions: string[];
  highlights?: {
    strengths: string[];
    improvements: string[];
  };
  pronunciationNotes?: string[];
  correctedVersion?: string;
}

export function useApi() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Transcribe audio
  const transcribeAudio = useCallback(async (audioBlob: Blob): Promise<TranscriptionResult> => {
    setIsLoading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('audio', audioBlob, 'recording.webm');

      const response = await fetch(`${API_BASE}/audio/transcribe`, {
        method: 'POST',
        body: formData
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Transcription failed');
      }

      return await response.json();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Generate speech (TTS)
  const generateSpeech = useCallback(async (text: string, voice?: string): Promise<Blob> => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(`${API_BASE}/audio/speak`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, voice })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Speech generation failed');
      }

      return await response.blob();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Evaluate writing
  const evaluateWriting = useCallback(async (
    text: string,
    options?: { criteria?: string[]; context?: string; missionTitle?: string }
  ): Promise<EvaluationResult> => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(`${API_BASE}/evaluation/writing`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, ...options })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Evaluation failed');
      }

      return await response.json();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Evaluate speaking
  const evaluateSpeaking = useCallback(async (
    transcription: string,
    options?: { 
      criteria?: string[]; 
      expectedDuration?: number; 
      actualDuration?: number;
      missionTitle?: string;
      context?: string;
    }
  ): Promise<EvaluationResult> => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(`${API_BASE}/evaluation/speaking`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transcription, ...options })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Evaluation failed');
      }

      return await response.json();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Evaluate code
  const evaluateCode = useCallback(async (
    code: string,
    options?: {
      explanation?: string;
      missionTitle?: string;
      context?: string;
      acceptanceCriteria?: string[];
    }
  ): Promise<EvaluationResult> => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(`${API_BASE}/evaluation/code`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, ...options })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Evaluation failed');
      }

      return await response.json();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Get missions
  const getMissions = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(`${API_BASE}/missions`);
      if (!response.ok) throw new Error('Failed to fetch missions');
      return await response.json();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  return {
    isLoading,
    error,
    transcribeAudio,
    generateSpeech,
    evaluateWriting,
    evaluateSpeaking,
    evaluateCode,
    getMissions
  };
}

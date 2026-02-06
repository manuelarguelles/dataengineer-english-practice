import express from 'express';
import Anthropic from '@anthropic-ai/sdk';

const router = express.Router();

// Inicializar cliente Anthropic
const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY
});

// Sistema de evaluación base
const EVALUATION_SYSTEM = `You are an expert English language evaluator for Data Engineering professionals.
Your task is to evaluate responses written or spoken by non-native English speakers who work in Data Engineering.

Evaluate based on:
1. Grammar and sentence structure
2. Technical accuracy (use of correct terminology)
3. Clarity and coherence of explanation
4. Professional tone appropriate for technical communication

Provide constructive feedback that helps the learner improve their professional English communication.
Be encouraging but honest about areas that need improvement.

ALWAYS respond in JSON format with the following structure:
{
  "score": <number 0-100>,
  "feedback": {
    "grammar": { "score": <0-100>, "notes": "<specific feedback>" },
    "clarity": { "score": <0-100>, "notes": "<specific feedback>" },
    "technicalAccuracy": { "score": <0-100>, "notes": "<specific feedback>" },
    "professionalTone": { "score": <0-100>, "notes": "<specific feedback>" }
  },
  "suggestions": ["<improvement suggestion 1>", "<improvement suggestion 2>", ...],
  "correctedVersion": "<optional: corrected version of the text if there are significant errors>",
  "highlights": {
    "strengths": ["<what they did well>"],
    "improvements": ["<specific things to work on>"]
  }
}`;

// Evaluate written response
router.post('/writing', async (req, res) => {
  const { text, criteria, context, missionTitle } = req.body;
  
  if (!text) {
    return res.status(400).json({ error: 'No text provided' });
  }
  
  try {
    console.log('📝 Evaluando texto escrito:', text.substring(0, 50) + '...');
    
    const prompt = `
Context: The user is practicing English for Data Engineering work.
${missionTitle ? `Mission: ${missionTitle}` : ''}
${context ? `Technical Context: ${context}` : ''}
${criteria ? `Specific Criteria: ${criteria.join(', ')}` : ''}

User's written response:
"""
${text}
"""

Please evaluate this technical writing and provide detailed feedback in JSON format.
`;

    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1024,
      system: EVALUATION_SYSTEM,
      messages: [{ role: 'user', content: prompt }]
    });
    
    // Extraer el JSON de la respuesta
    const responseText = message.content[0].text;
    let evaluation;
    
    try {
      // Intentar parsear directamente
      evaluation = JSON.parse(responseText);
    } catch {
      // Buscar JSON en la respuesta
      const jsonMatch = responseText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        evaluation = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('Could not parse evaluation response');
      }
    }
    
    console.log('✅ Evaluación completada, score:', evaluation.score);
    res.json(evaluation);
    
  } catch (error) {
    console.error('❌ Error en evaluación de escritura:', error);
    res.status(500).json({ 
      error: 'Error evaluating writing',
      message: error.message 
    });
  }
});

// Evaluate spoken response (receives transcription)
router.post('/speaking', async (req, res) => {
  const { transcription, criteria, expectedDuration, actualDuration, missionTitle, context } = req.body;
  
  if (!transcription) {
    return res.status(400).json({ error: 'No transcription provided' });
  }
  
  try {
    console.log('🎤 Evaluando respuesta hablada:', transcription.substring(0, 50) + '...');
    
    const SPEAKING_SYSTEM = `You are an expert English speaking evaluator for Data Engineering professionals.
You are evaluating a transcription of a spoken response from a non-native English speaker.

Evaluate based on:
1. Grammar - correct use of tenses, articles, prepositions
2. Clarity - how clear and organized the explanation is
3. Technical Accuracy - correct use of Data Engineering terminology
4. Fluency indicators - look for filler words, incomplete sentences, repetitions (which are normal in speech)
5. Communication effectiveness - did they convey the message well?

Note: This is SPOKEN English, so some informality and minor disfluencies are acceptable.
Focus on whether the speaker would be understood by colleagues in a professional setting.

ALWAYS respond in JSON format with the following structure:
{
  "score": <number 0-100>,
  "feedback": {
    "grammar": { "score": <0-100>, "notes": "<specific feedback>" },
    "clarity": { "score": <0-100>, "notes": "<specific feedback>" },
    "technicalAccuracy": { "score": <0-100>, "notes": "<specific feedback>" },
    "fluency": { "score": <0-100>, "notes": "<feedback about speaking flow>" },
    "communication": { "score": <0-100>, "notes": "<overall communication effectiveness>" }
  },
  "suggestions": ["<improvement suggestion 1>", "<improvement suggestion 2>", ...],
  "pronunciationNotes": ["<words that might be mispronounced based on context>"],
  "highlights": {
    "strengths": ["<what they did well>"],
    "improvements": ["<specific things to practice>"]
  }
}`;

    const prompt = `
Context: The user is practicing spoken English for Data Engineering work.
${missionTitle ? `Mission: ${missionTitle}` : ''}
${context ? `Technical Context: ${context}` : ''}
${expectedDuration ? `Expected Duration: ${expectedDuration} seconds` : ''}
${actualDuration ? `Actual Duration: ${actualDuration} seconds` : ''}
${criteria ? `Evaluation Criteria: ${criteria.join(', ')}` : ''}

Transcription of user's spoken response:
"""
${transcription}
"""

Please evaluate this spoken response and provide detailed feedback in JSON format.
`;

    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1024,
      system: SPEAKING_SYSTEM,
      messages: [{ role: 'user', content: prompt }]
    });
    
    // Extraer el JSON de la respuesta
    const responseText = message.content[0].text;
    let evaluation;
    
    try {
      evaluation = JSON.parse(responseText);
    } catch {
      const jsonMatch = responseText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        evaluation = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('Could not parse evaluation response');
      }
    }
    
    console.log('✅ Evaluación de habla completada, score:', evaluation.score);
    res.json(evaluation);
    
  } catch (error) {
    console.error('❌ Error en evaluación de habla:', error);
    res.status(500).json({ 
      error: 'Error evaluating speaking',
      message: error.message 
    });
  }
});

// Evaluate code with explanation
router.post('/code', async (req, res) => {
  const { code, explanation, missionTitle, context, acceptanceCriteria } = req.body;
  
  if (!code) {
    return res.status(400).json({ error: 'No code provided' });
  }
  
  try {
    console.log('💻 Evaluando código...');
    
    const CODE_SYSTEM = `You are an expert code reviewer for Data Engineering.
Evaluate the code and optional explanation provided by a Data Engineer.

Evaluate based on:
1. Code correctness - will it work as intended?
2. Best practices - follows PySpark/Python best practices
3. Readability - clear variable names, comments
4. Efficiency - appropriate use of Spark operations
5. English explanation (if provided) - clear technical communication

ALWAYS respond in JSON format with the following structure:
{
  "score": <number 0-100>,
  "codeReview": {
    "correctness": { "score": <0-100>, "notes": "<feedback>" },
    "bestPractices": { "score": <0-100>, "notes": "<feedback>" },
    "readability": { "score": <0-100>, "notes": "<feedback>" },
    "efficiency": { "score": <0-100>, "notes": "<feedback>" }
  },
  "explanationReview": {
    "clarity": { "score": <0-100>, "notes": "<feedback>" },
    "technicalAccuracy": { "score": <0-100>, "notes": "<feedback>" }
  },
  "suggestions": ["<improvement 1>", "<improvement 2>"],
  "codeImprovements": ["<specific code improvement>"]
}`;

    const prompt = `
${missionTitle ? `Mission: ${missionTitle}` : ''}
${context ? `Context: ${context}` : ''}
${acceptanceCriteria ? `Acceptance Criteria: ${acceptanceCriteria.join(', ')}` : ''}

User's Code:
\`\`\`python
${code}
\`\`\`

${explanation ? `User's Explanation: "${explanation}"` : ''}

Please evaluate this code and provide detailed feedback in JSON format.
`;

    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1024,
      system: CODE_SYSTEM,
      messages: [{ role: 'user', content: prompt }]
    });
    
    const responseText = message.content[0].text;
    let evaluation;
    
    try {
      evaluation = JSON.parse(responseText);
    } catch {
      const jsonMatch = responseText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        evaluation = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('Could not parse evaluation response');
      }
    }
    
    console.log('✅ Evaluación de código completada, score:', evaluation.score);
    res.json(evaluation);
    
  } catch (error) {
    console.error('❌ Error en evaluación de código:', error);
    res.status(500).json({ 
      error: 'Error evaluating code',
      message: error.message 
    });
  }
});

export default router;

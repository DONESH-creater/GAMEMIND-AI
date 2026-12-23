import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import type { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const app = express();
app.use(express.json({ limit: '1mb' }));

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function handleGeminiError(res: Response, error: unknown) {
  const errObj = error as { status?: number; message?: string };
  const message = errObj?.message || 'Unable to reach AI service.';
  const status = errObj?.status && errObj.status >= 400 && errObj.status < 600 ? errObj.status : 500;
  if (status === 403 || status === 400 || message.includes('API_KEY_INVALID')) {
    return res.status(status).json({
      error: 'Please check your API key configuration in Settings > Secrets.',
      code: 'API_KEY_ERROR',
    });
  }
  if (status === 429 || message.includes('RESOURCE_EXHAUSTED')) {
    return res.status(429).json({
      error: 'AI quota limit reached. Please try again in a moment.',
      code: 'QUOTA_EXCEEDED',
    });
  }
  return res.status(status).json({ error: message, code: 'AI_ERROR' });
}

// Fast low-latency hint generator (gemini-3.5-flash-lite)
app.post('/api/coach/hint', async (req: Request, res: Response) => {
  try {
    const ai = getGeminiClient();
    if (!ai) {
      return res.status(503).json({
        error: 'Gemini API key is not configured in this environment. You can still use built-in game hints!',
        code: 'NO_KEY',
      });
    }

    const { gameTitle, question, context } = req.body ?? {};
    if (!question || typeof question !== 'string') {
      return res.status(400).json({ error: 'A question prompt is required.' });
    }

    const interaction = await ai.interactions.create({
      model: 'gemini-3.5-flash-lite',
      input: `Game: ${String(gameTitle || 'Educational Game').slice(0, 60)}\nQuestion: ${question.slice(0, 500)}\nContext: ${String(context || '').slice(0, 300)}\nGive one short, encouraging, nudge-style hint without revealing the final answer directly.`,
      system_instruction:
        'You are a cheerful arcade game tutor for students. Give a single crisp hint in 1-2 short sentences. Never state the final answer directly.',
      generation_config: { thinking_level: 'minimal' },
      store: false,
    });

    const text = interaction.output_text?.trim() || '';
    if (!text) {
      return res.status(502).json({ error: 'Empty response from AI tutor.' });
    }
    return res.json({ hint: text, model: 'gemini-3.5-flash-lite' });
  } catch (error) {
    return handleGeminiError(res, error);
  }
});

// Multi-turn Study Coach chatbot (gemini-helium)
app.post('/api/coach/chat', async (req: Request, res: Response) => {
  try {
    const ai = getGeminiClient();
    if (!ai) {
      return res.status(503).json({
        error: 'AI Study Coach needs a configured GEMINI_API_KEY in Settings > Secrets.',
        code: 'NO_KEY',
      });
    }

    const { messages, studentSummary } = req.body ?? {};
    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: 'Conversation messages are required.' });
    }

    const boundedHistory = messages.slice(-10).map((m: { role?: string; text?: string }) => ({
      role: m.role === 'assistant' ? 'assistant' : 'user',
      text: String(m.text || '').slice(0, 800),
    }));

    const formattedTranscript = boundedHistory
      .map((m) => `${m.role === 'assistant' ? 'Coach' : 'Student'}: ${m.text}`)
      .join('\n');

    const latestUserPrompt =
      boundedHistory[boundedHistory.length - 1]?.text || 'Give me a quick study tip.';

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: `Student Profile Summary: ${JSON.stringify(studentSummary || {}).slice(0, 900)}\n\nConversation so far:\n${formattedTranscript}\n\nRespond to the student's latest message: "${latestUserPrompt}"`,
      system_instruction:
        'You are Coach Nova, a friendly, encouraging educational game coach inside GameMind AI. Help students understand math, memory strategies, logic puzzles, vocabulary, beginner coding concepts, and general science. Keep answers clear, upbeat, concise (under 140 words), and actionable. Remind students that predictions in the app are statistical baseline estimates from gameplay.',
      generation_config: { thinking_level: 'low' },
      store: false,
    });

    const reply = interaction.output_text?.trim() || '';
    if (!reply) {
      return res.status(502).json({ error: 'Empty response from AI coach.' });
    }
    return res.json({ reply, model: 'gemini-helium' });
  } catch (error) {
    return handleGeminiError(res, error);
  }
});

// Personalized learning analytics narrative (gemini-helium)
app.post('/api/coach/analyze', async (req: Request, res: Response) => {
  try {
    const ai = getGeminiClient();
    if (!ai) {
      return res.status(503).json({
        error: 'Gemini API key is not configured in Settings > Secrets.',
        code: 'NO_KEY',
      });
    }

    const { analytics } = req.body ?? {};
    if (!analytics || typeof analytics !== 'object') {
      return res.status(400).json({ error: 'Analytics payload is required.' });
    }

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: `Analyze this student's gameplay metrics and write a short, supportive coaching plan (strengths, areas to practice, and next 3 concrete game goals). Keep it honest if sample size is small:\n${JSON.stringify(analytics).slice(0, 2200)}`,
      system_instruction:
        'You are an educational analytics coach for GameMind AI. Never claim to use a trained clinical or scientific ML model; treat scores as practice indicators. Return crisp, well-structured JSON.',
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            headline: { type: 'string' },
            strengths: { type: 'string' },
            focusArea: { type: 'string' },
            actionSteps: {
              type: 'array',
              items: { type: 'string' },
            },
          },
          required: ['headline', 'strengths', 'focusArea', 'actionSteps'],
        },
      },
    });

    const raw = interaction.output_text?.trim() || '{}';
    const parsed = JSON.parse(raw);
    return res.json({ analysis: parsed, model: 'gemini-helium' });
  } catch (error) {
    return handleGeminiError(res, error);
  }
});

// Health endpoint
app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ ok: true, aiConfigured: Boolean(getGeminiClient()) });
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`GameMind AI server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '1mb' }));

interface CandidateSummary {
  id: string;
  name: string;
  role: string;
  teaches: string;
  teachesLevel: string;
  wantsToLearn: string;
  bio: string;
  availability: string;
  format: string;
  mode: 'mutual' | 'oneway';
}

interface UserProfileSummary {
  name: string;
  taughtSkills: Array<{ name: string; level: string; category: string }>;
  learningGoals: string[];
  preferredFormat: string;
  weeklyWindows: string;
}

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

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, aiConfigured: Boolean(getGeminiClient()) });
});

app.post('/api/ai-matches', async (req, res) => {
  const ai = getGeminiClient();
  if (!ai) {
    res.status(503).json({
      error:
        'Gemini AI matching requires GEMINI_API_KEY in Settings > Secrets. Showing curated baseline matches.',
    });
    return;
  }

  const body = req.body as {
    userProfile?: UserProfileSummary;
    candidates?: CandidateSummary[];
  };

  if (!body?.userProfile || !Array.isArray(body?.candidates) || body.candidates.length === 0) {
    res.status(400).json({ error: 'Invalid match request payload.' });
    return;
  }

  const { userProfile, candidates } = body;

  const prompt = [
    'Analyze peer-to-peer skill exchange compatibility between the current learner/mentor and each candidate.',
    '',
    'Current User Profile:',
    `- Name: ${userProfile.name}`,
    `- Can Teach: ${userProfile.taughtSkills.map((s) => `${s.name} (${s.level})`).join(', ') || 'None specified'}`,
    `- Wants to Learn: ${userProfile.learningGoals.join(', ') || 'None specified'}`,
    `- Preferred Format: ${userProfile.preferredFormat}`,
    `- Weekly Availability: ${userProfile.weeklyWindows}`,
    '',
    'Candidates:',
    ...candidates.map(
      (c) =>
        `[${c.id}] ${c.name} (${c.role}) | Mode: ${c.mode} | Teaches: ${c.teaches} (${c.teachesLevel}) | Wants: ${c.wantsToLearn} | Availability: ${c.availability} | Format: ${c.format} | Bio: ${c.bio}`
    ),
    '',
    'For every candidate, compute an integer matchScore from 65 to 99 reflecting skill complementarity, proficiency alignment, and schedule/format overlap. Write a concise 1-sentence matchRationale explaining why they complement the user, and a friendly 1-sentence suggestedIcebreaker message the user can send when proposing a swap.',
  ].join('\n');

  try {
    const interaction = await ai.interactions.create({
      model: 'gemini-4-hydrogen',
      system_instruction:
        'You are the Skill Exchange matching analyst. Return accurate, helpful, concise JSON matching insights strictly matching the requested schema.',
      input: prompt,
      generation_config: {
        thinking_level: 'low',
      },
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            matches: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  candidateId: { type: 'string' },
                  matchScore: { type: 'integer' },
                  matchRationale: { type: 'string' },
                  suggestedIcebreaker: { type: 'string' },
                },
                required: ['candidateId', 'matchScore', 'matchRationale', 'suggestedIcebreaker'],
              },
            },
          },
          required: ['matches'],
        },
      },
    });

    const rawText = interaction.output_text?.trim() || '{}';
    const parsed = JSON.parse(rawText) as {
      matches?: Array<{
        candidateId: string;
        matchScore: number;
        matchRationale: string;
        suggestedIcebreaker: string;
      }>;
    };

    res.json({
      matches: Array.isArray(parsed.matches) ? parsed.matches : [],
      model: 'gemini-4-hydrogen',
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to compute Gemini AI matches.';
    console.error('Gemini AI matching error:', message);
    res.status(502).json({
      error: 'Unable to reach Gemini AI matching right now. Please try again shortly.',
      detail: message,
    });
  }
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
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Skill Exchange server listening on http://0.0.0.0:${port}`);
  });
}

startServer();

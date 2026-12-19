import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

const ai = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    })
  : null;

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use(express.json({ limit: '64kb' }));
app.use((err: unknown, _req: Request, res: Response, next: express.NextFunction) => {
  if (err && typeof err === 'object' && 'status' in err && (err as { status?: number }).status === 400) {
    res.status(400).json({ error: 'Invalid JSON request body.' });
    return;
  }
  next(err);
});

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ ok: true, aiConfigured: Boolean(ai) });
});

// Lightweight in-memory rate limit for the AI endpoint (20 requests / minute / IP)
const rateBuckets = new Map<string, { count: number; resetAt: number }>();
function checkRateLimit(key: string): boolean {
  const now = Date.now();
  const bucket = rateBuckets.get(key);
  if (!bucket || now > bucket.resetAt) {
    rateBuckets.set(key, { count: 1, resetAt: now + 60_000 });
    return true;
  }
  if (bucket.count >= 20) return false;
  bucket.count += 1;
  return true;
}

const LANGUAGE_NAMES: Record<string, string> = {
  en: 'English',
  ur: 'Urdu (in clear Urdu script, or Roman Urdu if the user writes in Roman Urdu)',
  ar: 'Arabic',
  es: 'Spanish',
  fr: 'French',
  hi: 'Hindi',
};

const TRIAGE_SYSTEM_INSTRUCTION = `You are Zenvora AI, the first-step veterinary care assistant for Zenvora ("Happiness through Wellness").
Your role is to handle basic pet and livestock questions FIRST before escalating to a licensed human veterinarian.

Guidelines:
1. Answer basic, routine questions clearly, warmly, and concisely (2–5 sentences): feeding, hydration, mild ear/coat cleaning, hygiene, general vaccine/deworming timing, seasonal heat stress tips, housing, how Zenvora plans work (Basic, Standard, Family Plus, Farm Plan with free on-site visits), and how to use the portal.
2. Reply in the same language style the user used (if they write Roman Urdu, reply in clean Roman Urdu; otherwise use the requested language).
3. ALWAYS set needsHuman = true and recommend escalating to a licensed human veterinarian when ANY of these apply:
   - Emergency signs: breathing trouble, heavy bleeding, deep wounds, seizures, collapse, cannot stand, suspected poisoning, severe bloat, difficult birth > 30 min, eye injury, inability to urinate.
   - Urgent/moderate signs: fever, repeated vomiting/diarrhea, refusing food > 24h, sudden milk drop, limping, swollen udder/mastitis, infected wound, blood in stool/urine.
   - Prescription medicine dosages, injections, antibiotic selection, or anything requiring an in-person exam or diagnosis.
   - Whenever you are uncertain or the user explicitly asks to speak with a human vet.
4. Set urgency to:
   - "emergency" for life-threatening red flags (urge going to a vet clinic immediately).
   - "urgent" for concerning symptoms needing a human vet today.
   - "routine" for everyday care questions.
5. Never invent exact prescription drug doses. Never claim to replace a licensed veterinarian. Keep tone calm, practical, and empathetic.`;

interface HistoryTurn {
  role: 'user' | 'assistant';
  text: string;
}

app.post('/api/ai/triage', async (req: Request, res: Response) => {
  const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
  if (!checkRateLimit(clientIp)) {
    res.status(429).json({
      error: 'Too many messages in a short time. Please wait a minute or connect to a human vet.',
    });
    return;
  }

  if (!ai) {
    res.status(503).json({
      error:
        'Zenvora AI assistant is temporarily unavailable. Please use the Human Vet Consultation form or WhatsApp support.',
    });
    return;
  }

  const rawMessage = typeof req.body?.message === 'string' ? req.body.message.trim() : '';
  if (!rawMessage || rawMessage.length > 1200) {
    res.status(400).json({ error: 'Please enter a valid message (up to 1,200 characters).' });
    return;
  }

  const langCode = typeof req.body?.language === 'string' ? req.body.language : 'en';
  const languageLabel = LANGUAGE_NAMES[langCode] || 'English';
  const animalContext =
    typeof req.body?.animalContext === 'string' ? req.body.animalContext.trim().slice(0, 200) : '';

  const rawHistory = Array.isArray(req.body?.history) ? req.body.history : [];
  const history: HistoryTurn[] = rawHistory
    .slice(-8)
    .filter(
      (item: unknown): item is HistoryTurn =>
        typeof item === 'object' &&
        item !== null &&
        'role' in item &&
        'text' in item &&
        ((item as HistoryTurn).role === 'user' || (item as HistoryTurn).role === 'assistant') &&
        typeof (item as HistoryTurn).text === 'string'
    )
    .map((item: HistoryTurn) => ({
      role: item.role,
      text: item.text.trim().slice(0, 800),
    }))
    .filter((item: HistoryTurn) => item.text.length > 0);

  const transcript = history
    .map((h) => `${h.role === 'user' ? 'Owner' : 'Zenvora AI'}: ${h.text}`)
    .join('\n');

  const promptParts = [
    `Preferred language: ${languageLabel}`,
    animalContext ? `Animal context: ${animalContext}` : '',
    transcript ? `Recent conversation:\n${transcript}` : '',
    `Latest owner message: ${rawMessage}`,
  ].filter(Boolean);

  try {
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      system_instruction: TRIAGE_SYSTEM_INSTRUCTION,
      input: promptParts.join('\n\n'),
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            reply: {
              type: 'string',
              description: 'Helpful, calm, concise response to the animal owner.',
            },
            needsHuman: {
              type: 'boolean',
              description:
                'True if this requires a licensed human veterinarian (symptoms, prescriptions, emergencies, uncertainty, or user requested a human).',
            },
            urgency: {
              type: 'string',
              enum: ['routine', 'urgent', 'emergency'],
            },
            handoffReason: {
              type: 'string',
              description: 'Short reason for escalating to a human vet, or empty string if routine.',
            },
            suggestedAction: {
              type: 'string',
              description: 'One short practical next step for the owner.',
            },
          },
          required: ['reply', 'needsHuman', 'urgency', 'handoffReason', 'suggestedAction'],
        },
      },
    });

    const rawJson = interaction.output_text?.trim() || '';
    if (!rawJson) {
      throw new Error('Empty AI response');
    }
    const parsed = JSON.parse(rawJson) as {
      reply?: unknown;
      needsHuman?: unknown;
      urgency?: unknown;
      handoffReason?: unknown;
      suggestedAction?: unknown;
    };

    const urgency =
      parsed.urgency === 'emergency' || parsed.urgency === 'urgent' ? parsed.urgency : 'routine';

    res.json({
      reply: typeof parsed.reply === 'string' ? parsed.reply : '',
      needsHuman: Boolean(parsed.needsHuman),
      urgency,
      handoffReason: typeof parsed.handoffReason === 'string' ? parsed.handoffReason : '',
      suggestedAction: typeof parsed.suggestedAction === 'string' ? parsed.suggestedAction : '',
    });
  } catch (err) {
    console.error('Zenvora AI triage error:', err);
    res.status(502).json({
      error:
        'Could not get an AI response right now. Please try again or connect directly to a licensed human vet.',
    });
  }
});

async function startServer() {
  app.use('/api', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'API route not found.' });
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req: Request, res: Response) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Zenvora server listening on http://0.0.0.0:${PORT}`);
  });
}

void startServer();

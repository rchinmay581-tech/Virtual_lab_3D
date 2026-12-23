import 'dotenv/config';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import type { Request, Response } from 'express';
import { GoogleGenAI } from '@google/genai';
import { createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const MAX_MESSAGES = 14;
const MAX_MSG_LEN = 1200;
const MAX_FIELD_LEN = 400;

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function cleanText(val: unknown, maxLen = MAX_FIELD_LEN): string {
  if (typeof val !== 'string') return '';
  return val.replace(/\s+/g, ' ').trim().slice(0, maxLen);
}

interface TutorMessageInput {
  role: 'user' | 'assistant';
  text: string;
}

function validateMessages(raw: unknown): TutorMessageInput[] | null {
  if (!Array.isArray(raw) || raw.length === 0 || raw.length > MAX_MESSAGES) {
    return null;
  }
  const out: TutorMessageInput[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') return null;
    const role = (item as { role?: unknown }).role;
    const text = (item as { text?: unknown }).text;
    if ((role !== 'user' && role !== 'assistant') || typeof text !== 'string') return null;
    const trimmed = text.trim().slice(0, MAX_MSG_LEN);
    if (!trimmed) continue;
    out.push({ role, text: trimmed });
  }
  if (out.length === 0 || out[out.length - 1].role !== 'user') return null;
  return out;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  app.post('/api/tutor', async (req: Request, res: Response) => {
    try {
      const ai = getGeminiClient();
      if (!ai) {
        res.status(503).json({
          error:
            'AI Tutor is not configured yet. Please add GEMINI_API_KEY in Settings > Secrets and retry.',
        });
        return;
      }

      const body = req.body as Record<string, unknown> | undefined;
      const messages = validateMessages(body?.messages);
      if (!messages) {
        res.status(400).json({ error: 'Please enter a valid question for the AI Tutor.' });
        return;
      }

      const expRaw =
        body?.experiment && typeof body.experiment === 'object'
          ? (body.experiment as Record<string, unknown>)
          : {};
      const title = cleanText(expRaw.title, 180) || 'Virtual Science Experiment';
      const discipline = cleanText(expRaw.discipline, 40) || 'Science';
      const summary = cleanText(expRaw.summary, 400);
      const formula = cleanText(expRaw.formula, 200);
      const labMode = body?.labMode === 'exam' ? 'exam' : 'practice';
      const languageName = cleanText(body?.languageName, 80) || 'English';

      const steps = Array.isArray(expRaw.steps)
        ? expRaw.steps
            .slice(0, 8)
            .map((s) => cleanText(s, 220))
            .filter(Boolean)
        : [];
      const reagentVolumes = Array.isArray(expRaw.reagentVolumes)
        ? expRaw.reagentVolumes
            .slice(0, 12)
            .map((r) => {
              if (!r || typeof r !== 'object') return '';
              const rec = r as Record<string, unknown>;
              const reagent = cleanText(rec.reagent, 120);
              const volume = cleanText(rec.volume, 80);
              return reagent && volume ? `${reagent}: ${volume}` : '';
            })
            .filter(Boolean)
        : [];
      const liveReadouts = Array.isArray(expRaw.liveReadouts)
        ? expRaw.liveReadouts
            .slice(0, 8)
            .map((r) => cleanText(r, 120))
            .filter(Boolean)
        : [];

      const contextLines = [
        `Active Experiment: ${discipline} — ${title}`,
        summary ? `Aim: ${summary}` : '',
        formula ? `Formula: ${formula}` : '',
        reagentVolumes.length > 0 ? `Reagent Volumes:\n- ${reagentVolumes.join('\n- ')}` : '',
        steps.length > 0 ? `Procedure Steps:\n${steps.map((s, i) => `${i + 1}. ${s}`).join('\n')}` : '',
        liveReadouts.length > 0 ? `Live Apparatus Readings: ${liveReadouts.join(' | ')}` : '',
        `Mode: ${labMode === 'exam' ? 'EXAM MODE (do NOT reveal the final hidden numeric result or exact unknown answer; only coach concepts, formulas, safety, and reagent handling).' : 'PRACTICE MODE (give clear step-by-step explanations, reagent volumes in mL, calculations, and viva tips).'}`,
      ].filter(Boolean);

      const systemInstruction = [
        'You are the OmniLab 3D Science Lab Tutor helping a school/college student perform Physics, Chemistry, and Biology virtual experiments.',
        `Always reply clearly in ${languageName}. Keep standard chemical formulas (HCl, NaOH, H₂SO₄, etc.) and units (mL, g, °C, V, A) exact.`,
        'Be concise, friendly, and practical (short paragraphs or bullet points). Use plain markdown (**bold** and bullet lists) — no HTML.',
        'When asked about Chemistry volumes, give the exact mL / drop / gram values from the active experiment context.',
        '',
        contextLines.join('\n'),
      ].join('\n');

      const transcript = messages
        .map((m) => `${m.role === 'user' ? 'Student' : 'Tutor'}: ${m.text}`)
        .join('\n\n');

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        system_instruction: systemInstruction,
        input: transcript,
        generation_config: { thinking_level: 'low' },
        store: false,
      });

      const reply = interaction.output_text?.trim();
      if (!reply) {
        res.status(502).json({ error: 'The AI Tutor returned an empty response. Please try again.' });
        return;
      }

      res.json({ reply });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unexpected server error';
      console.error('AI Tutor error:', msg);
      if (/429|RESOURCE_EXHAUSTED|quota/i.test(msg)) {
        res.status(429).json({
          error:
            'AI Tutor rate/quota limit reached. Please wait a moment or check your API key billing in Settings > Secrets.',
        });
        return;
      }
      if (/403|401|API_KEY_INVALID|PERMISSION_DENIED/i.test(msg)) {
        res.status(403).json({
          error:
            'Invalid or unauthorized Gemini API key. Please check GEMINI_API_KEY in Settings > Secrets.',
        });
        return;
      }
      res.status(500).json({ error: 'Could not reach the AI Tutor right now. Please try again.' });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`OmniLab 3D server listening on http://0.0.0.0:${PORT}`);
  });
}

void startServer();

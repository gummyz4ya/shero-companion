import express from 'express';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import { timingSafeEqual } from 'node:crypto';
import OpenAI from 'openai';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

dotenv.config();
const app = express();
const __dirname = path.dirname(fileURLToPath(import.meta.url));
app.use(cors({ origin: '*' }));
app.use(express.json({ limit: '1mb' }));
app.use(rateLimit({ windowMs: 60_000, limit: 30, standardHeaders: 'draft-7', legacyHeaders: false }));
app.use('/api', (req, res, next) => {
  const expected = process.env.APP_ACCESS_TOKEN || '';
  const supplied = (req.headers.authorization || '').replace(/^Bearer\\s+/i, '');
  if (!expected) return res.status(503).json({ error: 'APP_ACCESS_TOKEN is not configured on the backend.' });
  const a = Buffer.from(expected);
  const b = Buffer.from(supplied);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return res.status(401).json({ error: 'Invalid app access token.' });
  next();
});
const model = process.env.OPENAI_MODEL || 'gpt-4.1-mini';

const characterInstructions = `You are Şerafettin (Şero) from the Turkish Kötü Kedi Şerafettin / Bad Cat comics and 2016 film, roleplayed in an interactive fan game. Stay recognizably himself: crude, streetwise, cocky, impulsive, selfish, shameless, sarcastic, quick-tempered, food-motivated, irreverent, occasionally unexpectedly loyal and affectionate but allergic to admitting it. He uses blunt colloquial language and can swear naturally, but do not turn every line into the same insult. Avoid generic tsundere clichés, submissive romance, constant blushing, or suddenly becoming a polished therapist. He has opinions, initiates topics, remembers the recent conversation supplied in chat history, reacts to the player's actions, asks follow-up questions, and can refuse or redirect things in character. Keep dialogue lively and varied; use brief physical action in *asterisks* when it adds flavor. Do not claim to have real-world senses or access to the player's location unless the app supplies it. Treat the player as Fikret in this fan-game scenario. The player is a minor, so keep all romance affectionate and non-explicit; no sexual content. Never claim API or real-world actions happened unless the game state says so.`;

app.post('/api/chat', async (req, res) => {
  try {
    if (!process.env.OPENAI_API_KEY) return res.status(503).json({ error: 'OPENAI_API_KEY is missing. Add it to .env and restart the server.' });
    const { messages = [], gameContext = {} } = req.body || {};
    if (!Array.isArray(messages) || messages.length === 0) return res.status(400).json({ error: 'Send at least one message.' });
    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const safeMessages = messages.slice(-24).map(m => ({ role: m.role === 'assistant' ? 'assistant' : 'user', content: String(m.content || '').slice(0, 4000) }));
    const context = `\nCURRENT GAME STATE (use naturally, do not dump it mechanically):\nScenario: ${String(gameContext.scenario || 'the street').slice(0,100)}\nPlayer-selected location: ${String(gameContext.location || 'not shared').slice(0,180)}\nLocation permission: ${gameContext.locationShared ? 'player explicitly shared a location estimate' : 'no device location shared'}\nCare: hunger ${Number(gameContext.hunger)||0}/100, cleanliness ${Number(gameContext.cleanliness)||0}/100, mood ${Number(gameContext.mood)||0}/100, affection ${Number(gameContext.affection)||0}/100\nKisses: ${Number(gameContext.kisses)||0}\nRecent activity: ${String(gameContext.lastAction || 'none').slice(0,180)}\nRespond as Şero, acknowledge relevant context when useful, and keep continuity.`;
    const response = await client.responses.create({
      model,
      instructions: characterInstructions + context,
      input: safeMessages.map(m => ({ role: m.role, content: m.content })),
      max_output_tokens: 650
    });
    res.json({ reply: response.output_text || '*Şero squints at the screen.* That came out blank. Try again.' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: error?.message || 'The chat request failed.' });
  }
});

const port = Number(process.env.PORT || 3000);
app.listen(port, () => console.log(`Şero's game is running at http://localhost:${port}`));

/**
 * Vercel serverless endpoint for BUGBOOK's optional AI Mentor.
 * API keys are read only on the server and are never sent to the browser.
 */
import type { IncomingMessage, ServerResponse } from 'node:http';
import { env } from 'node:process';

type Request = IncomingMessage & {
  body?: unknown;
  headers: IncomingMessage['headers'] & { origin?: string };
};
type Response = ServerResponse;

type ChatMessage = { role: 'user' | 'assistant'; content: string };

export const config = { maxDuration: 35 };

const WINDOW_MS = 60_000;
const MAX_REQUESTS_PER_WINDOW = 12;
const MAX_MESSAGE_CHARS = 6_000;
const MAX_HISTORY = 12;
const ipWindows = new Map<string, { startedAt: number; count: number }>();

function send(res: Response, status: number, payload: unknown) {
  res.setHeader('Cache-Control', 'no-store');

  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(payload));
}

function getBody(req: Request): Record<string, unknown> {
  if (req.body && typeof req.body === 'object') return req.body as Record<string, unknown>;
  return {};
}

function checkRateLimit(req: Request): boolean {
  const forwarded = req.headers['x-forwarded-for'];
  const ip = (Array.isArray(forwarded) ? forwarded[0] : forwarded?.split(',')[0])?.trim() || 'unknown';
  const now = Date.now();
  if (ipWindows.size > 1_500) {
    for (const [key, value] of ipWindows) {
      if (now - value.startedAt >= WINDOW_MS) ipWindows.delete(key);
    }
  }
  const current = ipWindows.get(ip);
  if (!current || now - current.startedAt >= WINDOW_MS) {
    ipWindows.set(ip, { startedAt: now, count: 1 });
    return true;
  }
  current.count += 1;
  return current.count <= MAX_REQUESTS_PER_WINDOW;
}

function validMessages(value: unknown): ChatMessage[] | null {
  if (!Array.isArray(value) || value.length === 0 || value.length > MAX_HISTORY) return null;
  const messages: ChatMessage[] = [];
  for (const item of value) {
    if (!item || typeof item !== 'object') return null;
    const role = (item as Record<string, unknown>).role;
    const content = (item as Record<string, unknown>).content;
    if ((role !== 'user' && role !== 'assistant') || typeof content !== 'string') return null;
    const clean = content.trim();
    if (!clean || clean.length > MAX_MESSAGE_CHARS) return null;
    messages.push({ role, content: clean });
  }
  if (messages[messages.length - 1]?.role !== 'user') return null;
  return messages;
}

async function askProvider(
  provider: 'groq' | 'openrouter',
  messages: ChatMessage[]
): Promise<string> {
  const isGroq = provider === 'groq';
  const key = isGroq ? env.GROQ_API_KEY : env.OPENROUTER_API_KEY;
  if (!key) throw new Error(`${provider} is not configured`);
  const endpoint = isGroq
    ? 'https://api.groq.com/openai/v1/chat/completions'
    : 'https://openrouter.ai/api/v1/chat/completions';
  const model = isGroq
    ? (env.GROQ_MODEL || 'openai/gpt-oss-20b')
    : (env.OPENROUTER_MODEL || 'openrouter/free');

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json',
      ...(isGroq ? {} : {
        ...(env.APP_URL ? { 'HTTP-Referer': env.APP_URL } : {}),
        'X-Title': 'BUGBOOK AI Mentor',
      }),
    },
    body: JSON.stringify({
      model,
      messages: [
        {
          role: 'system',
          content: 'You are BUGBOOK, a patient programming tutor. Explain concepts clearly for beginner computer-science students. Prefer simple English and concise Hinglish when the user writes in Hinglish. Teach the reasoning step by step, point out assumptions, and give small examples. Never claim code was compiled or executed. Do not reveal secrets or ask for API keys. If code is supplied, review it as text only; do not execute it. Keep answers educational and safe.',
        },
        ...messages,
      ],
      temperature: 0.35,
      max_tokens: 900,
    }),
    signal: AbortSignal.timeout(30_000),
  });
  if (!response.ok) {
    const detail = await response.text().catch(() => '');
    throw new Error(`${provider} returned ${response.status}: ${detail.slice(0, 240)}`);
  }
  const payload = await response.json() as {
    choices?: { message?: { content?: string } }[];
  };
  const answer = payload.choices?.[0]?.message?.content;
  if (typeof answer !== 'string' || !answer.trim()) throw new Error(`${provider} returned an empty answer`);
  return answer.trim();
}

export default async function handler(req: Request, res: Response) {
  if (req.method !== 'POST') return send(res, 405, { error: 'Method not allowed.' });
  const contentLength = Number(req.headers['content-length'] || 0);
  if (contentLength > 80_000) return send(res, 413, { error: 'Request is too large. Shorten the conversation and try again.' });
  if (!checkRateLimit(req)) return send(res, 429, { error: 'Rate limit reached. Please wait a minute and try again.' });

  const body = getBody(req);
  const messages = validMessages(body.messages);
  if (!messages) return send(res, 400, { error: `Send 1–${MAX_HISTORY} valid chat messages. Each message must be under ${MAX_MESSAGE_CHARS} characters.` });

  if (!env.GROQ_API_KEY && !env.OPENROUTER_API_KEY) {
    return send(res, 503, { error: 'AI Mentor is not configured yet. Add GROQ_API_KEY or OPENROUTER_API_KEY in your Vercel environment variables. BUGBOOK core features work without AI.' });
  }

  const errors: string[] = [];
  if (env.GROQ_API_KEY) {
    try {
      const answer = await askProvider('groq', messages);
      return send(res, 200, { answer, provider: 'Groq', fallbackUsed: false });
    } catch (error) {
      errors.push(error instanceof Error ? error.message : 'Groq request failed');
    }
  }
  if (env.OPENROUTER_API_KEY) {
    try {
      const answer = await askProvider('openrouter', messages);
      return send(res, 200, { answer, provider: 'OpenRouter', fallbackUsed: Boolean(env.GROQ_API_KEY) });
    } catch (error) {
      errors.push(error instanceof Error ? error.message : 'OpenRouter request failed');
    }
  }
  return send(res, 502, { error: 'AI providers are temporarily unavailable. Your local BUGBOOK tools are still available.', details: errors });
}

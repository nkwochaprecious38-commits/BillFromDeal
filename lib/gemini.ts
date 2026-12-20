import 'server-only';

const MODEL = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
export const geminiConfigured = () => !!process.env.GEMINI_API_KEY;

export class GeminiError extends Error { constructor(m: string, public status = 502) { super(m); } }

type Part = { text: string } | { inline_data: { mime_type: string; data: string } };

/** Calls Gemini's REST API. The key stays on the server. */
export async function gemini(parts: Part[], opts: { json?: unknown; temperature?: number } = {}): Promise<string> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new GeminiError('AI is not configured on this server (GEMINI_API_KEY is missing).', 503);
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-goog-api-key': key },
    body: JSON.stringify({
      contents: [{ role: 'user', parts }],
      generationConfig: { temperature: opts.temperature ?? 0.1, ...(opts.json ? { responseMimeType: 'application/json', responseSchema: opts.json } : {}) },
    }),
    signal: AbortSignal.timeout(60_000),
  }).catch(() => { throw new GeminiError('Could not reach the AI service. Please try again.'); });
  if (!res.ok) {
    const body = await res.text().catch(() => '');
    if (res.status === 429) throw new GeminiError('The AI service is busy or over quota. Please try again shortly.', 429);
    if (res.status === 400 || res.status === 403) throw new GeminiError('The AI service rejected the request. Check the API key and model name.', 502);
    throw new GeminiError(`AI request failed (${res.status}). ${body.slice(0, 120)}`);
  }
  const json = await res.json();
  const text = json?.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text ?? '').join('') ?? '';
  if (!text) throw new GeminiError('The AI returned an empty response. Try again or enter the deal manually.');
  return text;
}

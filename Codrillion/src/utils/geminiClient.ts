const GEMINI_ENDPOINT =
  'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent';

interface GeminiOptions {
  apiKey: string;
  prompt: string;
  temperature?: number;
  maxOutputTokens?: number;
  responseMimeType?: string;
}

export async function callGemini({
  apiKey,
  prompt,
  temperature = 0.7,
  maxOutputTokens,
  responseMimeType,
}: GeminiOptions): Promise<{ ok: boolean; status: number; text: string | null }> {
  const generationConfig: Record<string, unknown> = { temperature };
  if (maxOutputTokens !== undefined) generationConfig.maxOutputTokens = maxOutputTokens;
  if (responseMimeType) generationConfig.responseMimeType = responseMimeType;

  const response = await fetch(`${GEMINI_ENDPOINT}?key=${apiKey}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig,
    }),
  });

  if (!response.ok) {
    return { ok: false, status: response.status, text: null };
  }

  const data = await response.json();
  const text: string | null = data?.candidates?.[0]?.content?.parts?.[0]?.text ?? null;
  return { ok: true, status: response.status, text };
}

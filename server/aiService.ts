import { GoogleGenAI, ThinkingLevel, type GenerateContentResponse } from '@google/genai';

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('GEMINI_API_KEY is not configured in the server environment. Set it in Settings > Secrets.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function parseGeminiErrorDetails(err: unknown): { code?: number; status?: string; message: string } {
  const rawMessage = err instanceof Error ? err.message : String(err || 'AI generation failed');
  const trimmed = rawMessage.trim();
  if (trimmed.startsWith('{')) {
    try {
      const parsed = JSON.parse(trimmed) as {
        error?: { code?: number; status?: string; message?: string };
        code?: number;
        status?: string;
        message?: string;
      };
      const inner = parsed.error || parsed;
      return {
        code: typeof inner.code === 'number' ? inner.code : undefined,
        status: typeof inner.status === 'string' ? inner.status : undefined,
        message: typeof inner.message === 'string' ? inner.message : rawMessage,
      };
    } catch {
      // Fall back to raw message below
    }
  }
  const codeMatch = rawMessage.match(/\b(400|401|403|404|429|500|502|503|504)\b/);
  return {
    code: codeMatch ? Number(codeMatch[1]) : undefined,
    message: rawMessage,
  };
}

export function isTransientGeminiError(err: unknown): boolean {
  const { code, status, message } = parseGeminiErrorDetails(err);
  if (code === 503 || code === 502 || code === 504 || code === 500 || code === 429) {
    return true;
  }
  if (status === 'UNAVAILABLE' || status === 'RESOURCE_EXHAUSTED' || status === 'INTERNAL') {
    return true;
  }
  return /high demand|temporarily unavailable|unavailable|overloaded|try again later|rate limit|timeout/i.test(
    message
  );
}

export function formatGeminiApiError(err: unknown): { statusCode: number; message: string } {
  const { code, status, message } = parseGeminiErrorDetails(err);
  if (message.includes('GEMINI_API_KEY')) {
    return { statusCode: 503, message };
  }
  if (code === 503 || status === 'UNAVAILABLE' || /high demand|unavailable|overloaded/i.test(message)) {
    return {
      statusCode: 503,
      message: 'Gemini AI is temporarily experiencing high demand. Please retry in a few seconds.',
    };
  }
  if (code === 429 || status === 'RESOURCE_EXHAUSTED') {
    return {
      statusCode: 429,
      message: 'Gemini API rate or quota limit reached. Please wait a moment or check Settings > Secrets.',
    };
  }
  if (code === 403 || status === 'PERMISSION_DENIED' || /api key/i.test(message)) {
    return {
      statusCode: 403,
      message: 'Gemini API access denied. Check your API key in Settings > Secrets.',
    };
  }
  return {
    statusCode: code && code >= 400 && code < 600 ? code : 500,
    message: message || 'Unable to generate AI response right now.',
  };
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function generateWithRetryAndFallback(params: {
  call: (model: string, useThinkingConfig: boolean) => Promise<GenerateContentResponse>;
  wait?: (ms: number) => Promise<void>;
}): Promise<GenerateContentResponse> {
  const wait = params.wait || sleep;
  const attempts: { model: string; useThinkingConfig: boolean; delayBeforeMs: number }[] = [
    { model: 'gemini-4-hydrogen', useThinkingConfig: true, delayBeforeMs: 0 },
    { model: 'gemini-4-hydrogen', useThinkingConfig: true, delayBeforeMs: 450 },
    { model: 'gemini-3.1-flash-lite', useThinkingConfig: false, delayBeforeMs: 250 },
  ];

  let lastError: unknown;
  for (const attempt of attempts) {
    if (attempt.delayBeforeMs > 0) {
      await wait(attempt.delayBeforeMs);
    }
    try {
      return await params.call(attempt.model, attempt.useThinkingConfig);
    } catch (err) {
      lastError = err;
      if (!isTransientGeminiError(err)) {
        throw err;
      }
    }
  }
  throw lastError;
}

export async function generateSupportChatReply(params: {
  assistantName: string;
  personality: string;
  tone: string;
  language: string;
  businessDescription: string;
  knowledgeText: string;
  fallbackMessage: string;
  history: { sender: string; text: string }[];
  userMessage: string;
}): Promise<{ reply: string; capturedLeadHint: boolean; handoffSuggested: boolean }> {
  const ai = getAiClient();

  const systemInstruction = [
    `You are ${params.assistantName}, an AI customer support and sales assistant.`,
    `Personality: ${params.personality}. Tone: ${params.tone}. Respond in ${params.language}.`,
    `Business context: ${params.businessDescription}`,
    params.knowledgeText ? `Knowledge base & FAQs:\n${params.knowledgeText}` : '',
    `Rules: Be accurate, concise, and helpful. Never fabricate prices or policies not in the business context. If the customer asks for a human or an unsupported topic, politely suggest connecting with a human agent or say: "${params.fallbackMessage}".`,
  ]
    .filter(Boolean)
    .join('\n\n');

  const transcript = params.history
    .slice(-8)
    .map((m) => `${m.sender === 'customer' ? 'Customer' : 'Assistant'}: ${m.text}`)
    .join('\n');

  const prompt = transcript
    ? `${transcript}\nCustomer: ${params.userMessage}\nAssistant:`
    : `Customer: ${params.userMessage}\nAssistant:`;

  const response = await generateWithRetryAndFallback({
    call: (model, useThinkingConfig) =>
      ai.models.generateContent({
        model,
        contents: prompt,
        config: {
          systemInstruction,
          ...(useThinkingConfig ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } } : {}),
        },
      }),
  });

  const reply = (response.text || '').trim() || params.fallbackMessage;
  const lower = params.userMessage.toLowerCase();
  const capturedLeadHint = /email|phone|call|demo|quote|pricing|book|appointment/i.test(lower);
  const handoffSuggested = /human|agent|representative|manager|complaint/i.test(lower);

  return { reply, capturedLeadHint, handoffSuggested };
}

export async function generateBusinessEmail(params: {
  purpose: string;
  recipient: string;
  tone: string;
  language: string;
  details: string;
  businessName: string;
}): Promise<{ subject: string; body: string }> {
  const ai = getAiClient();

  const prompt = `Draft a business email for "${params.businessName}".
Purpose: ${params.purpose}
Recipient: ${params.recipient}
Tone: ${params.tone}
Language: ${params.language}
Key details: ${params.details}

Return JSON with keys "subject" and "body". Do not use markdown code fences.`;

  const response = await generateWithRetryAndFallback({
    call: (model, useThinkingConfig) =>
      ai.models.generateContent({
        model,
        contents: prompt,
        config: {
          systemInstruction:
            'You write crisp, high-converting, respectful business emails. Always respond in valid JSON with "subject" and "body".',
          responseMimeType: 'application/json',
          ...(useThinkingConfig ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } } : {}),
        },
      }),
  });

  const raw = (response.text || '{}').trim();
  const parsed = JSON.parse(raw) as { subject?: string; body?: string };
  if (!parsed.subject || !parsed.body) {
    throw new Error('AI returned an incomplete email draft.');
  }
  return { subject: parsed.subject, body: parsed.body };
}

export async function generateExecutiveReport(params: {
  businessName: string;
  dateRangeLabel: string;
  metricsSummary: Record<string, number | string>;
}): Promise<{ summary: string; recommendations: string[] }> {
  const ai = getAiClient();

  const prompt = `Analyze these verified CRM and automation metrics for "${params.businessName}" (${params.dateRangeLabel}):
${JSON.stringify(params.metricsSummary, null, 2)}

Write an executive summary grounded strictly in these exact numbers (do not invent any metrics or percentages not derivable from the input), and provide 3 concrete operational recommendations.
Return JSON with keys "summary" (string) and "recommendations" (string array of 3 items).`;

  const response = await generateWithRetryAndFallback({
    call: (model, useThinkingConfig) =>
      ai.models.generateContent({
        model,
        contents: prompt,
        config: {
          systemInstruction:
            'You are a business operations analyst. Only reference numbers present in the input payload. Never invent statistics.',
          responseMimeType: 'application/json',
          ...(useThinkingConfig ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } } : {}),
        },
      }),
  });

  const raw = (response.text || '{}').trim();
  const parsed = JSON.parse(raw) as { summary?: string; recommendations?: string[] };
  if (!parsed.summary || !Array.isArray(parsed.recommendations)) {
    throw new Error('AI report generation returned unexpected format.');
  }
  return {
    summary: parsed.summary,
    recommendations: parsed.recommendations.slice(0, 3),
  };
}

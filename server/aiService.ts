import { GoogleGenAI, ThinkingLevel } from '@google/genai';

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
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

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: prompt,
    config: {
      systemInstruction,
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
    },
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

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: prompt,
    config: {
      systemInstruction: 'You write crisp, high-converting, respectful business emails. Always respond in valid JSON with "subject" and "body".',
      responseMimeType: 'application/json',
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
    },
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

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: prompt,
    config: {
      systemInstruction: 'You are a business operations analyst. Only reference numbers present in the input payload. Never invent statistics.',
      responseMimeType: 'application/json',
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
    },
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

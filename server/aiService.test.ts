import test from 'node:test';
import assert from 'node:assert/strict';
import type { GenerateContentResponse } from '@google/genai';
import { formatGeminiApiError, generateWithRetryAndFallback, isTransientGeminiError } from './aiService.ts';

test('formatGeminiApiError parses raw Gemini 503 UNAVAILABLE JSON cleanly', () => {
  const raw = JSON.stringify({
    error: {
      code: 503,
      message: 'This model is currently experiencing high demand. Spikes in demand are usually temporary. Please try again later.',
      status: 'UNAVAILABLE',
    },
  });
  assert.equal(isTransientGeminiError(new Error(raw)), true);
  const formatted = formatGeminiApiError(new Error(raw));
  assert.equal(formatted.statusCode, 503);
  assert.doesNotMatch(formatted.message, /\{|\}/);
  assert.match(formatted.message, /high demand/i);
});

test('generateWithRetryAndFallback falls back to gemini-3.1-flash-lite after 503 on gemini-4-hydrogen', async () => {
  const seenModels: string[] = [];
  const res = await generateWithRetryAndFallback({
    wait: async () => {},
    call: async (model) => {
      seenModels.push(model);
      if (model === 'gemini-4-hydrogen') {
        throw new Error(JSON.stringify({ error: { code: 503, status: 'UNAVAILABLE', message: 'high demand' } }));
      }
      return { text: 'Hello from fallback model' } as unknown as GenerateContentResponse;
    },
  });

  assert.deepEqual(seenModels, ['gemini-4-hydrogen', 'gemini-4-hydrogen', 'gemini-3.1-flash-lite']);
  assert.equal(res.text, 'Hello from fallback model');
});

test('generateWithRetryAndFallback does not retry non-transient 400 errors', async () => {
  const seenModels: string[] = [];
  await assert.rejects(
    () =>
      generateWithRetryAndFallback({
        wait: async () => {},
        call: async (model) => {
          seenModels.push(model);
          throw new Error(JSON.stringify({ error: { code: 400, status: 'INVALID_ARGUMENT', message: 'Bad request' } }));
        },
      }),
    /Bad request/
  );
  assert.deepEqual(seenModels, ['gemini-4-hydrogen']);
});

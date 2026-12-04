import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { createApiApp } from './app.ts';

let server: Server;
let baseUrl = '';

before(async () => {
  const app = createApiApp();
  await new Promise<void>((resolve) => {
    server = app.listen(0, '127.0.0.1', () => {
      const addr = server.address() as AddressInfo;
      baseUrl = `http://127.0.0.1:${addr.port}`;
      resolve();
    });
  });
});

after(async () => {
  if (server) {
    await new Promise<void>((resolve, reject) => {
      server.close((err) => (err ? reject(err) : resolve()));
    });
  }
});

test('GET /api/health returns 200 and security headers', async () => {
  const res = await fetch(`${baseUrl}/api/health`);
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('x-powered-by'), null);
  assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
  const data = (await res.json()) as { ok: boolean; service: string };
  assert.equal(data.ok, true);
  assert.equal(data.service, 'AutomateAI API');
});

test('GET /api/integrations/status and POST /api/integrations/test return real credential status and validate provider', async () => {
  const listRes = await fetch(`${baseUrl}/api/integrations/status`);
  assert.equal(listRes.status, 200);
  const listData = (await listRes.json()) as { integrations: { provider: string; connected: boolean }[] };
  assert.equal(listData.integrations.length, 10);

  const validRes = await fetch(`${baseUrl}/api/integrations/test`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ provider: 'whatsapp' }),
  });
  assert.equal(validRes.status, 200);

  const invalidRes = await fetch(`${baseUrl}/api/integrations/test`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ provider: 'nonexistent_provider' }),
  });
  assert.equal(invalidRes.status, 400);
});

test('POST /api/workflows/execute runs workflows, validates schema, and enforces plan quota', async () => {
  const badRes = await fetch(`${baseUrl}/api/workflows/execute`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ workflow: {} }),
  });
  assert.equal(badRes.status, 400);

  const quotaRes = await fetch(`${baseUrl}/api/workflows/execute`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      planId: 'starter',
      currentWorkflowRuns: 250,
      workflow: {
        id: 'wf-1',
        name: 'Test Flow',
        triggerType: 'new_lead_created',
        nodes: [{ id: 'n1', kind: 'trigger', type: 'new_lead_created', label: 'Trigger', config: {} }],
      },
      payload: { leadName: 'Arjun' },
    }),
  });
  assert.equal(quotaRes.status, 403);

  const okRes = await fetch(`${baseUrl}/api/workflows/execute`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      planId: 'professional',
      currentWorkflowRuns: 5,
      workflow: {
        id: 'wf-2',
        name: 'Lead Outreach',
        triggerType: 'new_lead_created',
        nodes: [
          { id: 'n1', kind: 'trigger', type: 'new_lead_created', label: 'Lead Created', config: {} },
          { id: 'n2', kind: 'action', type: 'send_whatsapp', label: 'WhatsApp Welcome', config: { message: 'Hi {{name}}' } },
        ],
      },
      payload: { leadName: 'Kavita', leadPhone: '+919820011223' },
    }),
  });
  assert.equal(okRes.status, 200);
  const okData = (await okRes.json()) as {
    status: string;
    mutations: { outboundWhatsApp?: { message: string } };
  };
  assert.equal(okData.status, 'completed');
  assert.equal(okData.mutations.outboundWhatsApp?.message, 'Hi Kavita');
});

test('AI endpoints validate input schemas, enforce quota caps, and never fake responses when GEMINI_API_KEY is absent', async () => {
  // Invalid chat payload -> 400
  const badChat = await fetch(`${baseUrl}/api/ai/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ assistantName: '', userMessage: '' }),
  });
  assert.equal(badChat.status, 400);

  // Quota exceeded -> 403
  const cappedChat = await fetch(`${baseUrl}/api/ai/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      planId: 'starter',
      currentAiUsage: 500,
      assistantName: 'Aria',
      userMessage: 'Hello',
    }),
  });
  assert.equal(cappedChat.status, 403);

  // Missing GEMINI_API_KEY -> 503 across chat, email, report
  const prevGemini = process.env.GEMINI_API_KEY;
  delete process.env.GEMINI_API_KEY;
  try {
    const noKeyChat = await fetch(`${baseUrl}/api/ai/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        planId: 'professional',
        currentAiUsage: 0,
        assistantName: 'Aria',
        userMessage: 'Pricing?',
      }),
    });
    assert.equal(noKeyChat.status, 503);

    const noKeyEmail = await fetch(`${baseUrl}/api/ai/email`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        planId: 'professional',
        currentAiUsage: 0,
        purpose: 'Follow up',
        recipient: 'lead@clinic.in',
        tone: 'Professional',
        details: 'Onboarding proposal',
      }),
    });
    assert.equal(noKeyEmail.status, 503);

    const noKeyReport = await fetch(`${baseUrl}/api/ai/report`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        planId: 'professional',
        currentAiUsage: 0,
        businessName: 'Acme Studio',
        dateRangeLabel: 'Last 30 days',
        metricsSummary: { totalLeads: 12 },
      }),
    });
    assert.equal(noKeyReport.status, 503);
  } finally {
    if (prevGemini === undefined) delete process.env.GEMINI_API_KEY;
    else process.env.GEMINI_API_KEY = prevGemini;
  }
});

test('Protected outbound, billing, and super-admin endpoints enforce Bearer auth (401)', async () => {
  const protectedCalls: { method: string; path: string; body?: object }[] = [
    { method: 'POST', path: '/api/email/send', body: { to: 'a@b.com', subject: 'Hi', body: 'Test' } },
    { method: 'POST', path: '/api/whatsapp/send', body: { to: '+919820011223', message: 'Hi' } },
    { method: 'POST', path: '/api/billing/create-order', body: { planId: 'professional', cycle: 'monthly', country: 'India', provider: 'razorpay' } },
    { method: 'POST', path: '/api/billing/verify-razorpay', body: { orderId: 'o1', paymentId: 'p1', signature: 'sig' } },
    { method: 'GET', path: '/api/admin/overview' },
  ];

  for (const c of protectedCalls) {
    const res = await fetch(`${baseUrl}${c.path}`, {
      method: c.method,
      headers: { 'Content-Type': 'application/json' },
      body: c.body ? JSON.stringify(c.body) : undefined,
    });
    assert.equal(res.status, 401, `${c.method} ${c.path} should require authentication`);
  }
});

test('WhatsApp & Razorpay webhook endpoints verify tokens/signatures and handle invalid payloads safely', async () => {
  const prevWaVerify = process.env.WHATSAPP_VERIFY_TOKEN;
  const prevRzpWebhook = process.env.RAZORPAY_WEBHOOK_SECRET;

  try {
    process.env.WHATSAPP_VERIFY_TOKEN = 'verify_tok_987';
    const waOk = await fetch(
      `${baseUrl}/api/webhooks/whatsapp?hub.mode=subscribe&hub.verify_token=verify_tok_987&hub.challenge=123456`
    );
    assert.equal(waOk.status, 200);
    assert.equal(await waOk.text(), '123456');

    const waBad = await fetch(
      `${baseUrl}/api/webhooks/whatsapp?hub.mode=subscribe&hub.verify_token=wrong&hub.challenge=123456`
    );
    assert.equal(waBad.status, 403);

    const waPostBad = await fetch(`${baseUrl}/api/webhooks/whatsapp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ invalid: true }),
    });
    assert.equal(waPostBad.status, 400);

    const waPostOk = await fetch(`${baseUrl}/api/webhooks/whatsapp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ entry: [{ id: 'evt_1' }] }),
    });
    assert.equal(waPostOk.status, 200);

    process.env.RAZORPAY_WEBHOOK_SECRET = 'whsec_test_abc';
    const rzpBody = JSON.stringify({ event: 'subscription.charged' });

    const rzpBadShort = await fetch(`${baseUrl}/api/webhooks/razorpay`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-razorpay-signature': 'short',
      },
      body: rzpBody,
    });
    assert.equal(rzpBadShort.status, 401);

    const validSig = crypto
      .createHmac('sha256', process.env.RAZORPAY_WEBHOOK_SECRET)
      .update(rzpBody)
      .digest('hex');
    const rzpOk = await fetch(`${baseUrl}/api/webhooks/razorpay`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-razorpay-signature': validSig,
      },
      body: rzpBody,
    });
    assert.equal(rzpOk.status, 200);
  } finally {
    if (prevWaVerify === undefined) delete process.env.WHATSAPP_VERIFY_TOKEN;
    else process.env.WHATSAPP_VERIFY_TOKEN = prevWaVerify;
    if (prevRzpWebhook === undefined) delete process.env.RAZORPAY_WEBHOOK_SECRET;
    else process.env.RAZORPAY_WEBHOOK_SECRET = prevRzpWebhook;
  }
});

test('Unknown /api/* routes return JSON 404 rather than HTML fallback', async () => {
  const res = await fetch(`${baseUrl}/api/does-not-exist`);
  assert.equal(res.status, 404);
  const data = (await res.json()) as { error: string };
  assert.equal(data.error, 'API route not found');
});

test('GET /robots.txt and GET /sitemap.xml return valid SEO responses', async () => {
  const robotsRes = await fetch(`${baseUrl}/robots.txt`);
  assert.equal(robotsRes.status, 200);
  assert.match(robotsRes.headers.get('content-type') || '', /text\/plain/);
  const robotsText = await robotsRes.text();
  assert.match(robotsText, /Disallow: \/app/);
  assert.match(robotsText, /Sitemap: https?:\/\/.*\/sitemap\.xml/);

  const sitemapRes = await fetch(`${baseUrl}/sitemap.xml`);
  assert.equal(sitemapRes.status, 200);
  assert.match(sitemapRes.headers.get('content-type') || '', /application\/xml/);
  const xml = await sitemapRes.text();
  assert.match(xml, /<urlset xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9">/);
  assert.match(xml, /<loc>https?:\/\/.*\/pricing<\/loc>/);
});


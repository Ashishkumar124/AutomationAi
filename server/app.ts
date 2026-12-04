import express from 'express';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import {
  formatGeminiApiError,
  generateBusinessEmail,
  generateExecutiveReport,
  generateSupportChatReply,
} from './aiService.ts';
import {
  optionalAuth,
  requireAuth,
  requireSuperAdmin,
  type AuthenticatedRequest,
} from './authMiddleware.ts';
import {
  checkIntegrationCredentials,
  dispatchEmailViaResend,
  dispatchWhatsAppCloudMessage,
  getCachedWhatsAppStatus,
  normalizeSecretValue,
  verifyLiveIntegrationCredentials,
  verifyRazorpayPaymentSignature,
  verifyRazorpaySignature,
} from './integrationsService.ts';
import { calculateBillingTotals, checkPlanLimit, PLANS } from '../src/lib/plans.ts';
import { buildRobotsTxt, buildSitemapXml } from '../src/lib/seoConfig.ts';
import { executeWorkflowNodes } from '../src/lib/workflowEngine.ts';
import type { IntegrationProvider, PlanId } from '../src/types/saas.ts';

export const INTEGRATION_PROVIDERS: IntegrationProvider[] = [
  'whatsapp',
  'openai',
  'google_calendar',
  'smtp',
  'resend',
  'razorpay',
  'stripe',
  'facebook_leads',
  'google_sheets',
  'webhooks',
];

export function createApiApp(): express.Express {
  const app = express();

  app.set('trust proxy', 1);
  app.disable('x-powered-by');

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  app.use(
    express.json({
      limit: '1mb',
      verify: (req, _res, buf) => {
        (req as express.Request & { rawBody?: string }).rawBody = buf.toString('utf8');
      },
    })
  );

  const apiLimiter = rateLimit({
    windowMs: 60 * 1000,
    max: 120,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Rate limit exceeded. Please wait a moment and try again.' },
  });

  app.use('/api', apiLimiter);

  // SEO Technical Endpoints
  app.get('/robots.txt', (req, res) => {
    const origin = process.env.APP_URL?.trim() || `${req.protocol}://${req.get('host') || 'localhost:3000'}`;
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.send(buildRobotsTxt(origin));
  });

  app.get('/sitemap.xml', (req, res) => {
    const origin = process.env.APP_URL?.trim() || `${req.protocol}://${req.get('host') || 'localhost:3000'}`;
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.send(buildSitemapXml(origin));
  });

  // Health check
  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      service: 'AutomateAI API',
      geminiConfigured: Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY'),
    });
  });

  // AI Customer Support Chat Endpoint
  const chatSchema = z.object({
    planId: z.enum(['starter', 'professional', 'business', 'enterprise']).default('starter'),
    currentAiUsage: z.number().int().min(0).default(0),
    assistantName: z.string().min(1).max(100),
    personality: z.string().max(150).default('Helpful and consultative'),
    tone: z.string().max(60).default('Professional'),
    language: z.string().max(60).default('English'),
    businessDescription: z.string().max(3000).default('B2B & service automation company'),
    knowledgeText: z.string().max(8000).default(''),
    fallbackMessage: z.string().max(500).default('Let me connect you with a human team member.'),
    history: z
      .array(
        z.object({
          sender: z.string().max(30),
          text: z.string().max(2000),
        })
      )
      .max(20)
      .default([]),
    userMessage: z.string().min(1).max(2000),
  });

  app.post('/api/ai/chat', optionalAuth, async (req: AuthenticatedRequest, res) => {
    const parsed = chatSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid chat payload', details: parsed.error.flatten() });
      return;
    }

    const limitCheck = checkPlanLimit(parsed.data.planId, 'aiRequests', parsed.data.currentAiUsage);
    if (!limitCheck.allowed) {
      res.status(403).json({
        error: `Monthly AI usage limit (${limitCheck.limit}) reached for the ${PLANS[parsed.data.planId].name} plan. Upgrade to continue.`,
        limitCheck,
      });
      return;
    }

    try {
      const result = await generateSupportChatReply(parsed.data);
      res.json(result);
    } catch (err) {
      const formatted = formatGeminiApiError(err);
      res.status(formatted.statusCode).json({ error: formatted.message });
    }
  });

  // AI Email Assistant Endpoint
  const emailGenSchema = z.object({
    planId: z.enum(['starter', 'professional', 'business', 'enterprise']).default('professional'),
    currentAiUsage: z.number().int().min(0).default(0),
    purpose: z.string().min(1).max(120),
    recipient: z.string().min(1).max(160),
    tone: z.string().min(1).max(60),
    language: z.string().min(1).max(60).default('English'),
    details: z.string().min(1).max(2000),
    businessName: z.string().min(1).max(120).default('AutomateAI Workspace'),
  });

  app.post('/api/ai/email', optionalAuth, async (req: AuthenticatedRequest, res) => {
    const parsed = emailGenSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid email generation payload', details: parsed.error.flatten() });
      return;
    }

    const limitCheck = checkPlanLimit(parsed.data.planId, 'aiRequests', parsed.data.currentAiUsage);
    if (!limitCheck.allowed) {
      res.status(403).json({
        error: `AI limit (${limitCheck.limit}) reached for your current plan.`,
      });
      return;
    }

    try {
      const draft = await generateBusinessEmail(parsed.data);
      res.json(draft);
    } catch (err) {
      const formatted = formatGeminiApiError(err);
      res.status(formatted.statusCode).json({ error: formatted.message });
    }
  });

  // AI Executive Report Endpoint
  const reportSchema = z.object({
    planId: z.enum(['starter', 'professional', 'business', 'enterprise']).default('professional'),
    currentAiUsage: z.number().int().min(0).default(0),
    businessName: z.string().min(1).max(120),
    dateRangeLabel: z.string().min(1).max(60),
    metricsSummary: z.record(z.string(), z.union([z.number(), z.string()])),
  });

  app.post('/api/ai/report', optionalAuth, async (req: AuthenticatedRequest, res) => {
    const parsed = reportSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid report request', details: parsed.error.flatten() });
      return;
    }

    const limitCheck = checkPlanLimit(parsed.data.planId, 'aiRequests', parsed.data.currentAiUsage);
    if (!limitCheck.allowed) {
      res.status(403).json({ error: `AI limit (${limitCheck.limit}) reached for your plan.` });
      return;
    }

    try {
      const report = await generateExecutiveReport(parsed.data);
      res.json(report);
    } catch (err) {
      const formatted = formatGeminiApiError(err);
      res.status(formatted.statusCode).json({ error: formatted.message });
    }
  });

  // Workflow Execution Backend Runner
  const workflowExecSchema = z.object({
    planId: z.enum(['starter', 'professional', 'business', 'enterprise']).default('professional'),
    currentWorkflowRuns: z.number().int().min(0).default(0),
    workflow: z.object({
      id: z.string().min(1),
      name: z.string().min(1),
      triggerType: z.string().min(1),
      nodes: z.array(
        z.object({
          id: z.string(),
          kind: z.enum(['trigger', 'condition', 'action']),
          type: z.string(),
          label: z.string(),
          config: z.record(z.string(), z.string()),
        })
      ),
    }),
    payload: z.object({
      leadName: z.string().optional(),
      leadEmail: z.string().optional(),
      leadPhone: z.string().optional(),
      leadSource: z.string().optional(),
      customerStatus: z.string().optional(),
      interestedService: z.string().optional(),
      hoursSinceLastContact: z.number().optional(),
    }),
  });

  app.post('/api/workflows/execute', optionalAuth, (req, res) => {
    const parsed = workflowExecSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid workflow execution payload', details: parsed.error.flatten() });
      return;
    }

    const limitCheck = checkPlanLimit(parsed.data.planId, 'workflowRuns', parsed.data.currentWorkflowRuns);
    if (!limitCheck.allowed) {
      res.status(403).json({
        error: `Monthly workflow execution limit (${limitCheck.limit}) reached for your plan.`,
      });
      return;
    }

    const outcome = executeWorkflowNodes(parsed.data.workflow, parsed.data.payload);
    res.json({
      ...outcome,
      executedAt: new Date().toISOString(),
    });
  });

  app.get('/api/integrations/status', async (_req, res) => {
    const statuses = await Promise.all(
      INTEGRATION_PROVIDERS.map((provider) =>
        provider === 'whatsapp' ? getCachedWhatsAppStatus() : Promise.resolve(checkIntegrationCredentials(provider))
      )
    );
    res.json({ integrations: statuses });
  });

  app.post('/api/integrations/test', optionalAuth, async (req, res) => {
    const provider = req.body?.provider as IntegrationProvider;
    if (!INTEGRATION_PROVIDERS.includes(provider)) {
      res.status(400).json({ error: 'Unsupported integration provider.' });
      return;
    }
    const outcome = await verifyLiveIntegrationCredentials(provider);
    res.json(outcome);
  });

  // Real Email Dispatch (Resend)
  const sendEmailSchema = z.object({
    to: z.string().email(),
    subject: z.string().min(1).max(200),
    body: z.string().min(1).max(10000),
  });

  app.post('/api/email/send', requireAuth, async (req, res) => {
    const parsed = sendEmailSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Valid recipient email, subject, and body are required.' });
      return;
    }
    const result = await dispatchEmailViaResend(parsed.data);
    if (!result.delivered) {
      res.status(422).json({ error: result.reason, delivered: false });
      return;
    }
    res.json(result);
  });

  // Real WhatsApp Cloud API Dispatch
  const sendWaSchema = z.object({
    to: z.string().min(6).max(24),
    message: z.string().min(1).max(2000),
  });

  app.post('/api/whatsapp/send', requireAuth, async (req, res) => {
    const parsed = sendWaSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Valid phone number and message text are required.' });
      return;
    }
    const result = await dispatchWhatsAppCloudMessage(parsed.data);
    if (!result.delivered) {
      res.status(422).json({ error: result.reason, delivered: false });
      return;
    }
    res.json(result);
  });

  // WhatsApp Cloud API Webhook Verification
  app.get('/api/webhooks/whatsapp', (req, res) => {
    const mode = req.query['hub.mode'];
    const token = req.query['hub.verify_token'];
    const challenge = req.query['hub.challenge'];
    const configuredToken = normalizeSecretValue(process.env.WHATSAPP_VERIFY_TOKEN);

    if (!configuredToken) {
      res.status(503).send('WHATSAPP_VERIFY_TOKEN is not configured.');
      return;
    }
    if (mode === 'subscribe' && token === configuredToken) {
      res.status(200).send(String(challenge || ''));
      return;
    }
    res.sendStatus(403);
  });

  app.post('/api/webhooks/whatsapp', (req, res) => {
    const entries = req.body?.entry;
    if (!Array.isArray(entries)) {
      res.status(400).json({ error: 'Invalid WhatsApp webhook payload' });
      return;
    }
    res.status(200).json({ received: true, eventsCount: entries.length });
  });

  // Billing Order & Verification (Razorpay & Stripe)
  const checkoutSchema = z.object({
    planId: z.enum(['starter', 'professional', 'business', 'enterprise']),
    cycle: z.enum(['monthly', 'annual']),
    country: z.string().min(2).max(80).default('India'),
    provider: z.enum(['razorpay', 'stripe']),
  });

  app.post('/api/billing/create-order', requireAuth, async (req, res) => {
    const parsed = checkoutSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid billing checkout request.' });
      return;
    }

    const { planId, cycle, country, provider } = parsed.data;
    const totals = calculateBillingTotals(planId as PlanId, cycle, country);

    if (provider === 'razorpay') {
      const keyId = process.env.RAZORPAY_KEY_ID?.trim();
      const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();
      if (!keyId || !keySecret) {
        res.status(503).json({
          error: 'Razorpay credentials (RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET) are not configured on the server.',
          totals,
        });
        return;
      }

      const authHeader = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
      try {
        const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
          method: 'POST',
          headers: {
            Authorization: `Basic ${authHeader}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            amount: totals.totalInr * 100,
            currency: 'INR',
            receipt: `automateai_${Date.now()}`,
            notes: { planId, cycle },
          }),
        });

        if (!rzpRes.ok) {
          const text = await rzpRes.text();
          res.status(502).json({ error: `Razorpay order creation failed: ${text}` });
          return;
        }

        const order = await rzpRes.json();
        res.json({ provider: 'razorpay', order, keyId, totals });
        return;
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Unable to reach Razorpay API';
        res.status(502).json({ error: `Razorpay connection error: ${message}` });
        return;
      }
    }

    const stripeKey = process.env.STRIPE_SECRET_KEY?.trim();
    if (!stripeKey) {
      res.status(503).json({
        error: 'STRIPE_SECRET_KEY is not configured on the server.',
        totals,
      });
      return;
    }
    res.json({
      provider: 'stripe',
      totals,
      message: 'Stripe key verified; ready for checkout session creation.',
    });
  });

  app.post('/api/billing/verify-razorpay', requireAuth, (req, res) => {
    const { orderId, paymentId, signature } = req.body || {};
    if (!orderId || !paymentId || !signature) {
      res.status(400).json({ error: 'Missing Razorpay payment verification parameters.' });
      return;
    }
    const valid = verifyRazorpayPaymentSignature({ orderId, paymentId, signature });
    if (!valid) {
      res.status(400).json({ error: 'Invalid payment signature.' });
      return;
    }
    res.json({ verified: true });
  });

  app.post('/api/webhooks/razorpay', (req, res) => {
    const rawBody = (req as express.Request & { rawBody?: string }).rawBody || '';
    const sig = String(req.headers['x-razorpay-signature'] || '');
    if (!verifyRazorpaySignature(rawBody, sig)) {
      res.status(401).json({ error: 'Invalid webhook signature' });
      return;
    }
    res.json({ received: true });
  });

  // Secured Super Admin Endpoint
  app.get('/api/admin/overview', requireSuperAdmin, (_req, res) => {
    res.json({
      authorized: true,
      platformVersion: '2026.12',
      geminiReady: Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY'),
    });
  });

  // JSON 404 handler for unmatched API routes
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API route not found' });
  });

  return app;
}

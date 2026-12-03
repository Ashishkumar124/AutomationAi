import crypto from 'node:crypto';
import type { IntegrationProvider } from '../src/types/saas.ts';

export interface IntegrationTestOutcome {
  provider: IntegrationProvider;
  connected: boolean;
  message: string;
  missingCredentials: string[];
}

export function checkIntegrationCredentials(provider: IntegrationProvider): IntegrationTestOutcome {
  switch (provider) {
    case 'openai': {
      const hasKey = Boolean(process.env.OPENAI_API_KEY?.trim());
      return {
        provider,
        connected: hasKey,
        message: hasKey
          ? 'OpenAI API key detected in server environment.'
          : 'OpenAI API key is not configured. Platform uses server-side Gemini by default.',
        missingCredentials: hasKey ? [] : ['OPENAI_API_KEY'],
      };
    }
    case 'whatsapp': {
      const missing: string[] = [];
      if (!process.env.WHATSAPP_ACCESS_TOKEN?.trim()) missing.push('WHATSAPP_ACCESS_TOKEN');
      if (!process.env.WHATSAPP_PHONE_NUMBER_ID?.trim()) missing.push('WHATSAPP_PHONE_NUMBER_ID');
      return {
        provider,
        connected: missing.length === 0,
        message:
          missing.length === 0
            ? 'WhatsApp Business Cloud API credentials verified on server.'
            : `Missing server credentials: ${missing.join(', ')}. Configure them in Settings > Secrets to enable live dispatch.`,
        missingCredentials: missing,
      };
    }
    case 'resend': {
      const hasKey = Boolean(process.env.RESEND_API_KEY?.trim());
      return {
        provider,
        connected: hasKey,
        message: hasKey
          ? 'Resend API key configured on server.'
          : 'Missing RESEND_API_KEY in server environment.',
        missingCredentials: hasKey ? [] : ['RESEND_API_KEY'],
      };
    }
    case 'smtp': {
      const missing: string[] = [];
      if (!process.env.SMTP_HOST?.trim()) missing.push('SMTP_HOST');
      if (!process.env.SMTP_USER?.trim()) missing.push('SMTP_USER');
      if (!process.env.SMTP_PASS?.trim()) missing.push('SMTP_PASS');
      return {
        provider,
        connected: missing.length === 0,
        message:
          missing.length === 0
            ? 'SMTP server credentials detected.'
            : `Missing SMTP environment variables: ${missing.join(', ')}.`,
        missingCredentials: missing,
      };
    }
    case 'razorpay': {
      const missing: string[] = [];
      if (!process.env.RAZORPAY_KEY_ID?.trim()) missing.push('RAZORPAY_KEY_ID');
      if (!process.env.RAZORPAY_KEY_SECRET?.trim()) missing.push('RAZORPAY_KEY_SECRET');
      return {
        provider,
        connected: missing.length === 0,
        message:
          missing.length === 0
            ? 'Razorpay payment gateway keys configured.'
            : `Missing Razorpay keys: ${missing.join(', ')}.`,
        missingCredentials: missing,
      };
    }
    case 'stripe': {
      const hasKey = Boolean(process.env.STRIPE_SECRET_KEY?.trim());
      return {
        provider,
        connected: hasKey,
        message: hasKey
          ? 'Stripe secret key configured on server.'
          : 'Missing STRIPE_SECRET_KEY in server environment.',
        missingCredentials: hasKey ? [] : ['STRIPE_SECRET_KEY'],
      };
    }
    case 'google_calendar': {
      const missing: string[] = [];
      if (!process.env.GOOGLE_CALENDAR_CLIENT_ID?.trim()) missing.push('GOOGLE_CALENDAR_CLIENT_ID');
      if (!process.env.GOOGLE_CALENDAR_CLIENT_SECRET?.trim()) missing.push('GOOGLE_CALENDAR_CLIENT_SECRET');
      return {
        provider,
        connected: missing.length === 0,
        message:
          missing.length === 0
            ? 'Google Calendar OAuth credentials present.'
            : `Missing Google Calendar credentials: ${missing.join(', ')}.`,
        missingCredentials: missing,
      };
    }
    case 'facebook_leads':
    case 'google_sheets':
    case 'webhooks':
      return {
        provider,
        connected: true,
        message: 'Inbound webhook endpoint is active and ready to receive signed payloads.',
        missingCredentials: [],
      };
  }
}

export async function dispatchWhatsAppCloudMessage(params: {
  to: string;
  message: string;
}): Promise<{ delivered: boolean; providerMessageId?: string; reason?: string }> {
  const token = process.env.WHATSAPP_ACCESS_TOKEN?.trim();
  const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID?.trim();

  if (!token || !phoneId) {
    return {
      delivered: false,
      reason: 'WhatsApp Cloud API credentials (WHATSAPP_ACCESS_TOKEN, WHATSAPP_PHONE_NUMBER_ID) are not configured on the server.',
    };
  }

  const sanitizedPhone = params.to.replace(/[^0-9]/g, '');
  const response = await fetch(`https://graph.facebook.com/v20.0/${phoneId}/messages`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      messaging_product: 'whatsapp',
      to: sanitizedPhone,
      type: 'text',
      text: { body: params.message },
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    return {
      delivered: false,
      reason: `WhatsApp Cloud API returned ${response.status}: ${errText}`,
    };
  }

  const data = (await response.json()) as { messages?: { id: string }[] };
  return {
    delivered: true,
    providerMessageId: data.messages?.[0]?.id,
  };
}

export async function dispatchEmailViaResend(params: {
  to: string;
  subject: string;
  body: string;
  fromEmail?: string;
}): Promise<{ delivered: boolean; providerMessageId?: string; reason?: string }> {
  const resendKey = process.env.RESEND_API_KEY?.trim();
  if (!resendKey) {
    return {
      delivered: false,
      reason: 'RESEND_API_KEY is not configured on the server. Draft saved without live SMTP/Resend transmission.',
    };
  }

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${resendKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: params.fromEmail || 'AutomateAI <onboarding@resend.dev>',
      to: [params.to],
      subject: params.subject,
      text: params.body,
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    return {
      delivered: false,
      reason: `Resend API error (${response.status}): ${errText}`,
    };
  }

  const data = (await response.json()) as { id?: string };
  return {
    delivered: true,
    providerMessageId: data.id,
  };
}

export function verifyRazorpaySignature(rawBody: string, signature: string): boolean {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET?.trim();
  if (!secret || typeof signature !== 'string' || !signature.trim()) return false;
  const expected = crypto.createHmac('sha256', secret).update(rawBody).digest('hex');
  const expectedBuf = Buffer.from(expected, 'utf8');
  const sigBuf = Buffer.from(signature.trim(), 'utf8');
  if (expectedBuf.length !== sigBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, sigBuf);
}

export function verifyRazorpayPaymentSignature(params: {
  orderId: string;
  paymentId: string;
  signature: string;
}): boolean {
  const secret = process.env.RAZORPAY_KEY_SECRET?.trim();
  if (!secret || !params.orderId || !params.paymentId || typeof params.signature !== 'string' || !params.signature.trim()) {
    return false;
  }
  const expected = crypto
    .createHmac('sha256', secret)
    .update(`${params.orderId}|${params.paymentId}`)
    .digest('hex');
  const expectedBuf = Buffer.from(expected, 'utf8');
  const sigBuf = Buffer.from(params.signature.trim(), 'utf8');
  if (expectedBuf.length !== sigBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, sigBuf);
}

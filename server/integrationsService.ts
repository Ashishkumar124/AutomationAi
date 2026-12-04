import crypto from 'node:crypto';
import type { IntegrationProvider } from '../src/types/saas.ts';

export interface IntegrationTestOutcome {
  provider: IntegrationProvider;
  connected: boolean;
  message: string;
  missingCredentials: string[];
}

function stripOuterQuotes(val: string): string {
  let out = val.trim();
  if (
    (out.startsWith('"') && out.endsWith('"') && out.length >= 2) ||
    (out.startsWith("'") && out.endsWith("'") && out.length >= 2)
  ) {
    out = out.slice(1, -1).trim();
  }
  return out;
}

export function normalizeSecretValue(
  raw: string | undefined,
  options?: { stripBearer?: boolean; stripWhitespace?: boolean }
): string {
  if (!raw) return '';
  let val = stripOuterQuotes(raw);
  if (options?.stripBearer) {
    val = stripOuterQuotes(val.replace(/^bearer\s+/i, ''));
  }
  if (options?.stripWhitespace) {
    val = val.replace(/\s+/g, '');
  }
  return val;
}

export function isPlaceholderSecret(val: string): boolean {
  if (!val) return true;
  const upper = val.toUpperCase();
  return (
    upper.startsWith('MY_') ||
    upper.startsWith('YOUR_') ||
    upper.startsWith('REPLACE_') ||
    (val.startsWith('<') && val.endsWith('>'))
  );
}

export function getWhatsAppCredentials(): {
  token: string;
  phoneId: string;
  verifyToken: string;
  missing: string[];
  validationError: string | null;
} {
  const token = normalizeSecretValue(process.env.WHATSAPP_ACCESS_TOKEN, {
    stripBearer: true,
    stripWhitespace: true,
  });
  const phoneId = normalizeSecretValue(process.env.WHATSAPP_PHONE_NUMBER_ID, {
    stripWhitespace: true,
  });
  const verifyToken = normalizeSecretValue(process.env.WHATSAPP_VERIFY_TOKEN);

  const missing: string[] = [];
  if (isPlaceholderSecret(token)) missing.push('WHATSAPP_ACCESS_TOKEN');
  if (isPlaceholderSecret(phoneId)) missing.push('WHATSAPP_PHONE_NUMBER_ID');

  if (missing.length > 0) {
    return { token, phoneId, verifyToken, missing, validationError: null };
  }

  if (!/^[0-9]{6,25}$/.test(phoneId)) {
    return {
      token,
      phoneId,
      verifyToken,
      missing: ['WHATSAPP_PHONE_NUMBER_ID'],
      validationError:
        'WHATSAPP_PHONE_NUMBER_ID must be the numeric Phone Number ID from Meta App Dashboard → WhatsApp → API Setup (not your phone number or access token).',
    };
  }

  return { token, phoneId, verifyToken, missing: [], validationError: null };
}

export function checkIntegrationCredentials(provider: IntegrationProvider): IntegrationTestOutcome {
  switch (provider) {
    case 'openai': {
      const key = normalizeSecretValue(process.env.OPENAI_API_KEY, { stripWhitespace: true });
      const hasKey = !isPlaceholderSecret(key);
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
      const { missing, validationError } = getWhatsAppCredentials();
      if (validationError) {
        return {
          provider,
          connected: false,
          message: validationError,
          missingCredentials: missing,
        };
      }
      return {
        provider,
        connected: missing.length === 0,
        message:
          missing.length === 0
            ? 'WhatsApp Business Cloud API credentials detected on server. Click Verify Server Credentials to test Meta Graph API.'
            : `Missing server credentials: ${missing.join(', ')}. Configure them in server secrets to enable live dispatch.`,
        missingCredentials: missing,
      };
    }
    case 'resend': {
      const key = normalizeSecretValue(process.env.RESEND_API_KEY, { stripWhitespace: true });
      const hasKey = !isPlaceholderSecret(key);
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
      if (isPlaceholderSecret(normalizeSecretValue(process.env.SMTP_HOST))) missing.push('SMTP_HOST');
      if (isPlaceholderSecret(normalizeSecretValue(process.env.SMTP_USER))) missing.push('SMTP_USER');
      if (isPlaceholderSecret(normalizeSecretValue(process.env.SMTP_PASS))) missing.push('SMTP_PASS');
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
      if (isPlaceholderSecret(normalizeSecretValue(process.env.RAZORPAY_KEY_ID))) missing.push('RAZORPAY_KEY_ID');
      if (isPlaceholderSecret(normalizeSecretValue(process.env.RAZORPAY_KEY_SECRET))) missing.push('RAZORPAY_KEY_SECRET');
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
      const key = normalizeSecretValue(process.env.STRIPE_SECRET_KEY, { stripWhitespace: true });
      const hasKey = !isPlaceholderSecret(key);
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
      if (isPlaceholderSecret(normalizeSecretValue(process.env.GOOGLE_CALENDAR_CLIENT_ID))) {
        missing.push('GOOGLE_CALENDAR_CLIENT_ID');
      }
      if (isPlaceholderSecret(normalizeSecretValue(process.env.GOOGLE_CALENDAR_CLIENT_SECRET))) {
        missing.push('GOOGLE_CALENDAR_CLIENT_SECRET');
      }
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

export function formatMetaWhatsAppError(status: number, rawBody: string): string {
  try {
    const parsed = JSON.parse(rawBody) as {
      error?: { message?: string; code?: number; error_subcode?: number; type?: string };
    };
    const err = parsed?.error;
    if (err) {
      const subcodeLabel = err.error_subcode ? `, subcode ${err.error_subcode}` : '';
      const metaDetail = err.message ? ` Meta returned: "${err.message}" (code ${err.code ?? status}${subcodeLabel}).` : '';
      if (status === 401 || err.code === 190) {
        return `Meta WHATSAPP_ACCESS_TOKEN is expired, revoked, or invalid (OAuth error 190${subcodeLabel}). Update WHATSAPP_ACCESS_TOKEN with a Permanent System User token from Meta Business Settings → System Users with whatsapp_business_messaging permission.${metaDetail}`;
      }
      if (err.code === 100) {
        return `Invalid WhatsApp Phone Number ID or recipient format (Meta code 100). Verify WHATSAPP_PHONE_NUMBER_ID and include full country code digits (e.g. 919000000000).${metaDetail}`;
      }
      if (err.code === 131030) {
        return `Recipient number is not in your Meta test allowlist (code 131030). Add the phone number in Meta App Dashboard → WhatsApp → API Setup.${metaDetail}`;
      }
      if (err.code === 131047) {
        return `Outside the 24-hour customer service window (code 131047). Send an approved WhatsApp Message Template to re-open the conversation.${metaDetail}`;
      }
      if (err.message) {
        return `Meta WhatsApp API (${status}): ${err.message}`;
      }
    }
  } catch {
    // Non-JSON response body handled below
  }
  return `WhatsApp Cloud API returned HTTP ${status}. Check server WhatsApp credentials.`;
}

const META_GRAPH_VERSION = 'v22.0';
let cachedWaStatus: { fingerprint: string; expiresAt: number; outcome: IntegrationTestOutcome } | null = null;

export function clearWhatsAppStatusCache(): void {
  cachedWaStatus = null;
}

export async function getCachedWhatsAppStatus(): Promise<IntegrationTestOutcome> {
  const { token, phoneId } = getWhatsAppCredentials();
  const fingerprint = crypto
    .createHash('sha256')
    .update(`${token}|${phoneId}`)
    .digest('hex');

  if (cachedWaStatus && cachedWaStatus.fingerprint === fingerprint && Date.now() < cachedWaStatus.expiresAt) {
    return cachedWaStatus.outcome;
  }

  const outcome = await verifyLiveIntegrationCredentials('whatsapp');
  cachedWaStatus = {
    fingerprint,
    expiresAt: Date.now() + 20_000,
    outcome,
  };
  return outcome;
}

export async function verifyLiveIntegrationCredentials(provider: IntegrationProvider): Promise<IntegrationTestOutcome> {
  const base = checkIntegrationCredentials(provider);
  if (!base.connected || provider !== 'whatsapp') {
    return base;
  }

  const { token, phoneId } = getWhatsAppCredentials();
  try {
    const res = await fetch(
      `https://graph.facebook.com/${META_GRAPH_VERSION}/${encodeURIComponent(phoneId)}?fields=id,display_phone_number,verified_name`,
      {
        headers: { Authorization: `Bearer ${token}` },
        signal: AbortSignal.timeout(4000),
      }
    );
    if (!res.ok) {
      const errText = await res.text();
      // Probe /me to tell apart an invalid Phone Number ID vs an invalid/expired Access Token
      let tokenValidAtMe = false;
      try {
        const meRes = await fetch(`https://graph.facebook.com/${META_GRAPH_VERSION}/me?fields=id,name`, {
          headers: { Authorization: `Bearer ${token}` },
          signal: AbortSignal.timeout(3000),
        });
        tokenValidAtMe = meRes.ok;
      } catch {
        // Ignore secondary probe error
      }

      if (tokenValidAtMe) {
        return {
          provider: 'whatsapp',
          connected: false,
          message:
            'Your WHATSAPP_ACCESS_TOKEN is valid, but WHATSAPP_PHONE_NUMBER_ID could not be accessed. Verify the Phone Number ID and grant the System User access to your WhatsApp Business Account in Meta Business Settings.',
          missingCredentials: ['WHATSAPP_PHONE_NUMBER_ID'],
        };
      }

      return {
        provider: 'whatsapp',
        connected: false,
        message: formatMetaWhatsAppError(res.status, errText),
        missingCredentials: res.status === 401 ? ['WHATSAPP_ACCESS_TOKEN'] : [],
      };
    }
    const info = (await res.json()) as { display_phone_number?: string; verified_name?: string };
    const label = [info.verified_name, info.display_phone_number].filter(Boolean).join(' · ') || phoneId;
    return {
      provider: 'whatsapp',
      connected: true,
      message: `Live Meta Cloud API verified (${label}).`,
      missingCredentials: [],
    };
  } catch (err) {
    return {
      provider: 'whatsapp',
      connected: false,
      message: err instanceof Error ? `Unable to reach Meta Graph API: ${err.message}` : 'Unable to reach Meta Graph API.',
      missingCredentials: [],
    };
  }
}

export async function dispatchWhatsAppCloudMessage(params: {
  to: string;
  message: string;
}): Promise<{ delivered: boolean; providerMessageId?: string; reason?: string }> {
  const { token, phoneId, missing, validationError } = getWhatsAppCredentials();

  if (validationError) {
    return { delivered: false, reason: validationError };
  }
  if (missing.length > 0) {
    return {
      delivered: false,
      reason: 'WhatsApp Cloud API credentials (WHATSAPP_ACCESS_TOKEN, WHATSAPP_PHONE_NUMBER_ID) are not configured on the server.',
    };
  }

  const sanitizedPhone = params.to.replace(/[^0-9]/g, '');
  if (sanitizedPhone.length < 11) {
    return {
      delivered: false,
      reason: 'Include the country code without "+" (e.g., 919000000000 for India or 14155550123 for US).',
    };
  }

  try {
    const response = await fetch(`https://graph.facebook.com/${META_GRAPH_VERSION}/${encodeURIComponent(phoneId)}/messages`, {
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
      signal: AbortSignal.timeout(8000),
    });

    if (!response.ok) {
      const errText = await response.text();
      clearWhatsAppStatusCache();
      return {
        delivered: false,
        reason: formatMetaWhatsAppError(response.status, errText),
      };
    }

    const data = (await response.json()) as { messages?: { id: string }[] };
    return {
      delivered: true,
      providerMessageId: data.messages?.[0]?.id,
    };
  } catch (err) {
    return {
      delivered: false,
      reason: err instanceof Error ? `Network error contacting Meta Graph API: ${err.message}` : 'Network error contacting Meta Graph API.',
    };
  }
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

import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {
  checkIntegrationCredentials,
  dispatchWhatsAppCloudMessage,
  formatMetaWhatsAppError,
  getWhatsAppCredentials,
  normalizeSecretValue,
  verifyRazorpayPaymentSignature,
  verifyRazorpaySignature,
} from './integrationsService.ts';

test('normalizeSecretValue strips quotes, Bearer prefix, and embedded whitespace safely', () => {
  assert.equal(normalizeSecretValue('  "Bearer EAA123\n456 " ', { stripBearer: true, stripWhitespace: true }), 'EAA123456');
  assert.equal(normalizeSecretValue("'123456789012345'", { stripWhitespace: true }), '123456789012345');
  assert.equal(normalizeSecretValue('MY_SECRET_TOKEN'), 'MY_SECRET_TOKEN');
});

test('checkIntegrationCredentials reports disconnected accurately when secrets are missing, placeholders, or invalid Phone ID', () => {
  const prevWaToken = process.env.WHATSAPP_ACCESS_TOKEN;
  const prevWaPhone = process.env.WHATSAPP_PHONE_NUMBER_ID;
  const prevResend = process.env.RESEND_API_KEY;

  delete process.env.WHATSAPP_ACCESS_TOKEN;
  delete process.env.WHATSAPP_PHONE_NUMBER_ID;
  delete process.env.RESEND_API_KEY;

  try {
    const waMissing = checkIntegrationCredentials('whatsapp');
    assert.equal(waMissing.connected, false);
    assert.deepEqual(waMissing.missingCredentials, ['WHATSAPP_ACCESS_TOKEN', 'WHATSAPP_PHONE_NUMBER_ID']);

    process.env.WHATSAPP_ACCESS_TOKEN = 'Bearer "EAA12345"';
    process.env.WHATSAPP_PHONE_NUMBER_ID = '+919000000000';
    const waBadPhoneId = checkIntegrationCredentials('whatsapp');
    assert.equal(waBadPhoneId.connected, false);
    assert.match(waBadPhoneId.message, /numeric Phone Number ID/i);

    process.env.WHATSAPP_PHONE_NUMBER_ID = '123456789012345';
    const waValidShape = getWhatsAppCredentials();
    assert.equal(waValidShape.token, 'EAA12345');
    assert.equal(waValidShape.validationError, null);

    const resendMissing = checkIntegrationCredentials('resend');
    assert.equal(resendMissing.connected, false);
    assert.deepEqual(resendMissing.missingCredentials, ['RESEND_API_KEY']);

    const webhooks = checkIntegrationCredentials('webhooks');
    assert.equal(webhooks.connected, true);

    process.env.RESEND_API_KEY = 're_test_12345';
    const resendOk = checkIntegrationCredentials('resend');
    assert.equal(resendOk.connected, true);
    assert.deepEqual(resendOk.missingCredentials, []);
  } finally {
    if (prevWaToken === undefined) delete process.env.WHATSAPP_ACCESS_TOKEN;
    else process.env.WHATSAPP_ACCESS_TOKEN = prevWaToken;
    if (prevWaPhone === undefined) delete process.env.WHATSAPP_PHONE_NUMBER_ID;
    else process.env.WHATSAPP_PHONE_NUMBER_ID = prevWaPhone;
    if (prevResend === undefined) delete process.env.RESEND_API_KEY;
    else process.env.RESEND_API_KEY = prevResend;
  }
});

test('formatMetaWhatsAppError and dispatchWhatsAppCloudMessage handle OAuth 190 and missing country code clearly', async () => {
  const oauthMsg = formatMetaWhatsAppError(
    401,
    JSON.stringify({ error: { message: 'Authentication Error', code: 190, type: 'OAuthException' } })
  );
  assert.match(oauthMsg, /WHATSAPP_ACCESS_TOKEN/i);
  assert.match(oauthMsg, /190/);
  assert.match(oauthMsg, /Authentication Error/);

  const allowlistMsg = formatMetaWhatsAppError(
    400,
    JSON.stringify({ error: { message: 'Recipient phone number not in allowed list', code: 131030 } })
  );
  assert.match(allowlistMsg, /allowlist/i);

  const prevToken = process.env.WHATSAPP_ACCESS_TOKEN;
  const prevPhoneId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  process.env.WHATSAPP_ACCESS_TOKEN = 'EAATESTTOKEN123456';
  process.env.WHATSAPP_PHONE_NUMBER_ID = '123456789012345';
  try {
    const res = await dispatchWhatsAppCloudMessage({ to: '9000000000', message: 'Hello' });
    assert.equal(res.delivered, false);
    assert.match(res.reason || '', /country code/i);
  } finally {
    if (prevToken === undefined) delete process.env.WHATSAPP_ACCESS_TOKEN;
    else process.env.WHATSAPP_ACCESS_TOKEN = prevToken;
    if (prevPhoneId === undefined) delete process.env.WHATSAPP_PHONE_NUMBER_ID;
    else process.env.WHATSAPP_PHONE_NUMBER_ID = prevPhoneId;
  }
});

test('verifyRazorpaySignature validates HMAC-SHA256 digests and safely rejects malformed/short signatures', () => {
  const prevSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
  const payload = JSON.stringify({ event: 'payment.captured', amount: 353900 });

  delete process.env.RAZORPAY_WEBHOOK_SECRET;
  assert.equal(verifyRazorpaySignature(payload, 'any-signature'), false);

  try {
    process.env.RAZORPAY_WEBHOOK_SECRET = 'rzp_wh_test_secret';
    const validSig = crypto
      .createHmac('sha256', process.env.RAZORPAY_WEBHOOK_SECRET)
      .update(payload)
      .digest('hex');

    assert.equal(verifyRazorpaySignature(payload, validSig), true);
    assert.equal(verifyRazorpaySignature(payload, validSig.slice(0, -1) + (validSig.endsWith('0') ? '1' : '0')), false);
    // Must return false rather than throwing RangeError on short/long length signatures
    assert.equal(verifyRazorpaySignature(payload, 'short-sig'), false);
    assert.equal(verifyRazorpaySignature(payload, ''), false);
  } finally {
    if (prevSecret === undefined) delete process.env.RAZORPAY_WEBHOOK_SECRET;
    else process.env.RAZORPAY_WEBHOOK_SECRET = prevSecret;
  }
});

test('verifyRazorpayPaymentSignature validates orderId|paymentId HMAC without crashing on invalid length', () => {
  const prevKeySecret = process.env.RAZORPAY_KEY_SECRET;
  try {
    process.env.RAZORPAY_KEY_SECRET = 'rzp_key_test_secret';
    const orderId = 'order_12345';
    const paymentId = 'pay_67890';
    const validSig = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(`${orderId}|${paymentId}`)
      .digest('hex');

    assert.equal(verifyRazorpayPaymentSignature({ orderId, paymentId, signature: validSig }), true);
    assert.equal(verifyRazorpayPaymentSignature({ orderId, paymentId, signature: 'bad' }), false);
    assert.equal(verifyRazorpayPaymentSignature({ orderId, paymentId: 'pay_other', signature: validSig }), false);
  } finally {
    if (prevKeySecret === undefined) delete process.env.RAZORPAY_KEY_SECRET;
    else process.env.RAZORPAY_KEY_SECRET = prevKeySecret;
  }
});

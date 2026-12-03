import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {
  checkIntegrationCredentials,
  verifyRazorpayPaymentSignature,
  verifyRazorpaySignature,
} from './integrationsService.ts';

test('checkIntegrationCredentials reports disconnected accurately when secrets are missing and connected when set', () => {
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

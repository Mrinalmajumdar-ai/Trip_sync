import crypto from 'node:crypto';

const DEMO_SECRET = 'tripsync_razorpay_test_demo_secret';
const DEMO_WEBHOOK_SECRET = 'tripsync_razorpay_webhook_demo_secret';

export function getRazorpayConfig() {
  const keyId = (process.env.RAZORPAY_KEY_ID || '').trim();
  const keySecret = (process.env.RAZORPAY_KEY_SECRET || '').trim();
  const webhookSecret = (process.env.RAZORPAY_WEBHOOK_SECRET || '').trim();

  const hasLiveTestKeys =
    keyId &&
    keySecret &&
    !keyId.includes('your_key_id') &&
    !keySecret.includes('your_razorpay');

  return {
    hasLiveTestKeys,
    keyId: hasLiveTestKeys ? keyId : 'rzp_test_tripsync_demo',
    keySecret: hasLiveTestKeys ? keySecret : DEMO_SECRET,
    webhookSecret: webhookSecret && !webhookSecret.includes('your_razorpay') ? webhookSecret : DEMO_WEBHOOK_SECRET
  };
}

/**
 * Creates a Razorpay Test Order (real API when test keys are configured,
 * or deterministic HMAC-compatible test order in zero-config sandbox mode).
 */
export async function createPaymentOrder({ amountInr, receipt, notes = {} }) {
  const cfg = getRazorpayConfig();
  const amountPaise = Math.max(100, Math.round(Number(amountInr) * 100));

  if (cfg.hasLiveTestKeys) {
    const auth = Buffer.from(`${cfg.keyId}:${cfg.keySecret}`).toString('base64');
    const res = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${auth}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        amount: amountPaise,
        currency: 'INR',
        receipt,
        notes
      })
    });
    const order = await res.json();
    if (!res.ok) {
      throw new Error(order?.error?.description || 'Failed to create Razorpay test order.');
    }
    return {
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: cfg.keyId,
      simulated: false
    };
  }

  return {
    orderId: `order_test_${crypto.randomBytes(6).toString('hex')}`,
    amount: amountPaise,
    currency: 'INR',
    keyId: cfg.keyId,
    simulated: true
  };
}

/**
 * Verifies Razorpay checkout signature: HMAC_SHA256(orderId + "|" + paymentId, keySecret)
 */
export function verifyPaymentSignature({ orderId, paymentId, signature }) {
  if (!orderId || !paymentId || !signature) return false;
  const cfg = getRazorpayConfig();
  const expected = crypto
    .createHmac('sha256', cfg.keySecret)
    .update(`${orderId}|${paymentId}`)
    .digest('hex');

  const sigBuf = Buffer.from(String(signature), 'utf8');
  const expBuf = Buffer.from(expected, 'utf8');
  if (sigBuf.length !== expBuf.length) return false;
  return crypto.timingSafeEqual(sigBuf, expBuf);
}

/**
 * Helper for sandbox demo checkout & automated test scripts when real Razorpay keys are not set.
 */
export function signSimulatedTestPayment({ orderId, paymentId }) {
  const cfg = getRazorpayConfig();
  if (cfg.hasLiveTestKeys) {
    throw new Error('Simulated signing is disabled when live Razorpay test keys are active.');
  }
  return crypto
    .createHmac('sha256', cfg.keySecret)
    .update(`${orderId}|${paymentId}`)
    .digest('hex');
}

/**
 * Verifies Razorpay Webhook X-Razorpay-Signature header using HMAC-SHA256 of raw request body.
 */
export function verifyWebhookSignature(rawBodyString, headerSignature) {
  if (!rawBodyString || !headerSignature) return false;
  const cfg = getRazorpayConfig();
  const expected = crypto
    .createHmac('sha256', cfg.webhookSecret)
    .update(rawBodyString)
    .digest('hex');

  const sigBuf = Buffer.from(String(headerSignature), 'utf8');
  const expBuf = Buffer.from(expected, 'utf8');
  if (sigBuf.length !== expBuf.length) return false;
  return crypto.timingSafeEqual(sigBuf, expBuf);
}

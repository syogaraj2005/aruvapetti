import crypto from 'crypto';

const getGatewaySecret = () =>
  process.env.PAYMENT_KEY_SECRET || 'aruvapetti_test_gateway_secret';

/**
 * Create a payment gateway order in test mode (or production Razorpay-compatible).
 */
export const createPaymentOrder = async ({ amount, orderId }) => {
  const provider = process.env.PAYMENT_GATEWAY_PROVIDER || 'razorpay';
  const mode = process.env.PAYMENT_MODE || 'test';
  const gatewayOrderId = `order_test_${crypto.randomBytes(6).toString('hex')}`;

  return {
    provider,
    mode,
    keyId: process.env.PAYMENT_KEY_ID || 'rzp_test_placeholder',
    gatewayOrderId,
    amountInPaise: Math.round(Number(amount) * 100),
    currency: 'INR',
    receipt: orderId,
  };
};

/**
 * Compute HMAC-SHA256 signature for gateway verification.
 */
export const generateGatewaySignature = (gatewayOrderId, gatewayPaymentId) => {
  return crypto
    .createHmac('sha256', getGatewaySecret())
    .update(`${gatewayOrderId}|${gatewayPaymentId}`)
    .digest('hex');
};

/**
 * Server-side signature verification. Never mark online payment Paid without passing this check.
 */
export const verifyPaymentSignature = ({ gatewayOrderId, gatewayPaymentId, signature }) => {
  if (!gatewayOrderId || !gatewayPaymentId || !signature) {
    return false;
  }
  const expected = generateGatewaySignature(gatewayOrderId, gatewayPaymentId);
  try {
    return crypto.timingSafeEqual(Buffer.from(expected, 'utf8'), Buffer.from(signature, 'utf8'));
  } catch {
    return false;
  }
};

import crypto from 'crypto';
import Order from '../models/Order.js';
import Cart from '../models/Cart.js';
import {
  createPaymentOrder,
  generateGatewaySignature,
  verifyPaymentSignature,
} from '../services/paymentService.js';

export const createPayment = async (req, res, next) => {
  try {
    const { orderId } = req.body;
    const order = await Order.findOne({ orderId: String(orderId).toUpperCase() });

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found.' });
    }
    if (order.paymentStatus === 'Paid') {
      return res.status(400).json({ success: false, message: 'Order is already paid.' });
    }

    const gwOrder = await createPaymentOrder({
      amount: order.totalAmount,
      orderId: order.orderId,
    });

    order.paymentGatewayMeta = {
      provider: gwOrder.provider,
      mode: gwOrder.mode,
      gatewayOrderId: gwOrder.gatewayOrderId,
      gatewayPaymentId: '',
      verified: false,
    };
    await order.save();

    res.json({
      success: true,
      paymentOrder: gwOrder,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Server-side payment verification.
 * Never marks online payment successful without cryptographic signature verification.
 */
export const verifyPayment = async (req, res, next) => {
  try {
    const { orderId, gatewayOrderId, gatewayPaymentId, signature, simulateTestCheckout } = req.body;

    const order = await Order.findOne({ orderId: String(orderId).toUpperCase() });
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found.' });
    }

    let resolvedGatewayOrderId = gatewayOrderId || order.paymentGatewayMeta?.gatewayOrderId;
    let resolvedPaymentId = gatewayPaymentId;
    let resolvedSignature = signature;

    // In explicit Test Mode only: simulate gateway callback producing HMAC signature, then verify it
    if (simulateTestCheckout === true) {
      if ((process.env.PAYMENT_MODE || 'test') !== 'test') {
        return res.status(403).json({
          success: false,
          message: 'Test checkout simulation is disabled in production mode.',
        });
      }
      if (!resolvedGatewayOrderId) {
        return res.status(400).json({
          success: false,
          message: 'Payment gateway order must be initialized first.',
        });
      }
      resolvedPaymentId = `pay_test_${crypto.randomBytes(6).toString('hex')}`;
      resolvedSignature = generateGatewaySignature(resolvedGatewayOrderId, resolvedPaymentId);
    }

    // Strict server-side verification
    const isValid =
      resolvedGatewayOrderId === order.paymentGatewayMeta?.gatewayOrderId &&
      verifyPaymentSignature({
        gatewayOrderId: resolvedGatewayOrderId,
        gatewayPaymentId: resolvedPaymentId,
        signature: resolvedSignature,
      });

    if (!isValid) {
      order.paymentStatus = 'Failed';
      await order.save();
      return res.status(400).json({
        success: false,
        message: 'Payment signature verification failed. Payment not marked successful.',
      });
    }

    order.paymentStatus = 'Paid';
    order.paymentGatewayMeta.gatewayPaymentId = resolvedPaymentId;
    order.paymentGatewayMeta.verified = true;

    if (order.orderStatus === 'Pending') {
      order.orderStatus = 'Confirmed';
      order.statusHistory.push({
        status: 'Confirmed',
        note: `Verified ${order.paymentMethod} payment (${resolvedPaymentId})`,
        updatedAt: new Date(),
      });
    }

    await order.save();

    if (order.user) {
      await Cart.findOneAndUpdate({ user: order.user }, { items: [] });
    }

    res.json({
      success: true,
      message: 'Payment verified and confirmed.',
      order,
    });
  } catch (error) {
    next(error);
  }
};

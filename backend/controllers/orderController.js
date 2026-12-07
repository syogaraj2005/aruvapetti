import mongoose from 'mongoose';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import Cart from '../models/Cart.js';
import WebsiteSettings from '../models/WebsiteSettings.js';
import { generateOrderId } from '../utils/generateIds.js';
import { sendOrderConfirmationEmail, sendAdminAlertEmail } from '../services/emailService.js';

export const createOrder = async (req, res, next) => {
  try {
    const { customerDetails, items, paymentMethod, notes } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ success: false, message: 'Order must include at least one item.' });
    }

    const settings = (await WebsiteSettings.findOne({ key: 'main' })) || {
      deliveryCharge: 120,
      freeDeliveryThreshold: 2500,
    };

    // Server-side price & stock verification
    const resolvedItems = [];
    let subtotal = 0;

    for (const item of items) {
      const product = await Product.findById(item.productId || item.product);
      if (!product || !product.isActive) {
        return res.status(404).json({
          success: false,
          message: `Product not available: ${item.name || item.productId}`,
        });
      }

      const qty = Math.max(1, Number(item.quantity || 1));
      if (product.availability === 'Out of Stock') {
        return res.status(400).json({
          success: false,
          message: `${product.name} is currently out of stock.`,
        });
      }
      if (product.availability === 'In Stock' && product.stock > 0 && product.stock < qty) {
        return res.status(400).json({
          success: false,
          message: `Only ${product.stock} unit(s) available for ${product.name}.`,
        });
      }

      resolvedItems.push({
        product: product._id,
        name: product.name,
        tamilName: product.tamilName,
        image: product.images?.[0] || '',
        unitPrice: product.price,
        size: item.size || '',
        quantity: qty,
      });

      subtotal += product.price * qty;

      // Update inventory
      if (product.stock >= qty) {
        product.stock -= qty;
        if (product.stock === 0 && product.availability === 'In Stock') {
          product.availability = 'Out of Stock';
        }
        await product.save();
      }
    }

    const deliveryCharge =
      subtotal === 0 || subtotal >= (settings.freeDeliveryThreshold || 2500)
        ? 0
        : Number(settings.deliveryCharge ?? 120);
    const totalAmount = subtotal + deliveryCharge;
    const orderId = generateOrderId();

    const order = await Order.create({
      orderId,
      user: req.user ? req.user._id : null,
      isGuest: !req.user,
      customerDetails,
      items: resolvedItems,
      subtotal,
      deliveryCharge,
      discount: 0,
      totalAmount,
      paymentMethod,
      paymentStatus: 'Pending', // Online payments are never marked Paid until server verification
      orderStatus: 'Pending',
      statusHistory: [
        {
          status: 'Pending',
          note: `Order placed (${paymentMethod})`,
          updatedAt: new Date(),
        },
      ],
      notes: notes || '',
    });

    // Clear persisted cart if logged in and COD (or after checkout creation)
    if (req.user && paymentMethod === 'Cash on Delivery') {
      await Cart.findOneAndUpdate({ user: req.user._id }, { items: [] });
    }

    sendOrderConfirmationEmail(order).catch(() => {});
    sendAdminAlertEmail({
      subject: `New Order ${order.orderId}`,
      message: `New order ${order.orderId} from ${customerDetails.fullName} (${customerDetails.mobile}) — ₹${totalAmount} via ${paymentMethod}.`,
    }).catch(() => {});

    res.status(201).json({
      success: true,
      message: 'Order placed successfully.',
      order,
    });
  } catch (error) {
    next(error);
  }
};

export const getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({
      $or: [{ user: req.user._id }, { 'customerDetails.email': req.user.email.toLowerCase() }],
    }).sort({ createdAt: -1 });
    res.json({ success: true, orders });
  } catch (error) {
    next(error);
  }
};

export const getOrderById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { mobile } = req.query;

    const query = mongoose.Types.ObjectId.isValid(id)
      ? { _id: id }
      : { orderId: id.toUpperCase() };

    const order = await Order.findOne(query);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found.' });
    }

    const isOwner =
      req.user &&
      (req.user.role === 'admin' ||
        (order.user && order.user.toString() === req.user._id.toString()) ||
        order.customerDetails.email === req.user.email.toLowerCase());

    const isMobileVerified =
      mobile &&
      order.customerDetails.mobile.replace(/\D/g, '').endsWith(mobile.replace(/\D/g, ''));

    if (!isOwner && !isMobileVerified) {
      return res.status(403).json({
        success: false,
        message: 'Provide registered mobile number or log in to view order details.',
      });
    }

    res.json({ success: true, order });
  } catch (error) {
    next(error);
  }
};

export const trackOrder = async (req, res, next) => {
  try {
    const { orderId } = req.params;
    const { mobile } = req.query;

    if (!mobile && (!req.user || req.user.role !== 'admin')) {
      return res.status(400).json({
        success: false,
        message: 'Registered mobile number is required to track your order.',
      });
    }

    const order = await Order.findOne({ orderId: orderId.toUpperCase() });
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order ID not found.' });
    }

    if (req.user?.role !== 'admin') {
      const cleanReq = String(mobile).replace(/\D/g, '');
      const cleanOrder = order.customerDetails.mobile.replace(/\D/g, '');
      if (!cleanReq || !cleanOrder.endsWith(cleanReq)) {
        return res.status(403).json({
          success: false,
          message: 'Mobile number does not match this Order ID.',
        });
      }
    }

    res.json({ success: true, order });
  } catch (error) {
    next(error);
  }
};

export const downloadInvoice = async (req, res, next) => {
  try {
    const order = await Order.findOne(
      mongoose.Types.ObjectId.isValid(req.params.id)
        ? { _id: req.params.id }
        : { orderId: req.params.id.toUpperCase() }
    );
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found.' });
    }

    const rows = order.items
      .map(
        (i) => `
      <tr>
        <td style="padding:8px;border-bottom:1px solid #ddd;">${i.name} ${i.tamilName ? `(${i.tamilName})` : ''} ${i.size ? `[${i.size}]` : ''}</td>
        <td style="padding:8px;border-bottom:1px solid #ddd;text-align:center;">${i.quantity}</td>
        <td style="padding:8px;border-bottom:1px solid #ddd;text-align:right;">₹${i.unitPrice}</td>
        <td style="padding:8px;border-bottom:1px solid #ddd;text-align:right;">₹${i.unitPrice * i.quantity}</td>
      </tr>`
      )
      .join('');

    const html = `<!doctype html>
<html>
<head><meta charset="utf-8"><title>Invoice ${order.orderId}</title></head>
<body style="font-family:Arial,sans-serif;max-width:720px;margin:32px auto;color:#1b3b2b;">
  <h1 style="margin-bottom:4px;">ARUVAPETTI — Tax / Order Invoice</h1>
  <p style="margin-top:0;color:#666;">Traditional Craftsmanship. Modern Shopping.</p>
  <hr/>
  <p><strong>Order ID:</strong> ${order.orderId}<br/>
     <strong>Date:</strong> ${new Date(order.createdAt).toLocaleString()}<br/>
     <strong>Order Status:</strong> ${order.orderStatus}<br/>
     <strong>Payment:</strong> ${order.paymentMethod} (${order.paymentStatus})</p>
  <p><strong>Billed / Shipped To:</strong><br/>
     ${order.customerDetails.fullName} (${order.customerDetails.mobile})<br/>
     ${order.customerDetails.houseNumber}, ${order.customerDetails.street}, ${order.customerDetails.villageTown}<br/>
     ${order.customerDetails.district}, ${order.customerDetails.state} - ${order.customerDetails.pincode}</p>
  <table style="width:100%;border-collapse:collapse;margin-top:16px;">
    <thead>
      <tr style="background:#f3ece0;">
        <th style="padding:8px;text-align:left;">Product</th>
        <th style="padding:8px;text-align:center;">Qty</th>
        <th style="padding:8px;text-align:right;">Unit Price</th>
        <th style="padding:8px;text-align:right;">Total</th>
      </tr>
    </thead>
    <tbody>${rows}</tbody>
  </table>
  <div style="text-align:right;margin-top:16px;">
    <p>Subtotal: <strong>₹${order.subtotal}</strong><br/>
       Delivery: <strong>₹${order.deliveryCharge}</strong><br/>
       Grand Total: <strong style="font-size:18px;">₹${order.totalAmount}</strong></p>
  </div>
</body>
</html>`;

    res.setHeader('Content-Type', 'text/html');
    res.setHeader('Content-Disposition', `attachment; filename="Invoice-${order.orderId}.html"`);
    res.send(html);
  } catch (error) {
    next(error);
  }
};

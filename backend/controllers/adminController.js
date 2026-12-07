import Product from '../models/Product.js';
import Order from '../models/Order.js';
import User from '../models/User.js';
import Review from '../models/Review.js';
import WholesaleEnquiry from '../models/WholesaleEnquiry.js';
import ContactMessage from '../models/ContactMessage.js';
import WebsiteSettings from '../models/WebsiteSettings.js';

const recalculateProductRating = async (productId) => {
  if (!productId) return;
  const approved = await Review.find({ product: productId, status: 'approved' });
  const numReviews = approved.length;
  const averageRating =
    numReviews > 0
      ? Number((approved.reduce((sum, r) => sum + r.rating, 0) / numReviews).toFixed(1))
      : 0;
  await Product.findByIdAndUpdate(productId, { numReviews, averageRating });
};

export const getDashboardStats = async (req, res, next) => {
  try {
    const [
      totalProducts,
      totalOrders,
      pendingOrders,
      completedOrders,
      totalCustomers,
      revenueAgg,
      wholesaleEnquiries,
      lowStockProducts,
      recentOrders,
    ] = await Promise.all([
      Product.countDocuments(),
      Order.countDocuments(),
      Order.countDocuments({
        orderStatus: { $in: ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Out for Delivery'] },
      }),
      Order.countDocuments({ orderStatus: 'Delivered' }),
      User.countDocuments({ role: 'customer' }),
      Order.aggregate([
        { $match: { orderStatus: { $ne: 'Cancelled' } } },
        { $group: { _id: null, totalRevenue: { $sum: '$totalAmount' } } },
      ]),
      WholesaleEnquiry.countDocuments(),
      Product.countDocuments({ stock: { $lte: 5 }, availability: { $ne: 'Made to Order' } }),
      Order.find().sort({ createdAt: -1 }).limit(6),
    ]);

    res.json({
      success: true,
      stats: {
        totalProducts,
        totalOrders,
        pendingOrders,
        completedOrders,
        totalCustomers,
        totalRevenue: revenueAgg[0]?.totalRevenue || 0,
        wholesaleEnquiries,
        lowStockProducts,
      },
      recentOrders,
    });
  } catch (error) {
    next(error);
  }
};

export const getAdminProducts = async (req, res, next) => {
  try {
    const products = await Product.find()
      .populate('category', 'name tamilName slug')
      .sort({ createdAt: 1 });
    res.json({ success: true, products });
  } catch (error) {
    next(error);
  }
};

export const getAllOrders = async (req, res, next) => {
  try {
    const { search, status, page = 1, limit = 25 } = req.query;
    const filter = {};
    if (status && status !== 'all') filter.orderStatus = status;

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [
        { orderId: regex },
        { 'customerDetails.fullName': regex },
        { 'customerDetails.mobile': regex },
        { 'customerDetails.email': regex },
      ];
    }

    const pageNum = Math.max(1, Number(page));
    const limitNum = Math.min(100, Math.max(1, Number(limit)));

    const [orders, total] = await Promise.all([
      Order.find(filter)
        .sort({ createdAt: -1 })
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum),
      Order.countDocuments(filter),
    ]);

    res.json({
      success: true,
      orders,
      page: pageNum,
      pages: Math.max(1, Math.ceil(total / limitNum)),
      total,
    });
  } catch (error) {
    next(error);
  }
};

export const updateOrderStatus = async (req, res, next) => {
  try {
    const { status, note } = req.body;
    const allowed = [
      'Pending',
      'Confirmed',
      'Processing',
      'Shipped',
      'Out for Delivery',
      'Delivered',
      'Cancelled',
    ];
    if (!allowed.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid order status.' });
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found.' });
    }

    const previous = order.orderStatus;
    order.orderStatus = status;
    order.statusHistory.push({
      status,
      note: note || `Updated from ${previous} to ${status}`,
      updatedAt: new Date(),
    });

    if (status === 'Delivered' && order.paymentMethod === 'Cash on Delivery') {
      order.paymentStatus = 'Paid';
    }

    if (status === 'Cancelled' && previous !== 'Cancelled') {
      for (const item of order.items) {
        await Product.findByIdAndUpdate(item.product, { $inc: { stock: item.quantity } });
      }
    }

    await order.save();
    res.json({ success: true, message: `Order updated to ${status}.`, order });
  } catch (error) {
    next(error);
  }
};

export const getCustomers = async (req, res, next) => {
  try {
    const { search } = req.query;
    const filter = { role: 'customer' };
    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [{ name: regex }, { email: regex }, { mobile: regex }];
    }

    const users = await User.find(filter).select('-password').sort({ createdAt: -1 });
    const customers = await Promise.all(
      users.map(async (u) => {
        const orders = await Order.find({
          $or: [{ user: u._id }, { 'customerDetails.email': u.email.toLowerCase() }],
        }).sort({ createdAt: -1 });
        const totalSpent = orders
          .filter((o) => o.orderStatus !== 'Cancelled')
          .reduce((sum, o) => sum + o.totalAmount, 0);
        return {
          ...u.toObject(),
          orderCount: orders.length,
          totalSpent,
          lastOrderDate: orders[0]?.createdAt || null,
        };
      })
    );

    res.json({ success: true, customers });
  } catch (error) {
    next(error);
  }
};

export const getCustomerOrders = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      return res.status(404).json({ success: false, message: 'Customer not found.' });
    }
    const orders = await Order.find({
      $or: [{ user: user._id }, { 'customerDetails.email': user.email.toLowerCase() }],
    }).sort({ createdAt: -1 });
    res.json({ success: true, customer: user, orders });
  } catch (error) {
    next(error);
  }
};

export const getWholesaleEnquiries = async (req, res, next) => {
  try {
    const { status } = req.query;
    const filter = status && status !== 'all' ? { status } : {};
    const enquiries = await WholesaleEnquiry.find(filter).sort({ createdAt: -1 });
    res.json({ success: true, enquiries });
  } catch (error) {
    next(error);
  }
};

export const updateWholesaleEnquiry = async (req, res, next) => {
  try {
    const { status, adminNotes } = req.body;
    const enquiry = await WholesaleEnquiry.findById(req.params.id);
    if (!enquiry) {
      return res.status(404).json({ success: false, message: 'Wholesale enquiry not found.' });
    }
    if (status) enquiry.status = status;
    if (adminNotes !== undefined) enquiry.adminNotes = adminNotes;
    await enquiry.save();
    res.json({ success: true, message: 'Wholesale enquiry updated.', enquiry });
  } catch (error) {
    next(error);
  }
};

export const getAdminReviews = async (req, res, next) => {
  try {
    const { status } = req.query;
    const filter = status && status !== 'all' ? { status } : {};
    const reviews = await Review.find(filter)
      .populate('product', 'name tamilName slug')
      .sort({ createdAt: -1 });
    res.json({ success: true, reviews });
  } catch (error) {
    next(error);
  }
};

export const updateReviewStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['approved', 'rejected', 'pending'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status.' });
    }
    const review = await Review.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!review) return res.status(404).json({ success: false, message: 'Review not found.' });
    await recalculateProductRating(review.product);
    res.json({ success: true, message: `Review ${status}.`, review });
  } catch (error) {
    next(error);
  }
};

export const deleteReview = async (req, res, next) => {
  try {
    const review = await Review.findByIdAndDelete(req.params.id);
    if (!review) return res.status(404).json({ success: false, message: 'Review not found.' });
    await recalculateProductRating(review.product);
    res.json({ success: true, message: 'Review deleted.' });
  } catch (error) {
    next(error);
  }
};

export const getContactMessages = async (req, res, next) => {
  try {
    const messages = await ContactMessage.find().sort({ createdAt: -1 });
    res.json({ success: true, messages });
  } catch (error) {
    next(error);
  }
};

export const updateContactStatus = async (req, res, next) => {
  try {
    const msg = await ContactMessage.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true }
    );
    if (!msg) return res.status(404).json({ success: false, message: 'Message not found.' });
    res.json({ success: true, message: 'Contact message updated.', contactMessage: msg });
  } catch (error) {
    next(error);
  }
};

export const updateWebsiteSettings = async (req, res, next) => {
  try {
    const updates = req.body;
    let settings = await WebsiteSettings.findOne({ key: 'main' });
    if (!settings) {
      settings = await WebsiteSettings.create({ key: 'main', ...updates });
    } else {
      Object.assign(settings, updates);
      await settings.save();
    }
    res.json({ success: true, message: 'Website settings updated.', settings });
  } catch (error) {
    next(error);
  }
};

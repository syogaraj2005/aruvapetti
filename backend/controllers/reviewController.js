import Review from '../models/Review.js';
import Product from '../models/Product.js';
import Order from '../models/Order.js';

export const getReviews = async (req, res, next) => {
  try {
    const { product } = req.query;
    const filter = { status: 'approved' };
    if (product) filter.product = product;

    const reviews = await Review.find(filter)
      .populate('product', 'name tamilName slug')
      .sort({ createdAt: -1 });

    const total = reviews.length;
    const averageRating =
      total > 0
        ? Number((reviews.reduce((sum, r) => sum + r.rating, 0) / total).toFixed(1))
        : 0;

    res.json({ success: true, reviews, stats: { total, averageRating } });
  } catch (error) {
    next(error);
  }
};

export const createReview = async (req, res, next) => {
  try {
    const { product, customerName, location, rating, title, comment } = req.body;

    let verifiedPurchase = false;
    if (product) {
      const prodDoc = await Product.findById(product);
      if (!prodDoc) {
        return res.status(404).json({ success: false, message: 'Product not found.' });
      }
      if (req.user) {
        const hasOrdered = await Order.exists({
          user: req.user._id,
          orderStatus: { $ne: 'Cancelled' },
          'items.product': prodDoc._id,
        });
        verifiedPurchase = Boolean(hasOrdered);
      }
    }

    const review = await Review.create({
      product: product || null,
      user: req.user ? req.user._id : null,
      customerName,
      location: location || 'Tamil Nadu',
      rating: Number(rating),
      title: title || '',
      comment,
      verifiedPurchase,
      status: 'pending',
    });

    res.status(201).json({
      success: true,
      message: 'Thank you! Your review has been submitted for admin approval.',
      review,
    });
  } catch (error) {
    next(error);
  }
};

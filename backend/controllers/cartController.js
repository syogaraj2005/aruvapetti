import Cart from '../models/Cart.js';
import Product from '../models/Product.js';

const formatPopulatedCart = (cartDoc) => {
  if (!cartDoc) return [];
  return cartDoc.items
    .filter((i) => i.product && i.product.isActive)
    .map((i) => ({
      productId: i.product._id.toString(),
      slug: i.product.slug,
      name: i.product.name,
      tamilName: i.product.tamilName,
      image: i.product.images?.[0] || '',
      price: i.product.price,
      isDemoPrice: i.product.isDemoPrice,
      size: i.size || '',
      quantity: i.quantity,
    }));
};

export const getCart = async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id }).populate('items.product');
    res.json({ success: true, items: formatPopulatedCart(cart) });
  } catch (error) {
    next(error);
  }
};

export const addToCart = async (req, res, next) => {
  try {
    const { productId, quantity = 1, size = '' } = req.body;
    const product = await Product.findById(productId);
    if (!product || !product.isActive) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }

    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      cart = await Cart.create({ user: req.user._id, items: [] });
    }

    const idx = cart.items.findIndex(
      (i) => i.product.toString() === productId && (i.size || '') === (size || '')
    );

    if (idx > -1) {
      cart.items[idx].quantity += Math.max(1, Number(quantity));
    } else {
      cart.items.push({
        product: product._id,
        size: size || '',
        quantity: Math.max(1, Number(quantity)),
      });
    }

    await cart.save();
    await cart.populate('items.product');
    res.json({ success: true, items: formatPopulatedCart(cart) });
  } catch (error) {
    next(error);
  }
};

export const updateCartItem = async (req, res, next) => {
  try {
    const { productId, size = '', quantity } = req.body;
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      return res.json({ success: true, items: [] });
    }

    const idx = cart.items.findIndex(
      (i) => i.product.toString() === productId && (i.size || '') === (size || '')
    );

    if (idx > -1) {
      if (Number(quantity) <= 0) {
        cart.items.splice(idx, 1);
      } else {
        cart.items[idx].quantity = Number(quantity);
      }
      await cart.save();
    }

    await cart.populate('items.product');
    res.json({ success: true, items: formatPopulatedCart(cart) });
  } catch (error) {
    next(error);
  }
};

export const removeCartItem = async (req, res, next) => {
  try {
    const { productId, size = '' } = req.body;
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) return res.json({ success: true, items: [] });

    cart.items = cart.items.filter(
      (i) => !(i.product.toString() === productId && (i.size || '') === (size || ''))
    );
    await cart.save();
    await cart.populate('items.product');
    res.json({ success: true, items: formatPopulatedCart(cart) });
  } catch (error) {
    next(error);
  }
};

export const syncCart = async (req, res, next) => {
  try {
    const { items = [] } = req.body;
    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      cart = await Cart.create({ user: req.user._id, items: [] });
    }

    for (const incoming of items) {
      const product = await Product.findById(incoming.productId);
      if (!product || !product.isActive) continue;
      const idx = cart.items.findIndex(
        (i) =>
          i.product.toString() === incoming.productId &&
          (i.size || '') === (incoming.size || '')
      );
      if (idx > -1) {
        cart.items[idx].quantity = Math.max(
          cart.items[idx].quantity,
          Number(incoming.quantity || 1)
        );
      } else {
        cart.items.push({
          product: product._id,
          size: incoming.size || '',
          quantity: Math.max(1, Number(incoming.quantity || 1)),
        });
      }
    }

    await cart.save();
    await cart.populate('items.product');
    res.json({ success: true, items: formatPopulatedCart(cart) });
  } catch (error) {
    next(error);
  }
};

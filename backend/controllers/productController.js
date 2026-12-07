import mongoose from 'mongoose';
import Product from '../models/Product.js';
import Category from '../models/Category.js';
import Review from '../models/Review.js';
import { slugify } from '../utils/generateIds.js';

export const getCategories = async (req, res, next) => {
  try {
    const categories = await Category.find({ isActive: true }).sort({ displayOrder: 1 });
    res.json({ success: true, categories });
  } catch (error) {
    next(error);
  }
};

export const getProducts = async (req, res, next) => {
  try {
    const {
      search,
      category,
      minPrice,
      maxPrice,
      availability,
      featured,
      sort = 'newest',
      page = 1,
      limit = 8,
    } = req.query;

    const filter = { isActive: true };

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [
        { name: regex },
        { tamilName: regex },
        { shortDescription: regex },
        { description: regex },
      ];
    }

    if (category && category !== 'all') {
      if (mongoose.Types.ObjectId.isValid(category)) {
        filter.category = category;
      } else {
        const catDoc = await Category.findOne({ slug: category.toLowerCase() });
        if (catDoc) filter.category = catDoc._id;
        else return res.json({ success: true, products: [], page: 1, pages: 1, total: 0 });
      }
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      filter.price = {};
      if (minPrice !== undefined && minPrice !== '') filter.price.$gte = Number(minPrice);
      if (maxPrice !== undefined && maxPrice !== '') filter.price.$lte = Number(maxPrice);
    }

    if (availability && availability !== 'all') {
      filter.availability = availability;
    }

    if (featured === 'true') {
      filter.featured = true;
    }

    let sortObj = { createdAt: 1 };
    if (sort === 'price_asc') sortObj = { price: 1 };
    else if (sort === 'price_desc') sortObj = { price: -1 };
    else if (sort === 'rating') sortObj = { averageRating: -1, numReviews: -1 };
    else if (sort === 'newest') sortObj = { createdAt: -1 };

    const pageNum = Math.max(1, Number(page));
    const limitNum = Math.min(50, Math.max(1, Number(limit)));

    const [products, total] = await Promise.all([
      Product.find(filter)
        .populate('category', 'name tamilName slug')
        .sort(sortObj)
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum),
      Product.countDocuments(filter),
    ]);

    res.json({
      success: true,
      products,
      page: pageNum,
      pages: Math.max(1, Math.ceil(total / limitNum)),
      total,
    });
  } catch (error) {
    next(error);
  }
};

export const getProductById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const query = mongoose.Types.ObjectId.isValid(id) ? { _id: id } : { slug: id.toLowerCase() };

    const product = await Product.findOne(query).populate(
      'category',
      'name tamilName slug description tamilDescription'
    );
    if (!product || (!product.isActive && req.user?.role !== 'admin')) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }

    const [reviews, relatedProducts] = await Promise.all([
      Review.find({ product: product._id, status: 'approved' }).sort({ createdAt: -1 }),
      Product.find({
        _id: { $ne: product._id },
        isActive: true,
      })
        .populate('category', 'name tamilName slug')
        .limit(3),
    ]);

    res.json({ success: true, product, reviews, relatedProducts });
  } catch (error) {
    next(error);
  }
};

export const uploadProductImages = async (req, res, next) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ success: false, message: 'No image files uploaded.' });
    }
    const urls = req.files.map((f) => `/uploads/${f.filename}`);
    res.status(201).json({ success: true, urls });
  } catch (error) {
    next(error);
  }
};

export const createProduct = async (req, res, next) => {
  try {
    const {
      name,
      tamilName,
      category,
      price,
      shortDescription,
      tamilShortDescription,
      description,
      tamilDescription,
      images,
      specifications,
      availableSizes,
      stock,
      availability,
      isActive,
      featured,
    } = req.body;

    // Enforce one of the 4 official categories
    const catDoc = await Category.findById(category);
    if (!catDoc) {
      return res.status(400).json({
        success: false,
        message: 'Product must belong to one of the four official Aruvapetti categories.',
      });
    }

    const uploadedUrls = (req.files || []).map((f) => `/uploads/${f.filename}`);
    let imageList = uploadedUrls;
    if (images) {
      const parsed = typeof images === 'string' ? JSON.parse(images) : images;
      imageList = [...uploadedUrls, ...(Array.isArray(parsed) ? parsed : [parsed])].filter(Boolean);
    }

    const baseSlug = slugify(name);
    const exists = await Product.findOne({ slug: baseSlug });
    const finalSlug = exists ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

    const parsedSpecs =
      typeof specifications === 'string' ? JSON.parse(specifications) : specifications || [];
    const parsedSizes =
      typeof availableSizes === 'string' ? JSON.parse(availableSizes) : availableSizes || [];

    const numericStock = Number(stock ?? 0);

    const product = await Product.create({
      name,
      tamilName: tamilName || name,
      slug: finalSlug,
      category: catDoc._id,
      price: Number(price ?? 0),
      isDemoPrice: false,
      shortDescription,
      tamilShortDescription: tamilShortDescription || '',
      description,
      tamilDescription: tamilDescription || '',
      images: imageList,
      specifications: parsedSpecs,
      availableSizes: parsedSizes,
      stock: numericStock,
      availability: availability || (numericStock > 0 ? 'In Stock' : 'Made to Order'),
      isActive: isActive !== undefined ? Boolean(isActive) : true,
      featured: featured === true || featured === 'true',
    });

    const populated = await product.populate('category', 'name tamilName slug');
    res.status(201).json({ success: true, message: 'Product created.', product: populated });
  } catch (error) {
    next(error);
  }
};

export const updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }

    const {
      name,
      tamilName,
      category,
      price,
      shortDescription,
      tamilShortDescription,
      description,
      tamilDescription,
      images,
      specifications,
      availableSizes,
      stock,
      availability,
      isActive,
      featured,
    } = req.body;

    if (name !== undefined) product.name = name;
    if (tamilName !== undefined) product.tamilName = tamilName;
    if (category !== undefined) {
      const catDoc = await Category.findById(category);
      if (!catDoc) {
        return res.status(400).json({ success: false, message: 'Invalid category.' });
      }
      product.category = catDoc._id;
    }
    if (price !== undefined) {
      product.price = Number(price);
      product.isDemoPrice = false;
    }
    if (shortDescription !== undefined) product.shortDescription = shortDescription;
    if (tamilShortDescription !== undefined) product.tamilShortDescription = tamilShortDescription;
    if (description !== undefined) product.description = description;
    if (tamilDescription !== undefined) product.tamilDescription = tamilDescription;
    if (stock !== undefined) product.stock = Number(stock);
    if (availability !== undefined) product.availability = availability;
    if (isActive !== undefined) product.isActive = Boolean(isActive);
    if (featured !== undefined) product.featured = featured === true || featured === 'true';

    if (specifications !== undefined) {
      product.specifications =
        typeof specifications === 'string' ? JSON.parse(specifications) : specifications;
    }
    if (availableSizes !== undefined) {
      product.availableSizes =
        typeof availableSizes === 'string' ? JSON.parse(availableSizes) : availableSizes;
    }

    const uploadedUrls = (req.files || []).map((f) => `/uploads/${f.filename}`);
    if (images !== undefined || uploadedUrls.length > 0) {
      const existing = images
        ? typeof images === 'string'
          ? JSON.parse(images)
          : images
        : product.images;
      product.images = [...(Array.isArray(existing) ? existing : []), ...uploadedUrls].filter(
        Boolean
      );
    }

    await product.save();
    const populated = await product.populate('category', 'name tamilName slug');
    res.json({ success: true, message: 'Product updated.', product: populated });
  } catch (error) {
    next(error);
  }
};

export const deleteProduct = async (req, res, next) => {
  try {
    const deleted = await Product.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }
    res.json({ success: true, message: 'Product deleted.' });
  } catch (error) {
    next(error);
  }
};

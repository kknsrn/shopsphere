import { z } from 'zod';
import Product from '../models/Product.js';
import { ApiError, asyncHandler } from '../middleware/error.js';

export const productSchema = z.object({
  name: z.string().min(2).max(120),
  description: z.string().min(10).max(3000),
  price: z.coerce.number().min(0),
  category: z.string().min(2).max(40),
  brand: z.string().max(60).optional().default(''),
  image: z.string().url(),
  stock: z.coerce.number().int().min(0),
});

export const reviewSchema = z.object({
  rating: z.coerce.number().int().min(1).max(5),
  comment: z.string().min(3).max(1000),
});

const SORTS = {
  newest: { createdAt: -1 },
  'price-asc': { price: 1 },
  'price-desc': { price: -1 },
  rating: { rating: -1 },
};

// GET /api/products?q=&category=&minPrice=&maxPrice=&sort=&page=&limit=
export const listProducts = asyncHandler(async (req, res) => {
  const { q, category, minPrice, maxPrice, sort = 'newest' } = req.query;
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(48, Math.max(1, Number(req.query.limit) || 12));

  const filter = {};
  if (q) {
    const rx = new RegExp(String(q).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ name: rx }, { brand: rx }, { description: rx }];
  }
  if (category) filter.category = category;
  if (minPrice || maxPrice) {
    filter.price = {};
    if (minPrice) filter.price.$gte = Number(minPrice);
    if (maxPrice) filter.price.$lte = Number(maxPrice);
  }

  const [products, total] = await Promise.all([
    Product.find(filter)
      .select('-reviews')
      .sort(SORTS[sort] || SORTS.newest)
      .skip((page - 1) * limit)
      .limit(limit),
    Product.countDocuments(filter),
  ]);

  res.json({ products, page, pages: Math.ceil(total / limit) || 1, total });
});

export const listCategories = asyncHandler(async (_req, res) => {
  res.json(await Product.distinct('category'));
});

export const getProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) throw new ApiError(404, 'Product not found');
  res.json(product);
});

export const createProduct = asyncHandler(async (req, res) => {
  res.status(201).json(await Product.create(req.body));
});

export const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!product) throw new ApiError(404, 'Product not found');
  res.json(product);
});

export const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) throw new ApiError(404, 'Product not found');
  res.json({ message: 'Product deleted' });
});

export const addReview = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) throw new ApiError(404, 'Product not found');
  if (product.reviews.some((r) => r.user.equals(req.user._id))) {
    throw new ApiError(400, 'You have already reviewed this product');
  }
  product.reviews.push({ user: req.user._id, name: req.user.name, ...req.body });
  product.recalculateRating();
  await product.save();
  res.status(201).json(product);
});

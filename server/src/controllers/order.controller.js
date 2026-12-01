import { z } from 'zod';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import { ApiError, asyncHandler } from '../middleware/error.js';

export const orderSchema = z.object({
  items: z
    .array(z.object({ product: z.string().length(24), qty: z.coerce.number().int().min(1).max(20) }))
    .min(1),
  shippingAddress: z.object({
    fullName: z.string().min(2),
    address: z.string().min(5),
    city: z.string().min(2),
    pincode: z.string().regex(/^\d{6}$/, 'Pincode must be 6 digits'),
    phone: z.string().regex(/^\d{10}$/, 'Phone must be 10 digits'),
  }),
});

export const statusSchema = z.object({
  status: z.enum(['pending', 'paid', 'shipped', 'delivered', 'cancelled']),
});

const round = (n) => Math.round(n * 100) / 100;

// Prices are always computed on the server from DB values — never trusted from the client.
export function calculatePrices(items) {
  const itemsPrice = round(items.reduce((sum, i) => sum + i.price * i.qty, 0));
  const shippingPrice = itemsPrice >= 999 ? 0 : 49;
  const taxPrice = round(itemsPrice * 0.18);
  return { itemsPrice, shippingPrice, taxPrice, totalPrice: round(itemsPrice + shippingPrice + taxPrice) };
}

export const createOrder = asyncHandler(async (req, res) => {
  const { items, shippingAddress } = req.body;
  const products = await Product.find({ _id: { $in: items.map((i) => i.product) } });
  const byId = new Map(products.map((p) => [p.id, p]));

  const orderItems = items.map((i) => {
    const p = byId.get(i.product);
    if (!p) throw new ApiError(400, 'A product in your cart no longer exists');
    if (p.stock < i.qty) throw new ApiError(400, `Only ${p.stock} left of ${p.name}`);
    return { product: p._id, name: p.name, image: p.image, price: p.price, qty: i.qty };
  });

  // Atomically reserve stock; roll back if any item sold out in the meantime
  const reserved = [];
  for (const item of orderItems) {
    const updated = await Product.findOneAndUpdate(
      { _id: item.product, stock: { $gte: item.qty } },
      { $inc: { stock: -item.qty } }
    );
    if (!updated) {
      await Promise.all(reserved.map((r) => Product.updateOne({ _id: r.product }, { $inc: { stock: r.qty } })));
      throw new ApiError(409, `${item.name} just went out of stock`);
    }
    reserved.push(item);
  }

  const order = await Order.create({
    user: req.user._id,
    items: orderItems,
    shippingAddress,
    ...calculatePrices(orderItems),
  });
  res.status(201).json(order);
});

export const myOrders = asyncHandler(async (req, res) => {
  res.json(await Order.find({ user: req.user._id }).sort({ createdAt: -1 }));
});

export const getOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate('user', 'name email');
  if (!order) throw new ApiError(404, 'Order not found');
  if (req.user.role !== 'admin' && !order.user._id.equals(req.user._id)) throw new ApiError(403, 'Forbidden');
  res.json(order);
});

// Mock payment — in production this would verify a Razorpay/Stripe signature
export const payOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) throw new ApiError(404, 'Order not found');
  if (!order.user.equals(req.user._id)) throw new ApiError(403, 'Forbidden');
  if (order.status !== 'pending') throw new ApiError(400, 'Order is not pending payment');
  order.status = 'paid';
  order.paidAt = new Date();
  res.json(await order.save());
});

export const allOrders = asyncHandler(async (_req, res) => {
  res.json(await Order.find().populate('user', 'name email').sort({ createdAt: -1 }));
});

export const updateStatus = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) throw new ApiError(404, 'Order not found');
  order.status = req.body.status;
  if (req.body.status === 'delivered') order.deliveredAt = new Date();
  res.json(await order.save());
});

export const stats = asyncHandler(async (_req, res) => {
  const [summary] = await Order.aggregate([
    { $match: { status: { $in: ['paid', 'shipped', 'delivered'] } } },
    { $group: { _id: null, revenue: { $sum: '$totalPrice' }, orders: { $sum: 1 } } },
  ]);
  const [products, lowStock] = await Promise.all([
    Product.countDocuments(),
    Product.countDocuments({ stock: { $lte: 5 } }),
  ]);
  res.json({ revenue: summary?.revenue || 0, paidOrders: summary?.orders || 0, products, lowStock });
});

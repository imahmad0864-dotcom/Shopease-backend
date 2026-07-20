const mongoose = require('mongoose');
const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Product = require('../models/Product');
const asyncHandler = require('../utils/asyncHandler');

const SHIPPING_FEE = 5;

// Creates an order from the user's cart. No payment gateway is involved -
// orders are placed as cash on delivery / manual transfer and confirmed later.
const createOrder = asyncHandler(async (req, res) => {
  const { shippingAddress, paymentMethod } = req.body;

  if (!shippingAddress) {
    return res.status(400).json({ message: 'shippingAddress is required' });
  }

  const cart = await Cart.findOne({ user: req.user._id }).populate('items.product');

  if (!cart || cart.items.length === 0) {
    return res.status(400).json({ message: 'Your cart is empty' });
  }

  const session = await mongoose.startSession();

  try {
    let order;

    await session.withTransaction(async () => {
      let itemsTotal = 0;
      const orderItems = [];

      for (const cartItem of cart.items) {
        const product = await Product.findById(cartItem.product._id).session(session);

        if (!product || !product.isActive) {
          throw new Error(`${cartItem.product.name || 'A product'} in your cart is no longer available`);
        }

        if (product.stock < cartItem.quantity) {
          throw new Error(`Not enough stock for ${product.name}. Only ${product.stock} left`);
        }

        product.stock -= cartItem.quantity;
        await product.save({ session });

        orderItems.push({
          product: product._id,
          name: product.name,
          price: product.price,
          quantity: cartItem.quantity,
        });

        itemsTotal += product.price * cartItem.quantity;
      }

      const totalAmount = itemsTotal + SHIPPING_FEE;

      const created = await Order.create(
        [
          {
            user: req.user._id,
            items: orderItems,
            shippingAddress,
            paymentMethod: paymentMethod || 'cash_on_delivery',
            itemsTotal,
            shippingFee: SHIPPING_FEE,
            totalAmount,
          },
        ],
        { session }
      );

      order = created[0];

      cart.items = [];
      await cart.save({ session });
    });

    res.status(201).json(order);
  } catch (err) {
    res.status(400).json({ message: err.message });
  } finally {
    session.endSession();
  }
});

const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json(orders);
});

const getOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);

  if (!order) {
    return res.status(404).json({ message: 'Order not found' });
  }

  const isOwner = order.user.toString() === req.user._id.toString();
  if (!isOwner && req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Not authorized to view this order' });
  }

  res.json(order);
});

const getAllOrders = asyncHandler(async (req, res) => {
  const { status, page = 1, limit = 20 } = req.query;

  const filter = {};
  if (status) filter.status = status;

  const skip = (Number(page) - 1) * Number(limit);

  const [orders, total] = await Promise.all([
    Order.find(filter).populate('user', 'name email').skip(skip).limit(Number(limit)).sort({ createdAt: -1 }),
    Order.countDocuments(filter),
  ]);

  res.json({ orders, page: Number(page), totalPages: Math.ceil(total / Number(limit)), totalResults: total });
});

const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status, cancelReason } = req.body;
  const validStatuses = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];

  if (!validStatuses.includes(status)) {
    return res.status(400).json({ message: 'Invalid status value' });
  }

  const order = await Order.findById(req.params.id);
  if (!order) {
    return res.status(404).json({ message: 'Order not found' });
  }

  // restock items if an active order gets cancelled
  if (status === 'cancelled' && order.status !== 'cancelled') {
    for (const item of order.items) {
      await Product.findByIdAndUpdate(item.product, { $inc: { stock: item.quantity } });
    }
    order.cancelReason = cancelReason || 'Cancelled by admin';
  }

  order.status = status;
  if (status === 'delivered') {
    order.isPaid = true;
    order.paidAt = order.paidAt || new Date();
  }

  await order.save();
  res.json(order);
});

module.exports = { createOrder, getMyOrders, getOrderById, getAllOrders, updateOrderStatus };

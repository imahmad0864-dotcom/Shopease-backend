const Product = require('../models/Product');
const asyncHandler = require('../utils/asyncHandler');

const getProducts = asyncHandler(async (req, res) => {
  const { search, category, minPrice, maxPrice, page = 1, limit = 12 } = req.query;

  const filter = { isActive: true };

  if (search) filter.$text = { $search: search };
  if (category) filter.category = category;
  if (minPrice || maxPrice) {
    filter.price = {};
    if (minPrice) filter.price.$gte = Number(minPrice);
    if (maxPrice) filter.price.$lte = Number(maxPrice);
  }

  const skip = (Number(page) - 1) * Number(limit);

  const [products, total] = await Promise.all([
    Product.find(filter).skip(skip).limit(Number(limit)).sort({ createdAt: -1 }),
    Product.countDocuments(filter),
  ]);

  res.json({
    products,
    page: Number(page),
    totalPages: Math.ceil(total / Number(limit)),
    totalResults: total,
  });
});

const getProductById = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (!product) {
    return res.status(404).json({ message: 'Product not found' });
  }

  res.json(product);
});

const createProduct = asyncHandler(async (req, res) => {
  const { name, description, price, category, stock, imageUrl, lowStockThreshold } = req.body;

  if (!name || !description || price === undefined || !category) {
    return res.status(400).json({ message: 'name, description, price and category are required' });
  }

  const product = await Product.create({
    name,
    description,
    price,
    category,
    stock: stock || 0,
    imageUrl,
    lowStockThreshold,
    createdBy: req.user._id,
  });

  res.status(201).json(product);
});

const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (!product) {
    return res.status(404).json({ message: 'Product not found' });
  }

  const fields = ['name', 'description', 'price', 'category', 'imageUrl', 'lowStockThreshold', 'isActive'];
  fields.forEach((field) => {
    if (req.body[field] !== undefined) product[field] = req.body[field];
  });

  const updated = await product.save();
  res.json(updated);
});

const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (!product) {
    return res.status(404).json({ message: 'Product not found' });
  }

  await product.deleteOne();
  res.json({ message: 'Product removed' });
});

// Inventory management

const adjustStock = asyncHandler(async (req, res) => {
  const { quantity, mode = 'set' } = req.body;

  if (quantity === undefined || quantity < 0) {
    return res.status(400).json({ message: 'A valid quantity is required' });
  }

  const product = await Product.findById(req.params.id);
  if (!product) {
    return res.status(404).json({ message: 'Product not found' });
  }

  if (mode === 'increment') {
    product.stock += Number(quantity);
  } else if (mode === 'decrement') {
    product.stock = Math.max(0, product.stock - Number(quantity));
  } else {
    product.stock = Number(quantity);
  }

  await product.save();
  res.json(product);
});

const getLowStockProducts = asyncHandler(async (req, res) => {
  const products = await Product.find({
    $expr: { $lte: ['$stock', '$lowStockThreshold'] },
  });

  res.json(products);
});

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  adjustStock,
  getLowStockProducts,
};

require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const User = require('./models/User');
const Product = require('./models/Product');

const seed = async () => {
  await connectDB();

  await User.deleteMany({ email: 'admin@example.com' });

  const admin = await User.create({
    name: 'Admin',
    email: 'admin@example.com',
    password: 'admin1234',
    role: 'admin',
  });

  await Product.deleteMany({});

  await Product.create([
    {
      name: 'Wireless Mouse',
      description: 'Ergonomic wireless mouse with USB receiver',
      price: 19.99,
      category: 'Electronics',
      stock: 40,
      createdBy: admin._id,
    },
    {
      name: 'Mechanical Keyboard',
      description: 'RGB backlit mechanical keyboard, blue switches',
      price: 59.99,
      category: 'Electronics',
      stock: 25,
      createdBy: admin._id,
    },
    {
      name: 'Canvas Backpack',
      description: 'Durable canvas backpack with laptop sleeve',
      price: 34.5,
      category: 'Bags',
      stock: 15,
      createdBy: admin._id,
    },
  ]);

  console.log('Seed data created. Admin login: admin@example.com / admin1234');
  await mongoose.disconnect();
  process.exit(0);
};

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});

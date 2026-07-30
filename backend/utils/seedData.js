/* eslint-disable no-console */
require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Category = require('../models/Category');
const LostItem = require('../models/LostItem');
const FoundItem = require('../models/FoundItem');

const run = async () => {
  await connectDB();

  console.log('Clearing existing sample collections...');
  await Promise.all([
    User.deleteMany({ email: { $regex: /@example\.com$/ } }),
    Category.deleteMany({}),
    LostItem.deleteMany({}),
    FoundItem.deleteMany({}),
  ]);

  console.log('Creating admin and demo users...');
  const admin = await User.create({
    name: 'Admin User',
    email: 'admin@example.com',
    password: 'Admin@1234',
    role: 'admin',
    isVerified: true,
  });

  const alice = await User.create({
    name: 'Alice Johnson',
    email: 'alice@example.com',
    password: 'Password@123',
    role: 'user',
    isVerified: true,
  });

  const bob = await User.create({
    name: 'Bob Martinez',
    email: 'bob@example.com',
    password: 'Password@123',
    role: 'user',
    isVerified: true,
  });

  console.log('Creating categories...');
  const categoryNames = [
    { name: 'Electronics', icon: 'FaLaptop' },
    { name: 'Bags & Wallets', icon: 'FaBriefcase' },
    { name: 'Keys', icon: 'FaKey' },
    { name: 'Documents & Cards', icon: 'FaIdCard' },
    { name: 'Jewelry', icon: 'FaGem' },
    { name: 'Clothing', icon: 'FaTshirt' },
    { name: 'Pets', icon: 'FaPaw' },
    { name: 'Other', icon: 'FaBoxOpen' },
  ];
  const categories = await Category.insertMany(
    categoryNames.map((c) => ({ ...c, createdBy: admin._id }))
  );
  const catByName = Object.fromEntries(categories.map((c) => [c.name, c._id]));

  console.log('Creating sample lost items...');
  await LostItem.insertMany([
    {
      title: 'Black iPhone 15 Pro',
      category: catByName.Electronics,
      description: 'Lost near the university library, has a cracked screen protector and a blue case.',
      dateLost: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
      location: { address: 'Main Library, University Campus' },
      reward: 50,
      brand: 'Apple',
      color: 'Black',
      uniqueMarks: 'Small crack on top-right of screen protector',
      reportedBy: alice._id,
    },
    {
      title: 'Brown Leather Wallet',
      category: catByName['Bags & Wallets'],
      description: 'Lost my wallet somewhere between the cafeteria and the parking lot.',
      dateLost: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      location: { address: 'Cafeteria Building, University Campus' },
      brand: 'Fossil',
      color: 'Brown',
      reportedBy: bob._id,
    },
  ]);

  console.log('Creating sample found items...');
  await FoundItem.insertMany([
    {
      title: 'Set of Car Keys',
      category: catByName.Keys,
      description: 'Found a set of keys with a Toyota keychain near the gym entrance.',
      dateFound: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
      location: { address: 'Gym Entrance, University Campus' },
      currentHolder: 'Campus Security Office, Room 12',
      reportedBy: admin._id,
    },
  ]);

  console.log('Seed complete. Sample credentials:');
  console.log('  Admin: admin@example.com / Admin@1234');
  console.log('  User:  alice@example.com / Password@123');
  console.log('  User:  bob@example.com   / Password@123');

  await mongoose.connection.close();
  process.exit(0);
};

run().catch((err) => {
  console.error('Seeding failed:', err);
  process.exit(1);
});

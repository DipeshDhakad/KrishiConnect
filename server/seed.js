require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Product = require('./models/Product');
const Bid = require('./models/Bid');
const Order = require('./models/Order');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/agridirect';

async function seed() {
  console.log('Connecting to MongoDB at:', MONGO_URI);
  await mongoose.connect(MONGO_URI);
  console.log('Connected to MongoDB.');

  console.log('Clearing existing collections in MongoDB...');
  await Promise.all([
    User.deleteMany({}),
    Product.deleteMany({}),
    Bid.deleteMany({}),
    Order.deleteMany({})
  ]);

  const passwordHash = await bcrypt.hash('password123', 10);

  console.log('Inserting users into MongoDB...');
  const usersData = [
    { name: 'Ramesh Patel', email: 'ramesh@farm.com', phone: '+91 98260 12345', role: 'farmer', active: true },
    // { name: 'Suresh Kumar', email: 'suresh@farm.com', phone: '+91 98261 23456', role: 'farmer', active: true },
    // { name: 'Anita Sharma', email: 'anita@farm.com', phone: '+91 98262 34567', role: 'farmer', active: true },
    // { name: 'Rahul Khanna (Taj Dining)', email: 'rahul@tajdining.com', phone: '+91 99100 45678', role: 'buyer', active: true },
    // { name: 'Priya Verma (Green Oasis)', email: 'priya@greenoasis.in', phone: '+91 98111 56789', role: 'buyer', active: true },
    { name: 'Amit Roy (FreshBite Kitchens)', email: 'amit@freshbite.com', phone: '+91 97112 67890', role: 'buyer', active: true },
    { name: 'Kavita Joshi (Royal Spices)', email: 'kavita@royalspices.com', phone: '+91 98765 00000', role: 'buyer', active: false },
    { name: 'Vikram Singh (Admin)', email: 'admin@krishiconnect.com', phone: '+91 98000 11223', role: 'admin', active: true },
    // { name: 'Vikram Singh (Admin Legacy)', email: 'admin@agridirect.com', phone: '+91 98000 11224', role: 'admin', active: true }
  ];

  const userMap = {};
  for (const u of usersData) {
    const doc = await User.create({ ...u, password: passwordHash });
    userMap[u.email] = doc._id;
  }
  console.log(`Inserted ${Object.keys(userMap).length} users into MongoDB.`);

  console.log('Inserting products into MongoDB...');
  const now = Date.now();
  const day = 86400000;

  const productsData = [
    {
      farmer: userMap['ramesh@farm.com'],
      name: 'Organic Sharbati Wheat',
      description: '100% Certified organic whole wheat from Sehore black soil fields. Sun-dried, golden luster, chemical pesticide-free with high natural gluten.',
      image: 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&w=600&q=80',
      quantity: 500,
      unit: 'KG',
      basePrice: 42,
      bidEndDate: new Date(now + 10 * day),
      status: 'OPEN',
      highestBid: 48,
      highestBidder: userMap['rahul@tajdining.com']
    },
    {
      farmer: userMap['ramesh@farm.com'],
      name: 'Organic Farm-Fresh Vine Tomatoes',
      description: 'Grade-A 100% certified organic ripe red hybrid tomatoes grown with natural compost. Firm texture, pesticide-free, perfect for gourmet dining.',
      image: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=600&q=80',
      quantity: 800,
      unit: 'KG',
      basePrice: 28,
      bidEndDate: new Date(now + 6 * day),
      status: 'OPEN',
      highestBid: 33,
      highestBidder: userMap['priya@greenoasis.in']
    },
    {
      farmer: userMap['suresh@farm.com'],
      name: 'Organic Basmati Paddy 1121 Extra Long',
      description: 'Traditional certified organic fragrant 1121 paddy with 8.4mm grain length. Cultivated strictly using bio-fertilizers and zero chemicals.',
      image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=600&q=80',
      quantity: 25,
      unit: 'QUINTAL',
      basePrice: 3800,
      bidEndDate: new Date(now + 14 * day),
      status: 'OPEN',
      highestBid: 4100,
      highestBidder: userMap['rahul@tajdining.com']
    },
    {
      farmer: userMap['anita@farm.com'],
      name: 'Organic Kashmiri Royal Delicious Apples',
      description: 'Certified organic hand-picked crisp high-altitude apples from Shopian orchards. Wax-free, pesticide-free, exquisite sweet-tart aroma.',
      image: 'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?auto=format&fit=crop&w=600&q=80',
      quantity: 1200,
      unit: 'KG',
      basePrice: 110,
      bidEndDate: new Date(now + 9 * day),
      status: 'OPEN',
      highestBid: 125,
      highestBidder: userMap['amit@freshbite.com']
    },
    {
      farmer: userMap['ramesh@farm.com'],
      name: 'Organic Nashik Red Onions (Export Grade)',
      description: 'Naturally grown organic red onions with tight skins, zero chemical sprouting inhibitors, certified organic compost cultivation.',
      image: 'https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?auto=format&fit=crop&w=600&q=80',
      quantity: 50,
      unit: 'QUINTAL',
      basePrice: 2100,
      bidEndDate: new Date(now - 4 * day),
      status: 'SOLD',
      highestBid: 2350,
      highestBidder: userMap['rahul@tajdining.com']
    },
    {
      farmer: userMap['ramesh@farm.com'],
      name: 'Organic Ratnagiri Alphonso Mangoes (GI Tag)',
      description: 'Premium GI-tagged certified organic Hapus mangoes, naturally tree-ripened without calcium carbide. Exquisite sweetness and pulp.',
      image: 'https://images.unsplash.com/photo-1553279768-865429fa0078?auto=format&fit=crop&w=600&q=80',
      quantity: 300,
      unit: 'KG',
      basePrice: 350,
      bidEndDate: new Date(now - 2 * day),
      status: 'SOLD',
      highestBid: 420,
      highestBidder: userMap['rahul@tajdining.com']
    },
    {
      farmer: userMap['suresh@farm.com'],
      name: 'Organic Golden Russet Potatoes',
      description: 'Clean washed organic high-starch potatoes grown in vermicompost rich soil. Certified chemical-free with zero greening.',
      image: 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&w=600&q=80',
      quantity: 40,
      unit: 'QUINTAL',
      basePrice: 1600,
      bidEndDate: new Date(now - 1 * day),
      status: 'SOLD',
      highestBid: 1850,
      highestBidder: userMap['priya@greenoasis.in']
    },
    {
      farmer: userMap['anita@farm.com'],
      name: 'Organic Crisp Shimla Green Capsicum',
      description: 'Certified organic greenhouse bell peppers, thick-walled, deep green hue, sorted and sanitized without synthetic chemicals.',
      image: 'https://images.unsplash.com/photo-1563565375-f3fdfdbefa83?auto=format&fit=crop&w=600&q=80',
      quantity: 350,
      unit: 'KG',
      basePrice: 65,
      bidEndDate: new Date(now + 12 * day),
      status: 'OPEN',
      highestBid: 75,
      highestBidder: userMap['rahul@tajdining.com']
    },
    {
      farmer: userMap['anita@farm.com'],
      name: 'Organic Idukki Green Cardamom (8mm Bold)',
      description: 'High elevation certified organic shade-grown cardamom pods, 8mm bold green size, high essential oil content and zero sulfur wash.',
      image: 'https://images.unsplash.com/photo-1615485500704-8e990f9900f7?auto=format&fit=crop&w=600&q=80',
      quantity: 80,
      unit: 'KG',
      basePrice: 1800,
      bidEndDate: new Date(now - 5 * day),
      status: 'CLOSED',
      highestBid: 0,
      highestBidder: null
    },
    {
      farmer: userMap['suresh@farm.com'],
      name: 'Organic Malwa Yellow Soybeans',
      description: 'Non-GMO 100% certified organic yellow soybean grain with 40%+ protein value, sorted for organic tofu & plant-based foods.',
      image: 'https://images.unsplash.com/photo-1599940824399-b87987ceb72a?auto=format&fit=crop&w=600&q=80',
      quantity: 15,
      unit: 'TON',
      basePrice: 46000,
      bidEndDate: new Date(now + 18 * day),
      status: 'OPEN',
      highestBid: 47500,
      highestBidder: userMap['amit@freshbite.com']
    }
  ];

  const productDocs = [];
  for (const p of productsData) {
    const doc = await Product.create(p);
    productDocs.push(doc);
  }
  console.log(`Inserted ${productDocs.length} products into MongoDB.`);

  console.log('Inserting bids into MongoDB...');
  const bidsData = [
    { product: productDocs[0]._id, buyer: userMap['amit@freshbite.com'], amount: 44, createdAt: new Date(now - 3 * day) },
    { product: productDocs[0]._id, buyer: userMap['priya@greenoasis.in'], amount: 46, createdAt: new Date(now - 2 * day) },
    { product: productDocs[0]._id, buyer: userMap['rahul@tajdining.com'], amount: 48, createdAt: new Date(now - 1 * day) },

    { product: productDocs[1]._id, buyer: userMap['rahul@tajdining.com'], amount: 30, createdAt: new Date(now - 3 * day) },
    { product: productDocs[1]._id, buyer: userMap['priya@greenoasis.in'], amount: 33, createdAt: new Date(now - 1 * day) },

    { product: productDocs[2]._id, buyer: userMap['amit@freshbite.com'], amount: 3950, createdAt: new Date(now - 4 * day) },
    { product: productDocs[2]._id, buyer: userMap['rahul@tajdining.com'], amount: 4100, createdAt: new Date(now - 2 * day) },

    { product: productDocs[3]._id, buyer: userMap['priya@greenoasis.in'], amount: 120, createdAt: new Date(now - 3 * day) },
    { product: productDocs[3]._id, buyer: userMap['amit@freshbite.com'], amount: 125, createdAt: new Date(now - 1 * day) },

    { product: productDocs[4]._id, buyer: userMap['amit@freshbite.com'], amount: 2200, createdAt: new Date(now - 6 * day) },
    { product: productDocs[4]._id, buyer: userMap['rahul@tajdining.com'], amount: 2350, createdAt: new Date(now - 5 * day) },

    { product: productDocs[5]._id, buyer: userMap['priya@greenoasis.in'], amount: 380, createdAt: new Date(now - 4 * day) },
    { product: productDocs[5]._id, buyer: userMap['rahul@tajdining.com'], amount: 420, createdAt: new Date(now - 3 * day) },

    { product: productDocs[6]._id, buyer: userMap['rahul@tajdining.com'], amount: 1700, createdAt: new Date(now - 3 * day) },
    { product: productDocs[6]._id, buyer: userMap['priya@greenoasis.in'], amount: 1850, createdAt: new Date(now - 2 * day) },

    { product: productDocs[7]._id, buyer: userMap['priya@greenoasis.in'], amount: 70, createdAt: new Date(now - 2 * day) },
    { product: productDocs[7]._id, buyer: userMap['rahul@tajdining.com'], amount: 75, createdAt: new Date(now - 1 * day) },

    { product: productDocs[9]._id, buyer: userMap['amit@freshbite.com'], amount: 47500, createdAt: new Date(now - 1 * day) }
  ];

  await Bid.insertMany(bidsData);
  console.log(`Inserted ${bidsData.length} bids into MongoDB.`);

  console.log('Inserting orders into MongoDB...');
  const ordersData = [
    {
      product: productDocs[4]._id,
      buyer: userMap['rahul@tajdining.com'],
      farmer: userMap['ramesh@farm.com'],
      amount: 2350,
      status: 'DELIVERED',
      createdAt: new Date(now - 4 * day)
    },
    {
      product: productDocs[5]._id,
      buyer: userMap['rahul@tajdining.com'],
      farmer: userMap['ramesh@farm.com'],
      amount: 420,
      status: 'SHIPPED',
      createdAt: new Date(now - 2 * day)
    },
    {
      product: productDocs[6]._id,
      buyer: userMap['priya@greenoasis.in'],
      farmer: userMap['suresh@farm.com'],
      amount: 1850,
      status: 'CONFIRMED',
      createdAt: new Date(now - 1 * day)
    }
  ];

  await Order.insertMany(ordersData);
  console.log(`Inserted ${ordersData.length} orders into MongoDB.`);

  console.log('✅ MongoDB seeding completed successfully!');
  await mongoose.disconnect();
  process.exit(0);
}

seed().catch(err => {
  console.error('❌ MongoDB seeding failed:', err);
  process.exit(1);
});

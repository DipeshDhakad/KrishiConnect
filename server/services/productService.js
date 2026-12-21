const Product = require('../models/Product'), Order = require('../models/Order');
const realTime = require('../realTime');
const err = (m, s = 400) => Object.assign(new Error(m), { status: s });

const finalize = async p => {
  if (p.status !== 'OPEN') return p;
  if (p.highestBidder) {
    const o = await Order.create({ product: p._id, buyer: p.highestBidder, farmer: p.farmer, amount: p.highestBid });
    p.status = 'SOLD';
    realTime.emit('order:created', o);
  } else {
    p.status = 'CLOSED';
  }
  const saved = await p.save();
  realTime.emit('product:updated', saved);
  return saved;
};

exports.closeExpired = async () => {
  for (const p of await Product.find({ status: 'OPEN', bidEndDate: { $lt: new Date() } })) {
    await finalize(p);
  }
};

exports.create = async (farmer, d) => {
  if (!d.name || !d.quantity || !d.basePrice || !d.bidEndDate) throw err('Fill all required fields');
  if (!/organic/i.test(d.name)) {
    throw err('KrishiConnect exclusively permits organic items. Crop name must contain "Organic" (e.g., Organic Wheat, Organic Apples).');
  }
  const p = await Product.create({ ...d, farmer });
  realTime.emit('product:created', p);
  return p;
};

exports.list = async ({ search, status }) => {
  await exports.closeExpired();
  const q = {};
  if (search) q.name = new RegExp(search, 'i');
  if (status && status !== 'ALL') q.status = status;
  return Product.find(q).populate('farmer', 'name').sort('-createdAt');
};

exports.mine = async farmer => {
  await exports.closeExpired();
  return Product.find({ farmer }).sort('-createdAt');
};

exports.remove = async (id, farmer) => {
  const p = await Product.findOne({ _id: id, farmer });
  if (!p) throw err('Product not found', 404);
  await p.deleteOne();
  realTime.emit('product:deleted', { id });
};

exports.accept = async (id, farmer) => {
  const p = await Product.findOne({ _id: id, farmer });
  if (!p) throw err('Product not found', 404);
  if (!p.highestBidder) throw err('No bids to accept yet');
  return finalize(p);
};

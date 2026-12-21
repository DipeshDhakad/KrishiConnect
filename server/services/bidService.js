const Bid = require('../models/Bid'), Product = require('../models/Product'), Order = require('../models/Order');
const realTime = require('../realTime');
const err = (m, s = 400) => Object.assign(new Error(m), { status: s });

exports.place = async (buyer, productId, amount) => {
  const p = await Product.findById(productId);
  if (!p) throw err('Product not found', 404);
  if (p.status !== 'OPEN' || p.bidEndDate < new Date()) throw err('Bidding is closed for this product');
  amount = Number(amount);
  const ok = p.highestBid ? amount > p.highestBid : amount >= p.basePrice;
  if (!ok) throw err(p.highestBid ? `Bid must be higher than ₹${p.highestBid}` : `Bid must be at least ₹${p.basePrice}`);

  const bid = await Bid.create({ product: p._id, buyer, amount });
  p.highestBid = amount;
  p.highestBidder = buyer;
  await p.save();

  realTime.emit('bid:placed', { productId: p._id, highestBid: amount, bidder: buyer });
  realTime.emit('product:updated', p);
  return bid;
};

exports.mine = async buyer => {
  const bids = await Bid.find({ buyer }).populate('product', 'name unit status highestBid').sort('-createdAt');
  const won = await Order.countDocuments({ buyer });
  return { bids, won, lots: new Set(bids.map(b => String(b.product?._id))).size };
};

exports.forProduct = async (product, farmer) => {
  const p = await Product.findOne({ _id: product, farmer });
  if (!p) return [];
  return Bid.find({ product }).populate('buyer', 'name').sort('-amount');
};

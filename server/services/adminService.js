const User = require('../models/User'), Product = require('../models/Product'), Order = require('../models/Order'), Bid = require('../models/Bid');
const realTime = require('../realTime');

exports.users = () => User.find({ role: { $ne: 'admin' } }).sort('-createdAt');

exports.toggle = async id => {
  const u = await User.findById(id);
  if (!u) throw new Error('User not found');
  u.active = !u.active;
  const saved = await u.save();
  realTime.emit('user:updated', saved);
  return saved;
};

exports.stats = async () => ({
  users: await User.countDocuments(),
  products: await Product.countDocuments(),
  bids: await Bid.countDocuments(),
  orders: await Order.countDocuments()
});

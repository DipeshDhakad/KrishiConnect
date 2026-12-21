const Order = require('../models/Order');
const realTime = require('../realTime');
const err = (m, s = 400) => Object.assign(new Error(m), { status: s });

exports.list = u =>
  Order.find(u.role === 'farmer' ? { farmer: u._id || u.id } : u.role === 'buyer' ? { buyer: u._id || u.id } : {})
    .populate('product', 'name quantity unit')
    .populate('buyer farmer', 'name phone')
    .sort('-createdAt');

exports.setStatus = async (id, farmer, status) => {
  const o = await Order.findOne({ _id: id, farmer });
  if (!o) throw err('Order not found', 404);
  o.status = status;
  const saved = await o.save();
  realTime.emit('order:updated', saved);
  return saved;
};

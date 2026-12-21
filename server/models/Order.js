const m = require('mongoose');
module.exports = m.model('Order', new m.Schema({
  product: { type: m.Types.ObjectId, ref: 'Product' }, buyer: { type: m.Types.ObjectId, ref: 'User' },
  farmer: { type: m.Types.ObjectId, ref: 'User' }, amount: Number,
  status: { type: String, enum: ['PENDING', 'CONFIRMED', 'SHIPPED', 'DELIVERED'], default: 'CONFIRMED' }
}, { timestamps: true }));

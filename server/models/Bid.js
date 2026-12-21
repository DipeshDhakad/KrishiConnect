const m = require('mongoose');
module.exports = m.model('Bid', new m.Schema({
  product: { type: m.Types.ObjectId, ref: 'Product', required: true },
  buyer: { type: m.Types.ObjectId, ref: 'User', required: true }, amount: { type: Number, required: true }
}, { timestamps: true }));

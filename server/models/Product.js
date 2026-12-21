const m = require('mongoose');
module.exports = m.model('Product', new m.Schema({
  farmer: { type: m.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true }, description: String, image: String,
  quantity: { type: Number, required: true }, unit: { type: String, default: 'KG' },
  basePrice: { type: Number, required: true }, bidEndDate: { type: Date, required: true },
  status: { type: String, enum: ['OPEN', 'CLOSED', 'SOLD'], default: 'OPEN' },
  highestBid: { type: Number, default: 0 }, highestBidder: { type: m.Types.ObjectId, ref: 'User' }
}, { timestamps: true }));

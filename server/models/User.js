const m = require('mongoose');
module.exports = m.model('User', new m.Schema({
  name: { type: String, required: true }, email: { type: String, required: true, unique: true, lowercase: true },
  phone: String, password: { type: String, required: true, select: false },
  role: { type: String, enum: ['farmer', 'buyer', 'admin'], default: 'buyer' }, active: { type: Boolean, default: true }
}, { timestamps: true }));

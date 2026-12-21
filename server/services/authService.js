const bcrypt = require('bcryptjs'), User = require('../models/User'), { sign } = require('../middleware/auth');
const err = (m, s = 400) => Object.assign(new Error(m), { status: s });

exports.register = async ({ name, email, phone, password, role }) => {
  if (!name || !email || !password) throw err('Name, email and password are required');
  email = (email || '').toLowerCase().trim();
  if (await User.findOne({ email })) throw err('Email already registered');
  if (!['farmer', 'buyer'].includes(role)) role = 'buyer';
  const u = await User.create({ name, email, phone, role, password: await bcrypt.hash(password, 10) });
  return { token: sign(u), user: { id: u._id, _id: u._id, name, email, phone, role } };
};

exports.login = async ({ email, password }) => {
  email = (email || '').toLowerCase().trim();
  const u = await User.findOne({ email }).select('+password');
  if (!u || !(await bcrypt.compare(password || '', u.password))) throw err('Invalid email or password', 401);
  if (!u.active) throw err('Account disabled by admin', 403);
  return { token: sign(u), user: { id: u._id, _id: u._id, name: u.name, email: u.email, phone: u.phone, role: u.role } };
};

exports.update = async (id, { name, phone }) => {
  const u = await User.findByIdAndUpdate(id, { name, phone }, { new: true });
  if (!u) throw err('User not found', 404);
  return u;
};

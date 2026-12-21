const jwt = require('jsonwebtoken'), User = require('../models/User');
exports.sign = u => jwt.sign({ id: u._id || u.id }, process.env.JWT_SECRET || 'dev', { expiresIn: '7d' });
exports.auth = (...roles) => async (req, res, next) => {
  try {
    const t = (req.headers.authorization || '').split(' ')[1];
    const { id } = jwt.verify(t, process.env.JWT_SECRET || 'dev');
    const u = await User.findById(id);
    if (!u || !u.active) throw new Error();
    if (roles.length && !roles.includes(u.role)) return res.status(403).json({ message: 'Access denied' });
    req.user = u; next();
  } catch { res.status(401).json({ message: 'Please log in again' }); }
};

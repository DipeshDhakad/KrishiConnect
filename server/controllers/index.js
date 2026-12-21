const A = require('../services/authService'), P = require('../services/productService'),
  B = require('../services/bidService'), O = require('../services/orderService'), D = require('../services/adminService');
module.exports = {
  register: async (q, s) => s.status(201).json(await A.register(q.body)),
  login: async (q, s) => s.json(await A.login(q.body)),
  me: (q, s) => s.json(q.user),
  updateMe: async (q, s) => s.json(await A.update(q.user._id, q.body)),
  createProduct: async (q, s) => s.status(201).json(await P.create(q.user._id, q.body)),
  listProducts: async (q, s) => s.json(await P.list(q.query)),
  myProducts: async (q, s) => s.json(await P.mine(q.user._id)),
  deleteProduct: async (q, s) => { await P.remove(q.params.id, q.user._id); s.json({ ok: true }); },
  acceptBid: async (q, s) => s.json(await P.accept(q.params.id, q.user._id)),
  placeBid: async (q, s) => s.status(201).json(await B.place(q.user._id, q.params.id, q.body.amount)),
  productBids: async (q, s) => s.json(await B.forProduct(q.params.id, q.user._id)),
  myBids: async (q, s) => s.json(await B.mine(q.user._id)),
  orders: async (q, s) => s.json(await O.list(q.user)),
  orderStatus: async (q, s) => s.json(await O.setStatus(q.params.id, q.user._id, q.body.status)),
  adminUsers: async (q, s) => s.json(await D.users()),
  adminToggle: async (q, s) => s.json(await D.toggle(q.params.id)),
  adminStats: async (q, s) => s.json(await D.stats())
};

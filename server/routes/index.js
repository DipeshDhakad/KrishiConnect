const r = require('express').Router(), c = require('../controllers'), { auth } = require('../middleware/auth'), realTime = require('../realTime');
r.post('/auth/register', c.register); r.post('/auth/login', c.login);
r.get('/auth/me', auth(), c.me); r.put('/auth/me', auth(), c.updateMe);
r.get('/products', auth(), c.listProducts); r.post('/products', auth('farmer'), c.createProduct);
r.get('/products/mine', auth('farmer'), c.myProducts); r.delete('/products/:id', auth('farmer'), c.deleteProduct);
r.post('/products/:id/accept', auth('farmer'), c.acceptBid); r.get('/products/:id/bids', auth('farmer'), c.productBids);
r.post('/products/:id/bids', auth('buyer'), c.placeBid); r.get('/bids/mine', auth('buyer'), c.myBids);
r.get('/orders', auth(), c.orders); r.put('/orders/:id', auth('farmer'), c.orderStatus);
r.get('/admin/users', auth('admin'), c.adminUsers); r.put('/admin/users/:id/toggle', auth('admin'), c.adminToggle);
r.get('/admin/stats', auth('admin'), c.adminStats);
r.get('/events', (req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive' });
  realTime.addSseClient(res);
});
module.exports = r;

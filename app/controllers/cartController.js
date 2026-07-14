const Cart = require('../models/Cart');
const Product = require('../models/Product');

exports.index = async (req, res) => {
  const items = await Cart.findByUser(req.user.id);
  res.json(items);
};

exports.add = async (req, res) => {
  const { product_id, quantity } = req.body;

  const product = await Product.findById(product_id);
  if (!product || product.status !== 'active') {
    return res.status(404).json({ message: 'Producto no disponible' });
  }
  if (product.stock < (quantity || 1)) {
    return res.status(400).json({ message: 'Stock insuficiente' });
  }

  await Cart.addItem(req.user.id, product_id, quantity || 1);
  const items = await Cart.findByUser(req.user.id);
  res.json(items);
};

exports.update = async (req, res) => {
  const { quantity } = req.body;
  await Cart.updateQuantity(req.params.id, req.user.id, quantity);
  const items = await Cart.findByUser(req.user.id);
  res.json(items);
};

exports.remove = async (req, res) => {
  await Cart.removeItem(req.params.id, req.user.id);
  const items = await Cart.findByUser(req.user.id);
  res.json(items);
};

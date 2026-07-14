const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Product = require('../models/Product');

exports.checkout = async (req, res) => {
  const cartItems = await Cart.findByUser(req.user.id);
  if (cartItems.length === 0) {
    return res.status(400).json({ message: 'El carrito está vacío' });
  }

  for (const item of cartItems) {
    if (item.stock < item.quantity) {
      return res.status(400).json({
        message: `Stock insuficiente para "${item.name}". Disponible: ${item.stock}`
      });
    }
  }

  const items = cartItems.map(i => ({
    product_id: i.product_id,
    quantity: i.quantity,
    price: i.price
  }));

  const orderId = await Order.create(req.user.id, items);
  await Cart.clear(req.user.id);

  const order = await Order.findById(orderId);
  res.status(201).json(order);
};

exports.myOrders = async (req, res) => {
  const orders = await Order.findByUser(req.user.id);
  res.json(orders);
};

exports.detail = async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) return res.status(404).json({ message: 'Orden no encontrada' });
  if (order.user_id !== req.user.id && req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Acceso denegado' });
  }
  const items = await Order.findItemsByOrder(order.id);
  res.json({ ...order, items });
};

const Order = require('../models/Order');
const Product = require('../models/Product');
const Category = require('../models/Category');
const User = require('../models/User');

exports.dashboard = async (req, res) => {
  const stats = await Order.getDashboardStats();
  const lowStock = await Product.getLowStock();
  const recentOrders = await Order.findAll({ limit: 5 });

  res.json({ stats, lowStock, recentOrders: recentOrders.orders });
};

exports.listProducts = async (req, res) => {
  const { page } = req.query;
  const result = await Product.getAllAdmin({ page });
  res.json(result);
};

exports.createProduct = async (req, res) => {
  const { category_id, name, description, price, stock, image_url, image_type } = req.body;
  const image = req.file ? `/uploads/${req.file.filename}` : image_url || null;
  const imgType = req.file ? 'local' : (image_type || 'url');

  const id = await Product.create({
    category_id, name, description, price, stock,
    image_url: image,
    image_type: imgType
  });
  const product = await Product.findById(id);
  res.status(201).json(product);
};

exports.updateProduct = async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) return res.status(404).json({ message: 'Producto no encontrado' });

  const fields = {};
  const allowed = ['category_id', 'name', 'description', 'price', 'stock', 'status'];
  for (const key of allowed) {
    if (req.body[key] !== undefined) fields[key] = req.body[key];
  }
  if (req.file) {
    fields.image_url = `/uploads/${req.file.filename}`;
    fields.image_type = 'local';
  } else if (req.body.image_url) {
    fields.image_url = req.body.image_url;
    fields.image_type = 'url';
  }

  await Product.update(req.params.id, fields);
  const updated = await Product.findById(req.params.id);
  res.json(updated);
};

exports.deleteProduct = async (req, res) => {
  await Product.delete(req.params.id);
  res.json({ message: 'Producto desactivado' });
};

exports.listOrders = async (req, res) => {
  const { status, page } = req.query;
  const result = await Order.findAll({ status, page });
  res.json(result);
};

exports.updateOrderStatus = async (req, res) => {
  const { status } = req.body;
  const validStatuses = ['pending', 'paid', 'shipped', 'delivered', 'cancelled'];
  if (!validStatuses.includes(status)) {
    return res.status(400).json({ message: 'Estado inválido' });
  }
  await Order.updateStatus(req.params.id, status);
  const order = await Order.findById(req.params.id);
  res.json(order);
};

exports.listUsers = async (req, res) => {
  const users = await User.getAll();
  res.json(users);
};

exports.listCategories = async (req, res) => {
  const categories = await Category.findAll();
  res.json(categories);
};

exports.createCategory = async (req, res) => {
  const { name, description, image_url } = req.body;
  const id = await Category.create({ name, description, image_url });
  const category = await Category.findById(id);
  res.status(201).json(category);
};

exports.updateCategory = async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) return res.status(404).json({ message: 'Categoría no encontrada' });

  const fields = {};
  const allowed = ['name', 'description', 'image_url', 'status'];
  for (const key of allowed) {
    if (req.body[key] !== undefined) fields[key] = req.body[key];
  }
  await Category.update(req.params.id, fields);
  const updated = await Category.findById(req.params.id);
  res.json(updated);
};

exports.deleteCategory = async (req, res) => {
  await Category.delete(req.params.id);
  res.json({ message: 'Categoría desactivada' });
};

exports.uploadImage = async (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'No se subió ningún archivo' });
  res.json({ url: `/uploads/${req.file.filename}` });
};

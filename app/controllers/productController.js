const Product = require('../models/Product');
const Category = require('../models/Category');

exports.list = async (req, res) => {
  const { category, search, page, limit } = req.query;
  const result = await Product.findAll({ category, search, page, limit });
  res.json(result);
};

exports.detail = async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) return res.status(404).json({ message: 'Producto no encontrado' });
  res.json(product);
};

exports.categories = async (req, res) => {
  const categories = await Category.findAll(true);
  res.json(categories);
};

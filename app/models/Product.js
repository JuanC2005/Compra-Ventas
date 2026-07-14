const pool = require('../config/database');

const Product = {
  async create({ category_id, name, description, price, stock, image_url, image_type }) {
    const [result] = await pool.query(
      `INSERT INTO products (category_id, name, description, price, stock, image_url, image_type)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [category_id, name, description, price, stock, image_url, image_type || 'url']
    );
    return result.insertId;
  },

  async findAll({ category, search, page = 1, limit = 12 } = {}) {
    let sql = 'SELECT p.*, c.name AS category_name FROM products p JOIN categories c ON p.category_id = c.id WHERE p.status = ?';
    const params = ['active'];

    if (category) {
      sql += ' AND p.category_id = ?';
      params.push(category);
    }
    if (search) {
      sql += ' AND (p.name LIKE ? OR p.description LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }

    sql += ' ORDER BY p.created_at DESC';

    const offset = (page - 1) * limit;
    sql += ' LIMIT ? OFFSET ?';
    params.push(Number(limit), Number(offset));

    const [rows] = await pool.query(sql, params);

    const [countResult] = await pool.query(
      'SELECT COUNT(*) AS total FROM products WHERE status = ?', ['active']
    );

    return { products: rows, total: countResult[0].total };
  },

  async findById(id) {
    const [rows] = await pool.query(
      'SELECT p.*, c.name AS category_name FROM products p JOIN categories c ON p.category_id = c.id WHERE p.id = ?',
      [id]
    );
    return rows[0] || null;
  },

  async update(id, fields) {
    const keys = Object.keys(fields);
    if (keys.length === 0) return;
    const sets = keys.map(k => `${k} = ?`).join(', ');
    const values = keys.map(k => fields[k]);
    await pool.query(`UPDATE products SET ${sets} WHERE id = ?`, [...values, id]);
  },

  async delete(id) {
    await pool.query('UPDATE products SET status = ? WHERE id = ?', ['inactive', id]);
  },

  async getAllAdmin({ page = 1, limit = 20 } = {}) {
    const offset = (page - 1) * limit;
    const [rows] = await pool.query(
      'SELECT p.*, c.name AS category_name FROM products p JOIN categories c ON p.category_id = c.id ORDER BY p.created_at DESC LIMIT ? OFFSET ?',
      [Number(limit), Number(offset)]
    );
    const [countResult] = await pool.query('SELECT COUNT(*) AS total FROM products');
    return { products: rows, total: countResult[0].total };
  },

  async getLowStock() {
    const [rows] = await pool.query(
      'SELECT p.*, c.name AS category_name FROM products p JOIN categories c ON p.category_id = c.id WHERE p.stock < 10 AND p.status = ? ORDER BY p.stock ASC',
      ['active']
    );
    return rows;
  }
};

module.exports = Product;

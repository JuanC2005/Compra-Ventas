const pool = require('../config/database');

const Category = {
  async create({ name, description, image_url }) {
    const [result] = await pool.query(
      'INSERT INTO categories (name, description, image_url) VALUES (?, ?, ?)',
      [name, description, image_url || null]
    );
    return result.insertId;
  },

  async findAll(onlyActive = false) {
    let sql = 'SELECT * FROM categories';
    const params = [];
    if (onlyActive) {
      sql += ' WHERE status = ?';
      params.push('active');
    }
    sql += ' ORDER BY name ASC';
    const [rows] = await pool.query(sql, params);
    return rows;
  },

  async findById(id) {
    const [rows] = await pool.query('SELECT * FROM categories WHERE id = ?', [id]);
    return rows[0] || null;
  },

  async update(id, fields) {
    const keys = Object.keys(fields);
    if (keys.length === 0) return;
    const sets = keys.map(k => `${k} = ?`).join(', ');
    const values = keys.map(k => fields[k]);
    await pool.query(`UPDATE categories SET ${sets} WHERE id = ?`, [...values, id]);
  },

  async delete(id) {
    await pool.query('UPDATE categories SET status = ? WHERE id = ?', ['inactive', id]);
  }
};

module.exports = Category;

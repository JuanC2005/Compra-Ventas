const pool = require('../config/database');
const bcrypt = require('bcryptjs');

const User = {
  async create({ name, email, password, role = 'client' }) {
    const hash = await bcrypt.hash(password, 10);
    const [result] = await pool.query(
      'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
      [name, email, hash, role]
    );
    return result.insertId;
  },

  async findByEmail(email) {
    const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
    return rows[0] || null;
  },

  async findById(id) {
    const [rows] = await pool.query(
      'SELECT id, name, email, role, avatar, created_at FROM users WHERE id = ?', [id]
    );
    return rows[0] || null;
  },

  async comparePassword(password, hash) {
    return bcrypt.compare(password, hash);
  },

  async getAll() {
    const [rows] = await pool.query(
      'SELECT id, name, email, role, created_at FROM users ORDER BY created_at DESC'
    );
    return rows;
  }
};

module.exports = User;

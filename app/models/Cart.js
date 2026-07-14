const pool = require('../config/database');

const Cart = {
  async findByUser(userId) {
    const [rows] = await pool.query(
      `SELECT c.id, c.quantity, p.id AS product_id, p.name, p.price, p.image_url, p.stock
       FROM carts c
       JOIN products p ON c.product_id = p.id
       WHERE c.user_id = ? AND p.status = ?`,
      [userId, 'active']
    );
    return rows;
  },

  async addItem(userId, productId, quantity = 1) {
    const [existing] = await pool.query(
      'SELECT * FROM carts WHERE user_id = ? AND product_id = ?',
      [userId, productId]
    );
    if (existing.length > 0) {
      const newQty = existing[0].quantity + quantity;
      await pool.query('UPDATE carts SET quantity = ? WHERE id = ?', [newQty, existing[0].id]);
      return existing[0].id;
    }
    const [result] = await pool.query(
      'INSERT INTO carts (user_id, product_id, quantity) VALUES (?, ?, ?)',
      [userId, productId, quantity]
    );
    return result.insertId;
  },

  async updateQuantity(id, userId, quantity) {
    await pool.query('UPDATE carts SET quantity = ? WHERE id = ? AND user_id = ?', [quantity, id, userId]);
  },

  async removeItem(id, userId) {
    await pool.query('DELETE FROM carts WHERE id = ? AND user_id = ?', [id, userId]);
  },

  async clear(userId) {
    await pool.query('DELETE FROM carts WHERE user_id = ?', [userId]);
  }
};

module.exports = Cart;

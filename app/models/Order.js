const pool = require('../config/database');

const Order = {
  async create(userId, items) {
    const total = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const [orderResult] = await pool.query(
      'INSERT INTO orders (user_id, total) VALUES (?, ?)',
      [userId, total]
    );
    const orderId = orderResult.insertId;

    for (const item of items) {
      await pool.query(
        'INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (?, ?, ?, ?)',
        [orderId, item.product_id, item.quantity, item.price]
      );
      await pool.query('UPDATE products SET stock = stock - ? WHERE id = ?', [item.quantity, item.product_id]);
    }

    return orderId;
  },

  async findByUser(userId) {
    const [rows] = await pool.query(
      'SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC',
      [userId]
    );
    return rows;
  },

  async findById(id) {
    const [rows] = await pool.query('SELECT * FROM orders WHERE id = ?', [id]);
    return rows[0] || null;
  },

  async findItemsByOrder(orderId) {
    const [rows] = await pool.query(
      `SELECT oi.*, p.name, p.image_url
       FROM order_items oi
       JOIN products p ON oi.product_id = p.id
       WHERE oi.order_id = ?`,
      [orderId]
    );
    return rows;
  },

  async findAll({ status, page = 1, limit = 20 } = {}) {
    let sql = 'SELECT o.*, u.name AS user_name, u.email FROM orders o JOIN users u ON o.user_id = u.id';
    const params = [];

    if (status) {
      sql += ' WHERE o.status = ?';
      params.push(status);
    }

    sql += ' ORDER BY o.created_at DESC';

    const offset = (page - 1) * limit;
    sql += ' LIMIT ? OFFSET ?';
    params.push(Number(limit), Number(offset));

    const [rows] = await pool.query(sql, params);

    const [countResult] = await pool.query('SELECT COUNT(*) AS total FROM orders');
    return { orders: rows, total: countResult[0].total };
  },

  async updateStatus(id, status) {
    await pool.query('UPDATE orders SET status = ? WHERE id = ?', [status, id]);
  },

  async getDashboardStats() {
    const [todaySales] = await pool.query(
      'SELECT COALESCE(SUM(total),0) AS total FROM orders WHERE DATE(created_at) = CURDATE() AND status != ?',
      ['cancelled']
    );
    const [monthSales] = await pool.query(
      'SELECT COALESCE(SUM(total),0) AS total FROM orders WHERE MONTH(created_at) = MONTH(CURDATE()) AND YEAR(created_at) = YEAR(CURDATE()) AND status != ?',
      ['cancelled']
    );
    const [totalOrders] = await pool.query('SELECT COUNT(*) AS total FROM orders');
    const [totalUsers] = await pool.query('SELECT COUNT(*) AS total FROM users WHERE role = ?', ['client']);
    const [totalProducts] = await pool.query('SELECT COUNT(*) AS total FROM products WHERE status = ?', ['active']);

    return {
      todaySales: todaySales[0].total,
      monthSales: monthSales[0].total,
      totalOrders: totalOrders[0].total,
      totalUsers: totalUsers[0].total,
      totalProducts: totalProducts[0].total
    };
  }
};

module.exports = Order;

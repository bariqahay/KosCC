const { pool } = require('../config/db');

class Payment {
  static async create(paymentData) {
    const { tenant_id, amount, due_date, status, proof_image_url } = paymentData;
    const query = 'INSERT INTO payments (tenant_id, amount, due_date, status, proof_image_url, created_at) VALUES (?, ?, ?, ?, ?, NOW())';
    
    try {
      const [result] = await pool.execute(query, [tenant_id, amount, due_date, status, proof_image_url || null]);
      return result;
    } catch (error) {
      throw error;
    }
  }

  static async findById(id) {
    const query = `
      SELECT p.*, t.user_id, u.name as tenant_name, r.room_number
      FROM payments p
      JOIN tenants t ON p.tenant_id = t.id
      JOIN users u ON t.user_id = u.id
      JOIN rooms r ON t.room_id = r.id
      WHERE p.id = ?
    `;
    const [rows] = await pool.execute(query, [id]);
    return rows[0];
  }

  static async findByTenant(tenant_id) {
    const query = `
      SELECT p.*, t.user_id, u.name as tenant_name, r.room_number
      FROM payments p
      JOIN tenants t ON p.tenant_id = t.id
      JOIN users u ON t.user_id = u.id
      JOIN rooms r ON t.room_id = r.id
      WHERE p.tenant_id = ?
      ORDER BY p.created_at DESC
    `;
    const [rows] = await pool.execute(query, [tenant_id]);
    return rows;
  }

  static async findAll() {
    const query = `
      SELECT p.*, t.user_id, u.name as tenant_name, r.room_number
      FROM payments p
      JOIN tenants t ON p.tenant_id = t.id
      JOIN users u ON t.user_id = u.id
      JOIN rooms r ON t.room_id = r.id
      ORDER BY p.created_at DESC
    `;
    const [rows] = await pool.execute(query);
    return rows;
  }

  static async findByStatus(status) {
    const query = `
      SELECT p.*, t.user_id, u.name as tenant_name, r.room_number
      FROM payments p
      JOIN tenants t ON p.tenant_id = t.id
      JOIN users u ON t.user_id = u.id
      JOIN rooms r ON t.room_id = r.id
      WHERE p.status = ?
      ORDER BY p.created_at DESC
    `;
    const [rows] = await pool.execute(query, [status]);
    return rows;
  }

  static async update(id, paymentData) {
    const { status, proof_image_url, payment_date } = paymentData;
    const query = 'UPDATE payments SET status = ?, proof_image_url = ?, payment_date = ? WHERE id = ?';
    
    try {
      const [result] = await pool.execute(query, [status, proof_image_url || null, payment_date || null, id]);
      return result;
    } catch (error) {
      throw error;
    }
  }

  static async getTotalRevenue() {
    const query = `
      SELECT SUM(amount) as total_revenue
      FROM payments
      WHERE status = 'paid' AND MONTH(payment_date) = MONTH(NOW()) AND YEAR(payment_date) = YEAR(NOW())
    `;
    const [rows] = await pool.execute(query);
    return rows[0]?.total_revenue || 0;
  }

  static async getPendingPaymentsCount() {
    const query = 'SELECT COUNT(*) as count FROM payments WHERE status = "pending" OR status = "overdue"';
    const [rows] = await pool.execute(query);
    return rows[0]?.count || 0;
  }
}

module.exports = Payment;

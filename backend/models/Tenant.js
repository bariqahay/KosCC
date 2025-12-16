const { pool } = require('../config/db');

class Tenant {
  static async create(tenantData) {
    const { user_id, room_id, check_in_date, status } = tenantData;
    const query = 'INSERT INTO tenants (user_id, room_id, check_in_date, status, created_at) VALUES (?, ?, ?, ?, NOW())';
    
    try {
      const [result] = await pool.execute(query, [user_id, room_id, check_in_date, status]);
      return result;
    } catch (error) {
      throw error;
    }
  }

  static async findById(id) {
    const query = `
      SELECT t.*, u.name, u.email, u.phone, r.room_number, r.price, r.type
      FROM tenants t
      JOIN users u ON t.user_id = u.id
      JOIN rooms r ON t.room_id = r.id
      WHERE t.id = ?
    `;
    const [rows] = await pool.execute(query, [id]);
    return rows[0];
  }

  static async findByUserId(user_id) {
    const query = `
      SELECT t.*, u.name, u.email, u.phone, r.room_number, r.price, r.type
      FROM tenants t
      JOIN users u ON t.user_id = u.id
      JOIN rooms r ON t.room_id = r.id
      WHERE t.user_id = ?
    `;
    const [rows] = await pool.execute(query, [user_id]);
    return rows[0];
  }

  static async findAll() {
    const query = `
      SELECT t.*, u.name, u.email, u.phone, r.room_number, r.price, r.type
      FROM tenants t
      JOIN users u ON t.user_id = u.id
      JOIN rooms r ON t.room_id = r.id
      ORDER BY t.created_at DESC
    `;
    const [rows] = await pool.execute(query);
    return rows;
  }

  static async findActive() {
    const query = `
      SELECT t.*, u.name, u.email, u.phone, r.room_number, r.price, r.type
      FROM tenants t
      JOIN users u ON t.user_id = u.id
      JOIN rooms r ON t.room_id = r.id
      WHERE t.status = 'active'
      ORDER BY t.created_at DESC
    `;
    const [rows] = await pool.execute(query);
    return rows;
  }

  static async update(id, tenantData) {
    const { status } = tenantData;
    const query = 'UPDATE tenants SET status = ? WHERE id = ?';
    
    try {
      const [result] = await pool.execute(query, [status, id]);
      return result;
    } catch (error) {
      throw error;
    }
  }

  static async delete(id) {
    const query = 'DELETE FROM tenants WHERE id = ?';
    
    try {
      const [result] = await pool.execute(query, [id]);
      return result;
    } catch (error) {
      throw error;
    }
  }
}

module.exports = Tenant;

const { pool } = require('../config/db');

class User {
  static async create(userData) {
    const { name, email, password, role, phone } = userData;
    const query = 'INSERT INTO users (name, email, password, role, phone, created_at) VALUES (?, ?, ?, ?, ?, NOW())';
    
    try {
      const [result] = await pool.execute(query, [name, email, password, role, phone]);
      return result;
    } catch (error) {
      throw error;
    }
  }

  static async findByEmail(email) {
    const query = 'SELECT * FROM users WHERE email = ?';
    const [rows] = await pool.execute(query, [email]);
    return rows[0];
  }

  static async findById(id) {
    const query = 'SELECT id, name, email, role, phone, created_at FROM users WHERE id = ?';
    const [rows] = await pool.execute(query, [id]);
    return rows[0];
  }

  static async findAll() {
    const query = 'SELECT id, name, email, role, phone, created_at FROM users';
    const [rows] = await pool.execute(query);
    return rows;
  }

  static async update(id, userData) {
    const { name, email, phone, role } = userData;
    const query = 'UPDATE users SET name = ?, email = ?, phone = ?, role = ? WHERE id = ?';
    
    try {
      const [result] = await pool.execute(query, [name, email, phone, role, id]);
      return result;
    } catch (error) {
      throw error;
    }
  }
}

module.exports = User;

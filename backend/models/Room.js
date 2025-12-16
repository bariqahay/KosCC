const { pool } = require('../config/db');

class Room {
  static async create(roomData) {
    const { room_number, type, price, facilities, status, image_url } = roomData;
    const query = 'INSERT INTO rooms (room_number, type, price, facilities, status, image_url, created_at) VALUES (?, ?, ?, ?, ?, ?, NOW())';
    
    try {
      const [result] = await pool.execute(query, [room_number, type, price, facilities, status, image_url]);
      return result;
    } catch (error) {
      throw error;
    }
  }

  static async findById(id) {
    const query = 'SELECT * FROM rooms WHERE id = ?';
    const [rows] = await pool.execute(query, [id]);
    return rows[0];
  }

  static async findAll() {
    const query = 'SELECT * FROM rooms ORDER BY room_number ASC';
    const [rows] = await pool.execute(query);
    return rows;
  }

  static async findByStatus(status) {
    const query = 'SELECT * FROM rooms WHERE status = ? ORDER BY room_number ASC';
    const [rows] = await pool.execute(query, [status]);
    return rows;
  }

  static async update(id, roomData) {
    const { room_number, type, price, facilities, status, image_url } = roomData;
    const query = 'UPDATE rooms SET room_number = ?, type = ?, price = ?, facilities = ?, status = ?, image_url = ? WHERE id = ?';
    
    try {
      const [result] = await pool.execute(query, [room_number, type, price, facilities, status, image_url, id]);
      return result;
    } catch (error) {
      throw error;
    }
  }

  static async delete(id) {
    const query = 'DELETE FROM rooms WHERE id = ?';
    
    try {
      const [result] = await pool.execute(query, [id]);
      return result;
    } catch (error) {
      throw error;
    }
  }

  static async countByStatus() {
    const query = 'SELECT status, COUNT(*) as count FROM rooms GROUP BY status';
    const [rows] = await pool.execute(query);
    return rows;
  }
}

module.exports = Room;

const mysql = require('mysql2/promise');
require('dotenv').config();

const initializeDatabase = async () => {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD
  });

  try {
    // Create database
    await connection.execute(
      `CREATE DATABASE IF NOT EXISTS ${process.env.DB_NAME}`
    );

    // Select database
    await connection.changeUser({ database: process.env.DB_NAME });

    // Create users table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(100) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        role ENUM('admin', 'tenant') NOT NULL,
        phone VARCHAR(20),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create rooms table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS rooms (
        id INT AUTO_INCREMENT PRIMARY KEY,
        room_number VARCHAR(20) UNIQUE NOT NULL,
        type ENUM('single', 'double') NOT NULL,
        price INT NOT NULL,
        facilities TEXT,
        status ENUM('available', 'occupied') DEFAULT 'available',
        image_url VARCHAR(255),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create tenants table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS tenants (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        room_id INT NOT NULL,
        check_in_date DATE NOT NULL,
        status ENUM('active', 'inactive') DEFAULT 'active',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id),
        FOREIGN KEY (room_id) REFERENCES rooms(id)
      )
    `);

    // Create payments table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS payments (
        id INT AUTO_INCREMENT PRIMARY KEY,
        tenant_id INT NOT NULL,
        amount INT NOT NULL,
        due_date DATE NOT NULL,
        payment_date DATE,
        status ENUM('pending', 'paid', 'overdue') DEFAULT 'pending',
        proof_image_url VARCHAR(255),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (tenant_id) REFERENCES tenants(id)
      )
    `);

    console.log('✓ MySQL database initialized successfully');

    // Insert demo data
    const adminExists = await connection.execute(
      "SELECT * FROM users WHERE email = 'admin@kos.com'"
    );

    if (adminExists[0].length === 0) {
      const bcrypt = require('bcryptjs');
      const hashedPassword = await bcrypt.hash('admin123', 10);

      // Insert admin account
      await connection.execute(
        "INSERT INTO users (name, email, password, role, phone) VALUES (?, ?, ?, ?, ?)",
        ['Admin Kos', 'admin@kos.com', hashedPassword, 'admin', '081234567890']
      );

      // Insert tenant accounts
      const tenantPassword = await bcrypt.hash('tenant123', 10);
      const tenantUsers = [
        ['Budi Santoso', 'budi@tenant.com', tenantPassword, 'tenant', '081234567891'],
        ['Siti Nurhaliza', 'siti@tenant.com', tenantPassword, 'tenant', '081234567892'],
        ['Ari Wijaya', 'ari@tenant.com', tenantPassword, 'tenant', '081234567893'],
        ['Dina Kusuma', 'dina@tenant.com', tenantPassword, 'tenant', '081234567894'],
        ['Eko Supratman', 'eko@tenant.com', tenantPassword, 'tenant', '081234567895']
      ];

      for (const user of tenantUsers) {
        await connection.execute(
          "INSERT INTO users (name, email, password, role, phone) VALUES (?, ?, ?, ?, ?)",
          user
        );
      }

      console.log('✓ Demo accounts created');
      console.log('  Admin - Email: admin@kos.com | Password: admin123');
      console.log('  Tenants - Email: budi@tenant.com, siti@tenant.com, etc | Password: tenant123');

      // Insert rooms
      const rooms = [
        ['101', 'single', 1500000, 'Kasur, AC, Kamar mandi pribadi', 'occupied', 'https://via.placeholder.com/300x200?text=Room+101'],
        ['102', 'double', 2000000, 'Kasur double, AC, Kamar mandi pribadi, WiFi', 'occupied', 'https://via.placeholder.com/300x200?text=Room+102'],
        ['103', 'single', 1500000, 'Kasur, AC, Kamar mandi pribadi', 'available', 'https://via.placeholder.com/300x200?text=Room+103'],
        ['104', 'double', 2000000, 'Kasur double, AC, Kamar mandi pribadi, WiFi', 'available', 'https://via.placeholder.com/300x200?text=Room+104'],
        ['201', 'single', 1500000, 'Kasur, AC, Kamar mandi shared', 'occupied', 'https://via.placeholder.com/300x200?text=Room+201'],
        ['202', 'double', 2000000, 'Kasur double, AC, Kamar mandi pribadi', 'available', 'https://via.placeholder.com/300x200?text=Room+202'],
        ['203', 'single', 1500000, 'Kasur, AC, Kamar mandi shared', 'occupied', 'https://via.placeholder.com/300x200?text=Room+203'],
        ['204', 'double', 2000000, 'Kasur double, AC, Kamar mandi pribadi, WiFi', 'occupied', 'https://via.placeholder.com/300x200?text=Room+204']
      ];

      for (const room of rooms) {
        await connection.execute(
          "INSERT INTO rooms (room_number, type, price, facilities, status, image_url) VALUES (?, ?, ?, ?, ?, ?)",
          room
        );
      }

      console.log('✓ Demo rooms created (8 rooms)');

      // Insert tenants (link user to room)
      const tenants = [
        [2, 1, '2024-01-15', 'active'],  // Budi -> Room 101
        [3, 2, '2024-02-20', 'active'],  // Siti -> Room 102
        [4, 5, '2024-03-10', 'active'],  // Ari -> Room 201
        [5, 7, '2024-04-05', 'active'],  // Dina -> Room 203
        [6, 8, '2024-05-12', 'active']   // Eko -> Room 204
      ];

      for (const tenant of tenants) {
        await connection.execute(
          "INSERT INTO tenants (user_id, room_id, check_in_date, status) VALUES (?, ?, ?, ?)",
          tenant
        );
      }

      console.log('✓ Demo tenants created (5 tenants)');

      // Insert payments
      const payments = [
        [1, 1500000, '2025-01-15', '2024-12-20', 'paid', null],
        [1, 1500000, '2025-02-15', null, 'pending', null],
        [2, 2000000, '2025-01-20', '2025-01-18', 'paid', null],
        [2, 2000000, '2025-02-20', null, 'pending', null],
        [3, 1500000, '2025-01-10', '2024-12-28', 'paid', null],
        [3, 1500000, '2025-02-10', null, 'pending', null],
        [4, 1500000, '2025-01-05', null, 'overdue', null],
        [4, 1500000, '2025-02-05', null, 'pending', null],
        [5, 2000000, '2025-01-12', '2025-01-10', 'paid', null],
        [5, 2000000, '2025-02-12', null, 'pending', null]
      ];

      for (const payment of payments) {
        await connection.execute(
          "INSERT INTO payments (tenant_id, amount, due_date, payment_date, status, proof_image_url) VALUES (?, ?, ?, ?, ?, ?)",
          payment
        );
      }

      console.log('✓ Demo payments created (10 payments)');
    }

    await connection.end();
  } catch (error) {
    console.error('Error initializing database:', error);
    process.exit(1);
  }
};

initializeDatabase();

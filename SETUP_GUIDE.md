# Petunjuk Instalasi dan Menjalankan Sistem KosCC

## 🎯 Persiapan Awal

Pastikan sudah install:
1. **Node.js v18+** - Download dari [nodejs.org](https://nodejs.org)
2. **MySQL Server** - Gunakan XAMPP atau download standalone
3. **MongoDB** - Gunakan MongoDB Atlas (free tier) atau install local

---

## 📝 STEP 1: Konfigurasi Backend

### 1.1 Buka Terminal / Command Prompt

```bash
# Windows: Tekan Win + R, ketik cmd
# Mac: Buka Terminal
# Linux: Buka Terminal
```

### 1.2 Navigate ke folder backend

```bash
cd d:\KosCC\boarding-house-app\backend
```

### 1.3 Install dependencies

```bash
npm install
```

Tunggu proses instalasi selesai (bisa 2-5 menit)

### 1.4 Konfigurasi .env file

Buka file `d:\KosCC\boarding-house-app\backend\.env` dan sesuaikan:

```env
PORT=5000
JWT_SECRET=your_secret_key_here_change_in_production

# MySQL Configuration
DB_HOST=localhost
DB_USER=root          # Sesuaikan dengan user MySQL Anda
DB_PASSWORD=          # Password MySQL (kosong jika tidak ada)
DB_NAME=boarding_house_db

# MongoDB Configuration
MONGODB_URI=mongodb://localhost:27017/boarding_house_logs
# ATAU jika menggunakan MongoDB Atlas:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/boarding_house_logs

JWT_EXPIRES_IN=7d
MAX_FILE_SIZE=5000000
```

### 1.5 Pastikan MySQL Running

- Jika menggunakan XAMPP: Buka XAMPP Control Panel → Klik "Start" pada MySQL
- Jika standalone MySQL: Pastikan service MySQL sudah berjalan

### 1.6 Initialize Database

```bash
npm run init-db
```

Ini akan membuat tabel di MySQL dan insert demo admin account.

✓ **Sukses!** Jika tidak ada error

---

## 🎯 STEP 2: Jalankan Backend Server

```bash
npm run dev
```

Output yang sukses terlihat seperti ini:
```
✓ MySQL Database connected successfully
✓ MongoDB connected successfully
✓ Server is running on http://localhost:5000
✓ API endpoints: http://localhost:5000/api
```

**JANGAN TUTUP TERMINAL INI** - Backend tetap harus berjalan!

---

## 📝 STEP 3: Konfigurasi Frontend

Buka **Terminal/Command Prompt BARU** (jangan gunakan yang sudah ada)

### 3.1 Navigate ke folder frontend

```bash
cd d:\KosCC\boarding-house-app\frontend
```

### 3.2 Install dependencies

```bash
npm install
```

Tunggu proses selesai (2-5 menit)

### 3.3 Pastikan .env sudah benar

File `d:\KosCC\boarding-house-app\frontend\.env` sudah dikonfigurasi:

```env
VITE_API_URL=http://localhost:5000/api
```

---

## 🚀 STEP 4: Jalankan Frontend

```bash
npm run dev
```

Output yang sukses terlihat seperti ini:
```
  VITE v5.0.0  ready in 500 ms

  ➜  Local:   http://localhost:3000/
  ➜  press h to show help
```

Browser akan otomatis terbuka di `http://localhost:3000`

---

## ✅ Testing Login

### Akun Admin Default
- **Email**: `admin@kos.com`
- **Password**: `admin123`

1. Buka browser ke `http://localhost:3000`
2. Masukkan email dan password
3. Klik "Login"
4. Jika berhasil, Anda akan masuk ke Admin Dashboard

---

## 📊 Struktur Keseluruhan

```
Terminal 1 (Backend):
  cd backend → npm run dev → Port 5000 (API)

Terminal 2 (Frontend):
  cd frontend → npm run dev → Port 3000 (Web App)

Browser:
  http://localhost:3000 (Akses aplikasi)
```

---

## 🔧 MySQL Command (Jika Perlu Manual)

Jika initialization gagal, buat manual di MySQL:

```sql
-- Login ke MySQL
mysql -u root -p

-- Buat database
CREATE DATABASE boarding_house_db;
USE boarding_house_db;

-- Buat tables
CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role ENUM('admin', 'tenant') NOT NULL,
  phone VARCHAR(20),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE rooms (
  id INT AUTO_INCREMENT PRIMARY KEY,
  room_number VARCHAR(20) UNIQUE NOT NULL,
  type ENUM('single', 'double') NOT NULL,
  price INT NOT NULL,
  facilities TEXT,
  status ENUM('available', 'occupied') DEFAULT 'available',
  image_url VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE tenants (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  room_id INT NOT NULL,
  check_in_date DATE NOT NULL,
  status ENUM('active', 'inactive') DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (room_id) REFERENCES rooms(id)
);

CREATE TABLE payments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  tenant_id INT NOT NULL,
  amount INT NOT NULL,
  due_date DATE NOT NULL,
  payment_date DATE,
  status ENUM('pending', 'paid', 'overdue') DEFAULT 'pending',
  proof_image_url VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (tenant_id) REFERENCES tenants(id)
);
```

---

## 🎓 MongoDB Atlas Setup (Opsional)

Jika ingin menggunakan MongoDB Atlas (cloud):

1. Buka [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Sign up / Login
3. Buat cluster free tier
4. Dapatkan connection string
5. Update `.env` di backend:
```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/boarding_house_logs
```

---

## ❌ Troubleshooting

### Error: Port 5000 Already in Use
```bash
# Kill process yang pakai port 5000
# Windows:
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Mac/Linux:
lsof -i :5000
kill -9 <PID>
```

### Error: Cannot Find Module
```bash
# Di folder yang bermasalah:
npm install
```

### MySQL Connection Refused
1. Pastikan MySQL service running
2. Verifikasi `DB_HOST`, `DB_USER`, `DB_PASSWORD` di `.env`
3. Cek MySQL listen di port 3306

### MongoDB Connection Error
1. Untuk local MongoDB: Pastikan service MongoDB running
2. Untuk Atlas: Check connection string dan whitelist IP

---

## 📱 Fitur yang Sudah Siap

### Admin
✅ Dashboard dengan statistik  
✅ Manage kamar (CRUD)  
✅ Manage tenant (CRUD)  
✅ Manage pembayaran  
✅ Track komplain  

### Tenant
✅ Dashboard  
✅ Lihat info kamar  
✅ Upload bukti pembayaran  
✅ Ajukan komplain  
✅ Track status komplain  

### Security
✅ JWT Authentication  
✅ Password Hashing  
✅ Role-based Access Control  
✅ Protected API Endpoints  

---

## 🎯 Next Steps

Setelah berhasil login sebagai admin:

1. **Add Kamar**
   - Klik "Tambah Kamar"
   - Isi nomor kamar, tipe, harga, fasilitas
   - Save

2. **Add Tenant**
   - Klik "Tambah Penghuni"
   - Pilih user_id (buat user baru dulu via register)
   - Pilih kamar yang tersedia
   - Set check-in date
   - Save

3. **Create Payment**
   - Klik "Buat Pembayaran"
   - Pilih tenant
   - Input jumlah dan due date
   - Save

4. **Manage Complaints**
   - Lihat komplain dari tenant
   - Update status dan berikan respons

---

## 📞 Support

Jika ada masalah:
1. Cek error message di terminal
2. Verifikasi konfigurasi `.env`
3. Pastikan semua service running (MySQL, MongoDB)
4. Clear browser cache dan restart server

---

**Happy Coding! 🚀**

# 🏠 KosCC - Boarding House Management System

Sistem management kos-kosan dengan 2 role: **Admin (Pemilik Kos)** dan **Tenant (Penghuni)**. Admin bisa manage kamar, tenant, pembayaran. Tenant bisa lihat kamar, bayar, komplain.

## 📋 Daftar Isi

- [Fitur Utama](#fitur-utama)
- [Arsitektur Sistem](#arsitektur-sistem)
- [Instalasi](#instalasi)
- [Penggunaan](#penggunaan)
- [API Documentation](#api-documentation)

---

## 🎯 Fitur Utama

### Admin Features
- **Dashboard**: Total kamar, revenue, pending payments, recent activities
- **Room Management**: Add/Edit/Delete kamar dengan foto dan fasilitas
- **Tenant Management**: List penghuni aktif dan management
- **Payment Management**: Verifikasi pembayaran, history pembayaran
- **Complaint Management**: Track komplain dari tenant dengan status updates

### Tenant Features
- **Dashboard**: Info kamar, status pembayaran, list komplain
- **Payment**: Lihat tagihan, upload bukti transfer, history pembayaran
- **Complaint**: Submit komplain, track status, lihat tanggapan admin

---

## 🏗️ Arsitektur Sistem

### Tech Stack

**Frontend (Port 3000)**
- React v18.2.0 dengan Vite v5.0.0
- Tailwind CSS v3.3.0 untuk styling
- React Router DOM v6.15.0 untuk navigation
- Axios v1.5.0 untuk API calls
- PostCSS v8.4.31 + Autoprefixer v10.4.16

**Backend (Port 5000)**
- Node.js v18 LTS
- Express.js v4.18.2
- MySQL v8.0 untuk data transaksional
- MongoDB v4.0 untuk logs dan flexible data
- jsonwebtoken v9.0.2 untuk JWT authentication
- bcryptjs v2.4.3 untuk password hashing
- dotenv v16.3.1 untuk environment variables
- multer v1.4.5 untuk file uploads
- cors v2.8.5 untuk cross-origin requests
- express-validator v7.0.0 untuk validation

**Database**
- **MySQL 8.0**: Users, Rooms, Tenants, Payments tables
- **MongoDB 4.0**: Complaints, Activity Logs collections

**Development Tools**
- Docker v20.10+ & Docker Compose v2.0+
- Nodemon v3.0.1 (backend development)
- npm v10.x

### Folder Structure

```
boarding-house-app/
├── backend/
│   ├── config/          # Database connections
│   ├── controllers/      # Business logic
│   ├── middleware/       # Auth & validation
│   ├── models/          # Database models
│   ├── routes/          # API endpoints
│   ├── server.js        # Main server file
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── components/   # Reusable UI components
    │   ├── pages/        # Page components
    │   ├── services/     # API client
    │   ├── utils/        # Utility functions
    │   ├── App.jsx       # Main app component
    │   └── main.jsx      # Entry point
    └── package.json
```

---

## 📦 Instalasi

### System Requirements
- **Operating System**: Windows 10+, macOS 10.15+, atau Linux
- **Node.js**: v18.0.0 atau lebih baru
- **Docker**: v20.10+ (untuk Docker setup)
- **Docker Compose**: v2.0+ (untuk Docker setup)
- **RAM**: Minimal 2GB (untuk development), 4GB+ recommended
- **Disk Space**: Minimal 5GB untuk node_modules + Docker images

### Prerequisites (Non-Docker Installation)
- Node.js v18+
- MySQL Server v8.0+ (XAMPP, MariaDB, atau standalone)
- MongoDB v5.0+ (Atlas free tier atau local installation)

### Backend Setup

1. **Navigate to backend directory**
   ```bash
   cd backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   - Edit `.env` file dengan konfigurasi database Anda:
   ```env
   PORT=5000
   JWT_SECRET=your_secret_key_change_this
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=
   DB_NAME=boarding_house_db
   MONGODB_URI=mongodb://localhost:27017/boarding_house_logs
   ```

4. **Initialize database**
   ```bash
   npm run init-db
   ```
   Atau jalankan script manual di MySQL:
   ```sql
   -- Buka file init-db.js untuk SQL script yang dibutuhkan
   ```

5. **Start backend server**
   ```bash
   npm run dev
   ```
   Server akan berjalan di `http://localhost:5000`

### Frontend Setup

1. **Navigate to frontend directory**
   ```bash
   cd frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure API endpoint**
   - File `.env` sudah dikonfigurasi dengan `VITE_API_URL=http://localhost:5000/api`

4. **Start frontend development server**
   ```bash
   npm run dev
   ```
   Aplikasi akan terbuka di `http://localhost:3000`

---

## 🚀 Penggunaan

### Login Default

**Admin Account:**
- Email: `admin@kos.com`
- Password: `admin123`

### Admin Dashboard

1. **Kamar Management**
   - Tambah kamar baru dengan nomor, tipe, harga, fasilitas
   - Edit informasi kamar
   - Hapus kamar (jika tidak ada penghuni aktif)
   - Lihat statistik kamar (tersedia/terisi)

2. **Tenant Management**
   - Lihat list semua penghuni aktif
   - Tambah tenant baru ke kamar kosong
   - Update status tenant (aktif/nonaktif)

3. **Payment Management**
   - Buat tagihan pembayaran untuk tenant
   - Verifikasi bukti pembayaran
   - Update status pembayaran (pending/paid/overdue)
   - Lihat statistik revenue

4. **Complaint Management**
   - Lihat semua komplain dari tenant
   - Update status komplain (pending → in progress → resolved)
   - Berikan respons/tanggapan untuk tenant

### Tenant Dashboard

1. **Lihat Info Kamar**
   - Detail kamar yang ditempati
   - Harga per bulan
   - Tanggal check-in

2. **Manage Pembayaran**
   - Lihat daftar tagihan
   - Upload bukti transfer
   - Track status pembayaran

3. **Manage Komplain**
   - Submit komplain baru
   - Lihat status komplain
   - Lihat tanggapan admin

---

## 📚 API Documentation

### Authentication

**POST /api/auth/login**
```json
{
  "email": "admin@kos.com",
  "password": "admin123"
}
```

**POST /api/auth/register**
```json
{
  "name": "John Doe",
  "email": "user@example.com",
  "password": "password123",
  "phone": "08123456789",
  "role": "tenant"
}
```

### Rooms

**GET /api/rooms**
- Get all rooms

**GET /api/rooms/:id**
- Get specific room

**POST /api/rooms** (Admin only)
```json
{
  "room_number": "101",
  "type": "single",
  "price": 1000000,
  "facilities": "AC, WiFi",
  "image_url": "https://..."
}
```

**PUT /api/rooms/:id** (Admin only)
- Update room details

**DELETE /api/rooms/:id** (Admin only)
- Delete room

### Tenants

**GET /api/tenants** (Admin only)
- Get all tenants

**GET /api/tenants/:id**
- Get specific tenant

**GET /api/tenants/user/:userId**
- Get tenant by user ID

**POST /api/tenants** (Admin only)
```json
{
  "user_id": 1,
  "room_id": 1,
  "check_in_date": "2024-01-15"
}
```

**PUT /api/tenants/:id** (Admin only)
```json
{
  "status": "active"
}
```

### Payments

**GET /api/payments**
- Get all payments

**GET /api/payments/:id**
- Get specific payment

**GET /api/payments/tenant/:tenantId**
- Get payments by tenant

**POST /api/payments** (Admin only)
```json
{
  "tenant_id": 1,
  "amount": 1000000,
  "due_date": "2024-02-15"
}
```

**PUT /api/payments/:id/submit-proof** (Tenant)
```json
{
  "proof_image_url": "base64_or_url"
}
```

**PUT /api/payments/:id/confirm** (Admin only)
```json
{
  "status": "paid"
}
```

### Complaints

**GET /api/complaints**
- Get all complaints

**GET /api/complaints/:id**
- Get specific complaint

**GET /api/complaints/tenant/:tenantId**
- Get complaints by tenant

**POST /api/complaints** (Tenant)
```json
{
  "tenant_id": 1,
  "room_number": "101",
  "title": "AC Rusak",
  "description": "AC di kamar 101 tidak dingin"
}
```

**PUT /api/complaints/:id** (Admin only)
```json
{
  "status": "in_progress",
  "admin_response": "Kami akan memeriksanya hari ini"
}
```

---

## 🎨 UI Components

### Reusable Components

- **Navbar**: Header navigation dengan user profile
- **Sidebar**: Admin navigation menu
- **RoomCard**: Display room information
- **Table**: Data table dengan sorting
- **Modal**: Dialog untuk form input
- **Alert**: Notification messages

### Color Scheme

- **Primary**: #4F46E5 (Indigo)
- **Secondary**: #64748B (Slate Gray)
- **Success**: #10B981 (Green)
- **Warning**: #F59E0B (Orange)
- **Danger**: #EF4444 (Red)

---

## 🔐 Security Features

- JWT token-based authentication
- Password hashing dengan bcryptjs
- Role-based access control (Admin/Tenant)
- Protected API endpoints
- Secure token storage (localStorage)

---

## 🐛 Troubleshooting

### Database Connection Error
- Pastikan MySQL dan MongoDB sudah running
- Cek konfigurasi di `.env` file
- Verifikasi credentials database

### Port Already in Use
- Backend: `lsof -i :5000` (Mac/Linux) atau `netstat -ano | findstr :5000` (Windows)
- Frontend: `lsof -i :3000` (Mac/Linux) atau `netstat -ano | findstr :3000` (Windows)

### API Connection Error
- Pastikan backend server running di port 5000
- Cek VITE_API_URL di frontend .env
- Verify CORS configuration di server.js

---

## 📝 Demo Data

Sistem akan otomatis membuat admin account saat initialization:
- Email: `admin@kos.com`
- Password: `admin123`

---

## 🤝 Contributing

Untuk menambah fitur atau fix bugs:
1. Clone repository
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add some AmazingFeature'`)
4. Push ke branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📄 License

MIT License - feel free to use in your projects

---

## 👥 Support

Jika ada pertanyaan atau masalah, silakan buka issue di repository ini.

---

**Created with ❤️ for Boarding House Management**

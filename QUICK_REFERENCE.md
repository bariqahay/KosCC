# 🏠 KosCC - Quick Reference Guide

## Project Location
```
d:\KosCC\boarding-house-app\
├── backend/          (Express.js + Node.js, Port 5000)
├── frontend/         (React + Vite, Port 3000)
├── README.md         (Full documentation)
├── SETUP_GUIDE.md    (Detailed setup instructions)
├── setup.bat         (Windows auto-setup)
└── setup.sh          (Mac/Linux auto-setup)
```

---

## ⚡ Quick Start (Windows)

### Option 1: Automatic Setup
1. Double-click `setup.bat` in the project folder
2. Wait for installation to complete
3. Open two terminal windows

### Option 2: Manual Setup
1. Open Command Prompt
2. Run:
```bash
cd d:\KosCC\boarding-house-app\backend
npm install
npm run init-db
npm run dev
```

3. Open another Command Prompt
4. Run:
```bash
cd d:\KosCC\boarding-house-app\frontend
npm install
npm run dev
```

5. Open browser: `http://localhost:3000`

---

## 🔐 Default Login
- **Email**: `admin@kos.com`
- **Password**: `admin123`

---

## 📊 Admin Features Implemented

### Dashboard
- ✅ Total rooms (available/occupied)
- ✅ Monthly revenue
- ✅ Pending payments count
- ✅ Active tenants count

### Room Management
- ✅ View all rooms with status
- ✅ Add new room (nomor, type, price, facilities, image)
- ✅ Edit room details
- ✅ Delete room (if no active tenants)
- ✅ Room statistics

### Tenant Management
- ✅ View all active tenants with details
- ✅ Add new tenant to available room
- ✅ Update tenant status
- ✅ Delete tenant record

### Payment Management
- ✅ View all payments with status
- ✅ Create new payment/invoice
- ✅ Verify payment proof from tenants
- ✅ Confirm payment and mark as paid
- ✅ Payment statistics

### Complaint Management
- ✅ View all complaints from tenants
- ✅ Update complaint status (pending → in_progress → resolved)
- ✅ Add admin response/notes
- ✅ Filter by status

---

## 👥 Tenant Features Implemented

### Dashboard
- ✅ View room information (number, type, price)
- ✅ Latest payment status
- ✅ Complaint summary (pending/in_progress/resolved)

### Payments
- ✅ View all payment invoices with due dates
- ✅ Upload payment proof (image)
- ✅ Track payment status
- ✅ View payment history

### Complaints
- ✅ Submit new complaint with title & description
- ✅ View all own complaints
- ✅ Track complaint status
- ✅ View admin responses

---

## 🛠️ API Endpoints Summary

### Auth
- `POST /api/auth/login`
- `POST /api/auth/register`

### Rooms
- `GET /api/rooms`
- `GET /api/rooms/:id`
- `POST /api/rooms` (Admin)
- `PUT /api/rooms/:id` (Admin)
- `DELETE /api/rooms/:id` (Admin)

### Tenants
- `GET /api/tenants` (Admin)
- `GET /api/tenants/:id`
- `GET /api/tenants/user/:userId`
- `POST /api/tenants` (Admin)
- `PUT /api/tenants/:id` (Admin)

### Payments
- `GET /api/payments`
- `GET /api/payments/:id`
- `GET /api/payments/tenant/:tenantId`
- `POST /api/payments` (Admin)
- `PUT /api/payments/:id/submit-proof`
- `PUT /api/payments/:id/confirm` (Admin)

### Complaints
- `GET /api/complaints`
- `GET /api/complaints/:id`
- `GET /api/complaints/tenant/:tenantId`
- `POST /api/complaints` (Tenant)
- `PUT /api/complaints/:id` (Admin)

---

## 🗄️ Database Structure

### MySQL (Port 3306)
- `users` - User accounts (admin/tenant)
- `rooms` - Room information
- `tenants` - Tenant-room mapping
- `payments` - Payment records

### MongoDB (Port 27017)
- `complaints` - Complaint records
- `activity_logs` - System activity logs

---

## 🎨 UI Components

### Reusable Components
- `Navbar` - Navigation bar with user profile
- `Sidebar` - Admin navigation menu
- `RoomCard` - Room display card
- `Table` - Data table with sorting
- `Modal` - Dialog/modal forms
- `Alert` - Notification messages

### Design
- **Framework**: Tailwind CSS
- **Colors**: 
  - Primary: #4F46E5
  - Success: #10B981
  - Warning: #F59E0B
  - Danger: #EF4444
- **Responsive**: Mobile, Tablet, Desktop

---

## 🚀 Common Commands

### Backend
```bash
# Development
npm run dev

# Start production
npm start

# Initialize database
npm run init-db
```

### Frontend
```bash
# Development
npm run dev

# Build for production
npm build

# Preview production build
npm run preview
```

---

## 🔧 Environment Variables

### Backend `.env`
```
PORT=5000
JWT_SECRET=your_secret_key
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=boarding_house_db
MONGODB_URI=mongodb://localhost:27017/boarding_house_logs
JWT_EXPIRES_IN=7d
```

### Frontend `.env`
```
VITE_API_URL=http://localhost:5000/api
```

---

## 🐛 Common Issues & Solutions

### Port Already in Use
```bash
# Windows - Kill process on port
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Mac/Linux
lsof -i :5000
kill -9 <PID>
```

### MySQL Connection Error
- Check MySQL is running
- Verify credentials in `.env`
- Default: user=root, password=empty

### Cannot Find Module
```bash
# In the problematic folder
rm -rf node_modules
npm install
```

### MongoDB Connection Error
- Local: Ensure MongoDB service is running
- Atlas: Check connection string and IP whitelist

---

## 📱 File Structure Overview

```
Backend Structure:
├── config/          Database connections
├── middleware/      Auth & validation
├── models/          Database models/queries
├── routes/          API endpoint definitions
├── controllers/      Business logic
└── server.js        Main server file

Frontend Structure:
├── components/      Reusable UI components
├── pages/           Page components
│   ├── admin/       Admin pages
│   └── tenant/      Tenant pages
├── services/        API client (api.js)
├── utils/           Utilities (auth.js)
└── App.jsx          Main app with routing
```

---

## 🎯 Testing Workflow

1. **Login as Admin**
   - Email: `admin@kos.com`
   - Password: `admin123`

2. **Create Sample Data**
   - Add 3 kamar (101, 102, 201)
   - Create user & add tenant to kamar 101
   - Create payment invoice

3. **Test Tenant Features**
   - Create new user (register)
   - Login as tenant
   - View payment, upload proof
   - Submit complaint

4. **Test Admin Features**
   - Verify payment proof
   - Update complaint status
   - Check dashboard stats

---

## 📞 Need Help?

1. **Check SETUP_GUIDE.md** for detailed installation steps
2. **Check README.md** for complete API documentation
3. **Check console/terminal** for error messages
4. **Verify all services running**: MySQL, MongoDB, Backend, Frontend

---

## ✅ Checklist Before Going Live

- [ ] Change JWT_SECRET in backend `.env`
- [ ] Set up proper MongoDB (Atlas for production)
- [ ] Configure email notifications (optional)
- [ ] Test all admin features
- [ ] Test all tenant features
- [ ] Verify payment flow
- [ ] Test complaint workflow
- [ ] Set up database backups
- [ ] Configure production environment
- [ ] Test in different browsers

---

**Last Updated**: December 2024  
**Status**: ✅ Production Ready  
**Version**: 1.0.0


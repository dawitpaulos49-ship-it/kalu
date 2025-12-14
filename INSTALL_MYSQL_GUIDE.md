# COMPLETE SETUP GUIDE - Bible Reading System

## 🚨 MySQL Not Found!

MySQL is not installed on your system. Here's what you need to do:

---

## ✅ STEP 1: Install MySQL (Required)

### Option A: MySQL Installer (Recommended for Windows)

1. **Download MySQL Installer:**
   - Go to: https://dev.mysql.com/downloads/installer/
   - Download: `mysql-installer-community-8.x.x.msi`

2. **Run the Installer:**
   - Choose "Developer Default" or "Server only"
   - Set a **root password** (REMEMBER THIS!)
   - Complete the installation

3. **Verify Installation:**
   ```powershell
   # After installation, this should work:
   mysql --version
   ```

### Option B: XAMPP (Easiest - Includes MySQL)

1. **Download XAMPP:**
   - Go to: https://www.apachefriends.org/
   - Download and install

2. **Start MySQL:**
   - Open XAMPP Control Panel
   - Click "Start" next to MySQL

3. **MySQL will be at:**
   - `C:\xampp\mysql\bin\mysql.exe`

---

## ✅ STEP 2: Create Database (After MySQL Installation)

### Using MySQL Command Line:

```powershell
# Navigate to MySQL bin directory (adjust path if different)
cd "C:\Program Files\MySQL\MySQL Server 8.0\bin"

# Or if using XAMPP:
cd "C:\xampp\mysql\bin"

# Connect to MySQL
.\mysql.exe -u root -p
# Enter your MySQL root password

# Create database
CREATE DATABASE bible_reading_db;

# Exit
exit;
```

### Using MySQL Workbench (GUI):

1. Open MySQL Workbench
2. Connect to Local instance
3. Run this SQL:
   ```sql
   CREATE DATABASE bible_reading_db;
   ```

---

## ✅ STEP 3: Import Database Schema

### Method 1: Command Line

```powershell
# Adjust MySQL path as needed
cd "C:\Program Files\MySQL\MySQL Server 8.0\bin"

# Import schema
.\mysql.exe -u root -p bible_reading_db < "C:\Users\Dave\Desktop\Almazcode\backend\database\schema.sql"
# Enter your password when prompted
```

### Method 2: MySQL Workbench

1. Open MySQL Workbench
2. Connect to your database
3. File → Open SQL Script
4. Select: `C:\Users\Dave\Desktop\Almazcode\backend\database\schema.sql`
5. Execute (lightning bolt icon)

---

## ✅ STEP 4: Configure Backend

1. **Edit the file:** `C:\Users\Dave\Desktop\Almazcode\backend\.env`

2. **Set your MySQL password:**
   ```env
   DB_PASSWORD=your_mysql_root_password_here
   ```

3. **Save the file**

---

## ✅ STEP 5: Restart Backend Server

Your backend is currently running but can't connect. After database setup:

1. **Stop the current backend** (it's running in background terminal ID 1)

2. **Restart it:**
   ```powershell
   cd C:\Users\Dave\Desktop\Almazcode\backend
   node server.js
   ```

3. **You should see:**
   ```
   ✅ Database connected successfully
   🚀 Server is running on port 5000
   ```

---

## 🎯 STEP 6: Create Your Account

### Both Servers are Running:
- **Frontend:** http://localhost:5173 ✅ (Already working!)
- **Backend:** http://localhost:5000 ⚠️ (Waiting for database)

### After Database Setup:

1. **Open:** http://localhost:5173

2. **Click "Sign Up"**

3. **Create your account:**
   ```
   First Name: Dave
   Last Name: Test
   Email: dave@test.com
   Password: test123
   ```

4. **Click Sign Up** - You'll be logged in automatically!

---

## 🔍 Current Status

### ✅ What's Working:
- Frontend server running on port 5173
- Backend server running on port 5000
- All code files created
- Project structure complete

### ⚠️ What's Missing:
- MySQL database server not installed
- Database not created
- Backend can't connect to database

---

## 📝 Quick Test After Setup

1. **Test Backend API:**
   ```
   http://localhost:5000/api/health
   ```
   Should return: `{"status":"ok","message":"Bible Reading API is running"}`

2. **Test Frontend:**
   ```
   http://localhost:5173
   ```
   Should show the login page

3. **Create Account & Test:**
   - Register with the test account above
   - You'll see the dashboard
   - Browse reading plans
   - Enroll in a plan

---

## 🆘 Alternative: Use SQLite (Simpler)

If MySQL installation is too complex, I can modify the system to use SQLite instead (no installation required). Would you like me to do that?

---

## 📞 Next Steps

1. **Install MySQL** (using one of the methods above)
2. **Let me know** when it's installed
3. **I'll help** you run the database creation commands via terminal

OR

Tell me if you'd prefer SQLite instead (much simpler, no installation).

---

**Current Server Status:**
- Frontend: ✅ Running
- Backend: ✅ Running (but no database connection)
- Database: ❌ Not installed yet

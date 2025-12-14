# Quick Start Guide

## Get Your Bible Reading System Running in 5 Minutes

### Step 1: Database Setup (2 minutes)

1. Open MySQL and create the database:
   ```sql
   CREATE DATABASE bible_reading_db;
   ```

2. Import the schema:
   ```bash
   mysql -u root -p bible_reading_db < backend/database/schema.sql
   ```

   **Windows PowerShell Alternative:**
   ```powershell
   Get-Content backend\database\schema.sql | mysql -u root -p bible_reading_db
   ```

### Step 2: Backend Setup (1 minute)

1. Navigate to backend and install:
   ```bash
   cd backend
   npm install
   ```

2. Copy environment file:
   ```bash
   copy .env.example .env
   ```

3. Edit `.env` and update your MySQL password:
   ```env
   DB_PASSWORD=your_mysql_password
   ```

4. Start the server:
   ```bash
   npm run dev
   ```

### Step 3: Frontend Setup (2 minutes)

1. Open a NEW terminal, navigate to frontend:
   ```bash
   cd frontend
   npm install
   ```

2. Start the development server:
   ```bash
   npm run dev
   ```

### Step 4: Access the Application

1. Open your browser: `http://localhost:5173`
2. Create your account
3. Enroll in a reading plan
4. Start reading!

## Default Features Available

✅ User registration and login  
✅ Reading plan enrollment  
✅ Daily reading tracking  
✅ Progress visualization  
✅ Streak tracking  
✅ Badges and achievements  
✅ Group management  
✅ Notes and highlights  
✅ Discussion boards  
✅ Prayer requests  
✅ Leaderboards  
✅ Leader analytics  

## Common Issues

**Issue: "Cannot connect to MySQL"**
- Solution: Verify MySQL is running and credentials in `.env` are correct

**Issue: "Port 5000 already in use"**
- Solution: Change `PORT=5001` in backend `.env`

**Issue: "npm: command not found"**
- Solution: Install Node.js from https://nodejs.org/

## Next Steps

1. Customize reading plans in the database
2. Configure email notifications (optional)
3. Set up push notifications (optional)
4. Deploy to production server

Need help? Check the main README.md for detailed documentation.

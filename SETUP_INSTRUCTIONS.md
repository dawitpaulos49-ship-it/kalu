# Database Setup & Test Account Instructions

## 🚨 Current Issue: Database Not Connected

Your servers are running, but the database needs to be set up first.

## ✅ Quick Fix (3 Steps)

### Step 1: Create the Database

**Option A - Using MySQL Command Line:**
```bash
mysql -u root -p
```
Then enter:
```sql
CREATE DATABASE bible_reading_db;
exit;
```

**Option B - Using MySQL Workbench:**
1. Open MySQL Workbench
2. Connect to your server
3. Run: `CREATE DATABASE bible_reading_db;`

### Step 2: Import the Schema

**In PowerShell (as Administrator):**
```powershell
Get-Content "C:\Users\Dave\Desktop\Almazcode\backend\database\schema.sql" | mysql -u root -p bible_reading_db
```

**Or in MySQL Command Line:**
```bash
mysql -u root -p bible_reading_db < "C:\Users\Dave\Desktop\Almazcode\backend\database\schema.sql"
```

**Or in MySQL Workbench:**
1. Open the file: `C:\Users\Dave\Desktop\Almazcode\backend\database\schema.sql`
2. Execute the entire script

### Step 3: Update Backend .env File

Edit `backend\.env` and set your MySQL password:
```env
DB_PASSWORD=your_mysql_root_password
```

Then restart the backend server.

## 🎯 After Database Setup - Create Your Account

1. **Open your browser:** http://localhost:5173

2. **Click "Sign Up"**

3. **Fill in your details:**
   - First Name: (your name)
   - Last Name: (your name)
   - Email: your_email@example.com
   - Password: (minimum 6 characters)

4. **You'll be automatically logged in!**

## 🔄 Restart Backend After Database Setup

After setting up the database, you need to restart the backend server:

1. Stop the current backend (in terminal or close the process)
2. Run: `cd backend; node server.js`
3. You should see: ✅ Database connected successfully

## 📝 Test Account Example

After database is set up, create an account with these details:

**Account Details:**
- First Name: Dave
- Last Name: Test
- Email: dave@test.com
- Password: test123

**Then you can:**
1. Browse reading plans
2. Enroll in a plan
3. Track your progress
4. Create groups
5. Add notes

## ⚡ Quick Verification

After setup, test the API:
```
http://localhost:5000/api/health
```

Should return:
```json
{"status":"ok","message":"Bible Reading API is running"}
```

## 🆘 Still Having Issues?

**Error: "Access denied for user"**
- Check your MySQL password in `backend\.env`
- Make sure MySQL is running

**Error: "Unknown database"**
- Run Step 1 and Step 2 again

**Error: "Cannot connect to MySQL"**
- Verify MySQL service is running
- Check that port 3306 is not blocked

---

**Need Help?** Check the main README.md for detailed documentation.

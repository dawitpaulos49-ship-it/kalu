# 🔐 Test Accounts - Bible Reading System

## All Available Test Accounts

---

## 👑 ADMIN ACCOUNT

**Full System Administrator Access**

```
Email:    admin@test.com
Password: admin123
Name:     Admin User
Role:     admin
```

**Capabilities:**
- Full system access
- Manage all users
- View all groups and data
- System configuration
- Access to admin dashboard

---

## 👤 LEADER ACCOUNT

**Group Leader / Manager**

```
Email:    leader@test.com
Password: leader123
Name:     Sarah Johnson
Role:     leader
```

**Capabilities:**
- Create Bible study groups
- Manage group members
- Add/remove members by email
- View group progress and analytics
- Lead group discussions

---

## 👥 MEMBER ACCOUNTS

### Member 1
```
Email:    member1@test.com
Password: member123
Name:     John Smith
Role:     user
```

### Member 2
```
Email:    member2@test.com
Password: member123
Name:     Mary Williams
Role:     user
```

### Member 3
```
Email:    member3@test.com
Password: member123
Name:     David Brown
Role:     user
```

**Member Capabilities:**
- Join reading groups
- Track personal reading progress
- Submit prayer requests
- Participate in discussions
- View group activities

---

## 🧪 ORIGINAL TEST ACCOUNT

```
Email:    dave@test.com
Password: test123
Name:     Dave Test
Role:     user
```

---

## 🚀 How to Use

### Login
1. Go to: http://localhost:5173/login
2. Enter email and password from accounts above
3. Click "Login"

### Test Different Roles

**Test as Admin:**
- Login with `admin@test.com`
- Access all system features
- View admin-only sections

**Test as Leader:**
- Login with `leader@test.com`
- Create a new group
- Add members: member1@test.com, member2@test.com
- Manage group settings

**Test as Member:**
- Login with `member1@test.com`
- View groups you belong to
- Track your reading progress
- Participate in group activities

---

## 📋 Role Comparison

| Feature | Admin | Leader | Member |
|---------|-------|--------|--------|
| Create Groups | ✅ | ✅ | ❌ |
| Join Groups | ✅ | ✅ | ✅ |
| Add Members | ✅ | ✅ (own groups) | ❌ |
| View All Data | ✅ | ❌ | ❌ |
| Manage Users | ✅ | ❌ | ❌ |
| Prayer Requests | ✅ | ✅ | ✅ |
| Reading Progress | ✅ | ✅ | ✅ |
| Leader Badge | ✅ | ✅ | ❌ |

---

## 🎯 Testing Scenarios

### Scenario 1: Create and Manage a Group
1. Login as `leader@test.com`
2. Navigate to Groups
3. Click "Create Group"
4. Fill in group details
5. Add `member1@test.com` and `member2@test.com`
6. View group progress

### Scenario 2: Member Joins and Participates
1. Login as `member1@test.com`
2. View groups you're part of
3. Check reading progress
4. Submit a prayer request
5. View community discussions

### Scenario 3: Admin Oversight
1. Login as `admin@test.com`
2. View all groups
3. See all users
4. Access analytics
5. Manage system settings

---

## 🔒 Security Notes

- All passwords are hashed with bcrypt
- JWT tokens expire after 7 days
- Role-based access control enforced
- Email validation for member invites
- Active account status checking

---

## 📊 Account Statistics

**Total Test Accounts:** 6
- Admins: 1
- Leaders: 1  
- Members: 4

All accounts are pre-configured and ready to use!

---

## 🔄 Reset Instructions

To recreate all test accounts:

```powershell
cd c:\Users\Dave\Desktop\Almazcode\backend
node database\create-test-accounts.js
```

**Note:** This will skip existing accounts and only create missing ones.

---

## ✅ Quick Access Links

- **Login Page:** http://localhost:5173/login
- **Groups Page:** http://localhost:5173/groups
- **Prayer Requests:** http://localhost:5173/prayers
- **Dashboard:** http://localhost:5173/

---

**Happy Testing! 🎉**

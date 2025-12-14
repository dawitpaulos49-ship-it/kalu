# Authentication & Access Control Implementation

## Overview
This document describes the implementation of the authentication and access control system with the specified user roles: admin, mentor, and member.

## User Roles

### Role Definitions
1. **Admin** - Full system access, can manage all users and system settings
2. **Mentor** - Can lead groups, manage mentees, and access mentor-specific features
3. **Member** - Standard user with access to reading plans, groups (as member), and personal features

### Role Assignment Rules
- Users CANNOT choose or edit their role
- Default role on registration: member
- Only admins can assign or change roles

## Implementation Details

### Database Schema
Updated the `users` table to use the new role structure:
```sql
role TEXT CHECK(role IN ('admin', 'mentor', 'member')) DEFAULT 'member'
```

### Backend Implementation

#### Authentication Middleware
Enhanced `auth.middleware.js` with:
- Standard authentication middleware
- Role-based authorization middleware
- Specific role check functions:
  - `isAdmin()` - Checks for admin role
  - `isMentor()` - Checks for mentor or admin role
  - `isMember()` - Checks for member, mentor, or admin role

#### Registration
- Default role set to 'member' during registration
- Users cannot select their role during signup
- Password hashing with bcrypt

#### Role Management API
Added new endpoints:
- `PUT /api/users/role/:userId` - Admin-only endpoint to change user roles
- `GET /api/users/admin/users` - Admin-only endpoint to get all users

### Frontend Implementation

#### Admin Dashboard
Created a new `AdminDashboard.jsx` component with:
- User listing with role display
- Role editing functionality for admins
- User statistics and metrics
- Responsive design

#### Navigation
- Added conditional "Admin" link in navbar visible only to admins
- New route `/admin` for accessing the admin dashboard

#### API Service
Extended `userAPI` with:
- `getAllUsers()` - Fetches all users (admin only)
- `updateUserRole(userId, data)` - Updates a user's role (admin only)

## Security Features

### Role Validation
- Server-side validation of all role changes
- Only admins can modify user roles
- Prevention of admin self-demotion
- Input validation for role values

### Access Control
- Token-based authentication with JWT
- Role-based route protection
- Proper error handling for unauthorized access

## Testing

### Test Accounts
Updated test accounts with new role structure:
- Admin: admin@test.com / admin123
- Mentor: leader@test.com / leader123
- Members: member1@test.com, member2@test.com, member3@test.com / member123

### Verification Steps
1. Register a new user (should default to member role)
2. Log in as admin
3. Navigate to Admin Dashboard
4. Change a user's role from member to mentor
5. Log in as that user to verify new permissions
6. Attempt to access admin features as non-admin (should be denied)

## Future Enhancements
Potential improvements for future iterations:
- Role-specific permission matrices
- Audit logging for role changes
- Bulk role assignments
- Role inheritance visualization
- Automated role assignment based on criteria
# Admin Login Guide

## Overview
This guide explains how to log in as an administrator in the Bible Reading System.

## Default Admin Credentials

An admin user has been created with the following credentials:

- **Email**: `admin@test.com`
- **Password**: `admin123`
- **Role**: `admin`

## How to Log In as Admin

### Via Web Interface
1. Navigate to the login page (`/login`)
2. Enter the admin credentials:
   - Email: `admin@test.com`
   - Password: `admin123`
3. Click "Sign In"
4. You will be redirected to the dashboard with admin privileges

### Via API
Send a POST request to `/api/auth/login` with the following JSON payload:

```json
{
  "email": "admin@test.com",
  "password": "admin123"
}
```

The response will include:
- A JWT token for authentication
- User details including the admin role
- A success message

## Admin Privileges

As an admin, you have access to special features including:

1. **Admin Dashboard** (`/admin`)
   - View all users in the system
   - Change user roles (member ↔ mentor ↔ admin)
   - Manage system settings

2. **User Management**
   - Promote members to mentors
   - Assign mentors to family groups
   - Deactivate/reactivate user accounts

3. **Family Group Management**
   - Create new family groups
   - Assign group leaders
   - Set member limits for groups
   - View all family groups and their details

4. **Reading Plan Management**
   - Create custom reading plans
   - Modify existing plans
   - Monitor enrollment statistics

## Security Best Practices

1. **Change Default Password**: After first login, immediately change the default admin password
2. **Use Strong Passwords**: Ensure all admin accounts use strong, unique passwords
3. **Limit Admin Access**: Only grant admin privileges to trusted individuals
4. **Regular Audits**: Periodically review admin activity logs

## Troubleshooting

### Login Issues
If you cannot log in with the default credentials:

1. **Verify Database Initialization**: Ensure the database was properly initialized
2. **Check User Creation**: Confirm the admin user was created successfully
3. **Reset Password**: If needed, an admin can reset passwords through the admin panel

### Account Locked
If the admin account becomes locked:
1. Contact another admin to unlock the account
2. If no other admins exist, reinitialize the database

## Creating Additional Admin Users

To create additional admin users:
1. Log in as an existing admin
2. Navigate to the Admin Dashboard
3. Find the target user in the user list
4. Change their role to "admin" using the role management controls

## API Endpoints for Admin Functions

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/users/admin/users` | GET | Retrieve all users (admin only) |
| `/api/users/role/:userId` | PUT | Update a user's role (admin only) |
| `/api/groups` | POST | Create a new group (admin only) |
| `/api/plans/custom` | POST | Create custom reading plans (admin only) |

## Testing Admin Features

To verify admin functionality:
1. Log in with admin credentials
2. Navigate to `/admin` to access the admin dashboard
3. Try changing a user's role from member to mentor
4. Attempt to create a new family group
5. Verify that admin-only features are accessible

## Support

For issues with admin login or permissions, contact the system administrator or check the server logs for authentication errors.
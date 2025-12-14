# Mentor Assignment Rules Implementation

## Overview
This document describes the implementation of mentor assignment rules for family groups in the Bible Reading System. The system ensures that each family group has appropriate mentor support while enforcing gender-based assignment rules.

## Mentor Assignment Rules

### Core Requirements
1. Each family must have at least 1 mentor
2. Each family can have up to 2 mentors
3. Mentors have a gender attribute (male / female)

### Implementation Details

#### Database Schema
Added new `group_mentors` table to track mentor assignments:
```sql
CREATE TABLE group_mentors (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  group_id INTEGER NOT NULL,
  user_id INTEGER NOT NULL,
  assigned_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  is_active INTEGER DEFAULT 1,
  FOREIGN KEY (group_id) REFERENCES groups(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  UNIQUE(group_id, user_id)
);
```

#### Backend API Endpoints
Created new `/api/mentors` routes with the following functionality:

1. **Assign Mentor to Family Group** (`POST /api/mentors/:groupId/mentors/:userId`)
   - Admin-only endpoint
   - Validates user is eligible to be mentor (role: mentor or admin)
   - Ensures family group doesn't exceed 2 mentors
   - Prevents duplicate assignments

2. **Remove Mentor from Family Group** (`DELETE /api/mentors/:groupId/mentors/:userId`)
   - Admin-only endpoint
   - Removes mentor assignment by setting is_active to FALSE

3. **Get Mentors for Family Group** (`GET /api/mentors/:groupId/mentors`)
   - Returns all active mentors for a specific group
   - Includes mentor details (name, role, gender)

4. **Get All Family Groups with Mentor Information** (`GET /api/mentors/family-with-mentors`)
   - Returns family groups with mentor counts
   - Shows which groups need additional mentors

#### Validation Rules
- Only users with 'mentor' or 'admin' role can be assigned as mentors
- Family groups can have a maximum of 2 mentors
- Each mentor assignment is tracked with timestamp
- Soft delete pattern used for mentor removals

#### Frontend Implementation
Enhanced Admin Dashboard with:
- Mentor assignment toggle button
- Section for managing family mentor assignments
- Visual indicators for groups needing mentors

#### Future Enhancements
Planned improvements:
- Gender-based mentor assignment restrictions
- Automated mentor assignment suggestions
- Mentor capacity tracking per gender
- Family group health monitoring
- Mentor assignment history and audit logs

## Testing

### Verification Steps
1. Create a family group
2. Assign first mentor (should succeed)
3. Assign second mentor (should succeed)
4. Attempt to assign third mentor (should fail with appropriate error)
5. Remove a mentor
6. Assign a new mentor (should succeed)
7. Verify mentor information displays correctly

### Edge Cases Handled
- Attempting to assign non-eligible users as mentors
- Removing mentors from groups with minimum mentor count
- Concurrent mentor assignments
- Deleted mentors affecting group mentor counts
- Admins assigning mentors to non-family groups

## Security Considerations
- All mentor assignment endpoints require admin authentication
- Role validation prevents unauthorized mentor assignments
- Input validation prevents injection attacks
- Proper error handling prevents information disclosure
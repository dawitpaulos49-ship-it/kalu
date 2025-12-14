# Family Group Feature Implementation

## Overview
This document describes the implementation of the Family Group feature in the Bible Reading System. The feature allows administrators to create specialized family groups with additional attributes such as section, stream, meeting location, and member limits.

## Database Schema Changes

### Updated Groups Table
The `groups` table has been enhanced with new columns specifically for family groups:

```sql
CREATE TABLE groups (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name VARCHAR(200) NOT NULL,
  description TEXT,
  group_type TEXT CHECK(group_type IN ('family', 'small_group', 'church', 'other')) DEFAULT 'family',
  leader_id INTEGER NOT NULL,
  section VARCHAR(100),
  stream TEXT CHECK(stream IN ('Natural Science', 'Social Science')),
  meeting_location VARCHAR(255) DEFAULT 'Mulu Wongel Church',
  max_members INTEGER DEFAULT 10,
  is_active INTEGER DEFAULT 1,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (leader_id) REFERENCES users(id) ON DELETE CASCADE
);
```

## Backend API Changes

### Group Creation Endpoint
Enhanced `/api/groups` POST endpoint to handle family group specific fields:
- Validates required fields for family groups (name, section, stream)
- Stores additional family group attributes
- Provides default values for optional fields

### Validation Rules
- Family groups require: name, section, and stream
- Stream is restricted to: "Natural Science" or "Social Science"
- Meeting location defaults to "Mulu Wongel Church" if not provided
- Maximum members defaults to 10 if not specified

## Frontend UI Changes

### Create Group Form
The group creation form has been enhanced with conditional fields:
- Dynamic form based on group type selection
- Family Group specific fields:
  - Section (text input, required)
  - Stream (dropdown with Natural/Social Science options, required)
  - Meeting Location (text input, optional)
  - Maximum Members (number input, optional)
- Improved form validation for family group requirements

### Group Display
Enhanced group cards to show family group specific information:
- Section and stream displayed for family groups
- Meeting location shown for family groups
- Member count now shows current/max ratio

## Testing

### Test Accounts
Test accounts have been recreated with the updated database schema:
- Admin: admin@test.com / admin123
- Leader: leader@test.com / leader123
- Members: member1@test.com, member2@test.com, member3@test.com / member123

### Verification Steps
1. Log in as admin or leader
2. Navigate to Groups page
3. Click "Create Group"
4. Select "Family Group" from group type dropdown
5. Fill in required fields (Family Name, Section, Stream)
6. Optionally fill in Meeting Location and Maximum Members
7. Submit form
8. Verify family group appears in groups list with all details displayed

## Access Control
- Only authenticated users can create groups
- Family group creation follows the same role-based permissions as other groups
- All group types share the same database table but family groups utilize additional fields

## Future Enhancements
Potential improvements for future iterations:
- Admin-only restriction for family group creation
- More detailed section/stream categorization
- Integration with church directory systems
- Automated member assignment based on section/stream
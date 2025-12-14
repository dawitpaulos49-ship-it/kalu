# Enhanced Mentor Assignment Rules Implementation

## Overview
This document describes the implementation of enhanced mentor assignment rules for family groups in the Bible reading system. The system now enforces stricter guidelines for mentor assignments while maintaining flexibility for administrators.

## Rules Implemented

### Core Requirements
1. **Minimum Mentors**: Each family must have at least 1 mentor
2. **Maximum Mentors**: Each family can have up to 2 mentors
3. **Gender Attribute**: Mentors have a gender attribute (male/female)
4. **Gender Balance Recommendation**: System encourages pairing one male and one female mentor
5. **Role Constraints**: Only admins can promote members to mentors, assign mentors to families, and remove mentor roles

### Detailed Logic

#### Assignment Process
- Admins can assign either 1 mentor (temporary) or 2 mentors (preferred)
- System checks existing mentor count before allowing new assignments
- Maximum of 2 mentors per family is strictly enforced
- Duplicate assignments to the same family are prevented

#### Gender Balance Recommendation
- When assigning the second mentor, the system checks the gender of the existing mentor
- If both mentors are the same gender, the system logs a recommendation encouraging gender balance
- Gender balance is encouraged but NOT strictly enforced (admins can still assign same-gender pairs)

#### Role Management
- Users cannot choose or edit their own roles
- Default role on registration: member
- Only admins can:
  - Promote member → mentor
  - Assign mentors to families
  - Remove mentor role from users

## Technical Implementation

### Backend Changes
1. **Enhanced Mentor Routes** (`backend/routes/mentor.routes.js`):
   - Added gender balance checking logic in assignment endpoint
   - Enhanced response with mentor count and status information
   - Improved error handling and validation

2. **Database Schema**:
   - Existing `users` table already includes `gender` field
   - Existing `group_mentors` table tracks mentor-family assignments

### Frontend Changes
1. **Admin Dashboard** (`frontend/src/pages/AdminDashboard.jsx`):
   - Added comprehensive mentor assignment UI
   - Real-time display of mentor counts and statuses
   - Visual indicators for mentor needs (0, 1, or 2 mentors)
   - Gender information display for assigned mentors
   - Direct assignment/removal functionality

2. **UI Components**:
   - Family group cards showing member counts
   - Mentor lists with detailed information
   - Assignment forms with mentor selection
   - Status indicators for mentor sufficiency
   - Responsive design for all device sizes

### API Services
1. **Enhanced API Functions** (`frontend/src/services/api.js`):
   - `assignMentor(groupId, userId)` - Assign mentor to family
   - `removeMentor(groupId, userId)` - Remove mentor from family
   - `getGroupMentors(groupId)` - Get mentors for a family

## User Experience Features

### Visual Feedback
- Clear status indicators for mentor sufficiency:
  - "Needs mentors" (0 mentors)
  - "Single mentor (OK)" (1 mentor)
  - "Balanced pair" (2 mentors)
- Gender information displayed for each mentor
- Real-time updates after assignments/removals
- Loading states during API operations
- Success/error notifications

### Admin Controls
- Easy mentor selection from eligible users (mentors and admins)
- One-click mentor removal
- Prevents duplicate assignments
- Clear warnings when family is at capacity

## Validation and Error Handling

### Backend Validation
- Strict enforcement of 2-mentor maximum
- Prevention of duplicate assignments
- Role eligibility checking (only mentors/admins can be assigned)
- Family group type validation (only family groups supported)

### Frontend Validation
- Disabled controls during API operations
- Clear error messaging
- Form validation for selections
- Real-time state updates

## Testing

### Verification Steps
1. Create a family group
2. Assign first mentor (any gender)
3. Check status shows "Single mentor (OK)"
4. Assign second mentor of different gender
5. Check status shows "Balanced pair"
6. Attempt to assign third mentor (should be rejected)
7. Remove one mentor
8. Check status updates appropriately
9. Verify only admins can perform these operations

### Edge Cases Handled
- Families with no mentors
- Families with one mentor
- Families with two mentors (at capacity)
- Attempts to exceed mentor limits
- Assignment of ineligible users
- Removal of non-existent mentors
- Concurrent operations

## Future Enhancements
Planned improvements:
- Enhanced gender balance enforcement with admin override warnings
- Automated mentor suggestions based on availability and gender
- Mentor performance tracking and reporting
- Family mentor history and rotation scheduling
- Integration with notification system for mentor assignments
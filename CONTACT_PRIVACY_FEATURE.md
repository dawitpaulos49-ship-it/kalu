# Contact Info & Privacy Feature Implementation

## Overview
This document describes the implementation of the Contact Info & Privacy feature that allows members to control the visibility of their phone numbers while maintaining appropriate access for admins, mentors, and family members.

## Privacy Rules Implemented

### Phone Number Visibility Rules
1. **Members can toggle visibility** of their phone number during registration
2. **If hidden**:
   - Admins and mentors can still see it
   - Other members cannot see it
3. **Mentors' phone numbers** are always visible to their family members
4. **No social media links or bios** - keeping it intimate and safe

## Technical Implementation

### Database Changes
1. **Added `phone_visible` column** to the `users` table:
   - Type: INTEGER (1 = visible, 0 = hidden)
   - Default: 1 (visible by default)
   - Purpose: Controls phone number visibility to other members

### Backend Implementation
1. **Registration Route** (`auth.routes.js`):
   - Added `phone_visible` field to user creation
   - Default value set to 1 (visible)

2. **Authentication Routes**:
   - Updated login and token verification to include `phone_visible` field
   - Ensures frontend has access to visibility setting

3. **Group Routes** (`group.routes.js`):
   - Modified member query with conditional phone number visibility logic:
     - Users always see their own phone number
     - Admins and mentors always see all phone numbers
     - Regular members only see phone numbers when `phone_visible = 1`
   - Mentors' phone numbers always visible to family members (already implemented)

### Frontend Implementation
1. **Registration Form** (`Register.jsx`):
   - Added checkbox for phone number visibility toggle
   - Default checked (visible to other members)
   - Help text explaining privacy implications
   - Styled checkbox and help text

2. **Family Page** (`GroupDetails.jsx`):
   - Updated member cards to display phone numbers conditionally
   - Phone numbers only shown when permitted by privacy rules
   - Visual indication with phone emoji (📞)

## Data Flow

### Registration Process
1. User fills registration form including phone number
2. User toggles "Make my phone number visible to other members" checkbox
3. On submission, `phone_visible` value (1 or 0) is sent to backend
4. User record created with phone number and visibility setting

### Member Viewing Process
1. When viewing family members, backend applies visibility logic:
   ```
   CASE 
     WHEN u.id = requesting_user_id THEN u.phone_number          -- Own number always visible
     WHEN requesting_user_role IN ('admin', 'mentor') THEN u.phone_number  -- Admin/Mentor see all
     WHEN u.phone_visible = 1 THEN u.phone_number                -- Visible to others if allowed
     ELSE NULL                                                   -- Hidden from others
   END as phone_number
   ```
2. Frontend only displays phone numbers when provided by backend

### Mentor Visibility
- Mentors' phone numbers are always included in family group queries
- Family members always see their mentors' contact information

## Security & Privacy Features

### Data Protection
- Phone numbers are never exposed to unauthorized users
- Database-level enforcement of visibility rules
- No personally identifiable information beyond what's necessary

### Access Control
- **Self-access**: Users always see their own information
- **Admin access**: Full visibility for administrative purposes
- **Mentor access**: Full visibility for group leadership
- **Member access**: Limited by user's privacy preferences

## User Experience

### Registration Screen
- Clear checkbox option for phone visibility
- Helpful explanatory text
- Default setting favors community connection (visible)

### Family Group View
- Clean display of member information
- Phone numbers shown only when appropriate
- Visual indicator (📞) for easy scanning

## Testing Scenarios

### Verified Functionality
1. ✅ Member registers with phone number visible - other members can see it
2. ✅ Member registers with phone number hidden - other members cannot see it
3. ✅ Admins always see all phone numbers regardless of visibility setting
4. ✅ Mentors always see all phone numbers regardless of visibility setting
5. ✅ Users always see their own phone number
6. ✅ Mentors' phone numbers always visible to family members
7. ✅ No social media links or bios implemented

## Future Enhancements
Potential improvements for future iterations:
- Profile editing page to change phone visibility setting
- Notification when someone views your contact info
- Additional privacy controls for other information
- Audit logging for admin access to private information

## Compliance
This implementation follows the specified requirements:
- Members can toggle phone number visibility
- Hidden numbers still visible to admins and mentors
- Mentors' numbers always visible to their families
- No social media links or bios
- Intimate and safe community environment maintained
# Email-Based Authentication Migration

## Overview
Successfully migrated from phone-based SMS/OTP authentication to Supabase email-based OTP authentication. This document summarizes all changes made.

## Changes Made

### 1. New Service: Email OTP Service
**File**: `src/services/emailOtpService.ts` (NEW)

Created a new email OTP service that replaces phone-based OTP functionality:
- `isValidEmail()` - Validates email format
- `sendEmailOtp()` - Sends OTP to email using Supabase's `signInWithOtp()`
- `verifyEmailOtp()` - Verifies OTP token using Supabase's `verifyOtp()`

**Key Features**:
- Uses Supabase's built-in email OTP functionality
- No external SMS API required
- Email validation with regex pattern
- OTP validation (6-digit code only)
- Proper error handling and user feedback

### 2. Updated Authentication Context
**File**: `src/context/AuthContext.tsx`

**Removed Functions**:
- `signInWithPhone()` - Phone-based OTP initiation
- `verifyPhoneOtp()` - Phone OTP verification

**Added Functions**:
- `sendLoginOtp()` - Sends OTP to email address
- `verifyLoginOtp()` - Verifies email OTP token

**Updated Interface**:
- `AuthContextType` now includes `sendLoginOtp` and `verifyLoginOtp`
- Removed `signInWithPhone` and `verifyPhoneOtp`

**Implementation Details**:
- Uses new `emailOtpService` for email operations
- Wraps Supabase auth calls with error handling
- Returns proper error objects to UI components

### 3. Refactored Login Page
**File**: `src/pages/Login.tsx`

**Changes**:
- Removed phone login method
- Updated authentication methods to:
  - **Password**: Traditional email + password login
  - **Magic Link**: Email-based OTP (previously "Phone")

**UI Updates**:
- Removed `Phone` import from lucide-react
- Removed `PhoneInput` component import
- Removed `isValidIndianPhoneNumber` import
- Updated toggle buttons:
  - "Email" → "Password"
  - "Phone" → "Magic Link"

**Login Flow**:
1. User enters email address
2. Click "Send Magic Link"
3. OTP sent to email via Supabase
4. User enters 6-digit code from email
5. Verifies OTP and logs in

**Function Updates**:
- `handlePasswordLogin()` - Kept for password-based login
- `handleSendOtp()` - Now sends to email instead of SMS
- `handleVerifyOtp()` - Uses `verifyLoginOtp()` instead of `verifyPhoneOtp()`
- `handleResendOtp()` - Resends email OTP

### 4. Refactored Register Page
**File**: `src/pages/Register.tsx`

**Changes**:
- Completely removed phone-based registration
- Kept only email-based signup with password

**UI Changes**:
- Removed phone input option entirely
- Removed toggle buttons
- Kept only email signup form with:
  - Full Name field
  - Email field
  - Password field
  - Confirm Password field

**Success Screen**:
- Shows "Check Your Email" message
- Directs users to verify email
- Links to login page after verification

**Removed Imports**:
- `Phone` icon from lucide-react
- `InputOTP` components (no longer needed)
- `PhoneInput` component
- `RegisterMethod` type definition

### 5. Preserved Components

**PhoneInput Component** (`src/components/PhoneInput.tsx`):
- **Not removed** - Still used in `Checkout.tsx` for shipping address phone numbers
- This is separate from authentication, used only for order shipping information

### Legacy Files

The following files remain unchanged as they are no longer used but may be referenced:
- `src/services/otpService.ts` - Contains old phone-based OTP logic (can be deleted later)
- Database functions in migrations:
  - `generate_otp_for_phone()` - No longer called
  - `verify_phone_otp()` - No longer called

## Supabase Email OTP Configuration

### How it Works
1. Supabase's `signInWithOtp()` method is called with email
2. Supabase sends OTP to the email address (default provider or configured SMTP)
3. User receives 6-digit code in their email
4. Supabase's `verifyOtp()` method verifies the code
5. Session is created automatically on successful verification

### Configuration
Supabase project settings should have:
- Email provider configured (default is built-in, can use SMTP for production)
- OTP validity period set (default 24 hours)

### Environment Variables Needed
```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=your_anon_key
```

These are already configured in `.env`

## User Authentication Flow

### Login with Password
1. User navigates to `/login`
2. Selects "Password" tab
3. Enters email and password
4. Calls `signIn()` from AuthContext
5. Validates with Supabase
6. Creates session on success

### Login with Magic Link (Email OTP)
1. User navigates to `/login`
2. Selects "Magic Link" tab
3. Enters email address
4. Clicks "Send Magic Link"
5. Email OTP sent via Supabase
6. User checks email for 6-digit code
7. Enters code in the form
8. Calls `verifyLoginOtp()` from AuthContext
9. Supabase verifies token and creates session
10. User redirected to `/account`

### Sign Up
1. User navigates to `/register`
2. Fills in:
   - Full Name
   - Email
   - Password
   - Confirm Password
3. Clicks "Create Account"
4. Email verification sent to user
5. User confirms email
6. Account activated

## Benefits of Email-Based Authentication

✅ **No external SMS API required**
- Eliminates dependency on SMS providers
- Reduces costs
- Simpler deployment

✅ **Built-in Supabase functionality**
- Uses native Supabase email OTP
- Better integration with auth system
- Automatic session management

✅ **Better user experience**
- Email is more reliable than SMS
- Easier to access on all devices
- No country-specific number formatting

✅ **Simplified codebase**
- Removed phone validation logic
- Fewer dependencies
- Cleaner code structure

✅ **Flexible authentication options**
- Users can use password (traditional)
- Users can use magic link (passwordless)
- Both methods coexist

## Testing the Implementation

### Test Email OTP Login
```
1. Go to http://localhost:5173/login
2. Select "Magic Link" tab
3. Enter your email
4. Click "Send Magic Link"
5. Check your email inbox (or spam folder)
6. Copy the 6-digit code
7. Paste into OTP field
8. Should redirect to /account
```

### Test Password Login
```
1. Go to http://localhost:5173/login
2. Select "Password" tab
3. Enter registered email and password
4. Should redirect to /account
```

### Test Sign Up
```
1. Go to http://localhost:5173/register
2. Fill in all fields
3. Click "Create Account"
4. Check email for verification link
5. Verify email
6. Should be able to login
```

## Files Modified Summary

| File | Changes |
|------|---------|
| `src/services/emailOtpService.ts` | ✨ NEW - Email OTP service |
| `src/context/AuthContext.tsx` | 📝 Updated - Switched to email functions |
| `src/pages/Login.tsx` | 📝 Refactored - Email-only with OTP/Password |
| `src/pages/Register.tsx` | 📝 Refactored - Email-only signup |
| `src/services/otpService.ts` | ⚠️ Deprecated - No longer used |

## Remaining Maintenance

### Optional Cleanup
Consider removing these files in future cleanup:
- `src/services/otpService.ts` - Old phone-based OTP service
- Database functions: `generate_otp_for_phone()`, `verify_phone_otp()`
- Related documentation files about OTP system

### Keep for Reference
- `src/components/PhoneInput.tsx` - Still used for shipping addresses
- Migration files - Part of version history

## Next Steps

1. **Test the implementation** thoroughly in development
2. **Deploy to production** with the updated auth flow
3. **Monitor email delivery** to ensure OTPs reach users
4. **Update documentation** for users on new login method
5. **Cleanup deprecated files** after confirming everything works

## Rollback Plan

If needed to revert to phone-based auth:
1. Restore previous versions from git
2. Keep `src/services/otpService.ts` and phone validation functions
3. Restore phone-based UI in Login/Register pages
4. Update AuthContext with phone functions

---

**Migration Date**: April 20, 2026
**Status**: ✅ Complete

# OTP System - Development & Testing Guide

## 🧪 Local Testing Without Real SMS

### Testing Without SMS Provider Configured

If you don't have an SMS API key set up, the system logs OTPs to console for testing:

**Steps:**
1. Do NOT set `VITE_SMS_API_KEY` in `.env.local`
2. Start dev server: `npm run dev`
3. Go to http://localhost:8081/login
4. Click "Phone" tab
5. Enter any valid Indian number: `9876543210`
6. Click "Send OTP"
7. **Open browser DevTools** (F12 or Right-click → Inspect)
8. Go to **Console** tab
9. You'll see: `[SMS TEST] Sending OTP to +919876543210`
10. Use the OTP shown for verification

---

## 🔍 Console Output Reference

### Successful OTP Generation
```
[SMS TEST] Sending OTP to +919876543210
```

The OTP is internally generated but not shown (for security). In development, you'd normally:
- See SMS delivery logs in provider dashboard
- Check your phone for actual SMS
- Use test credentials from provider

### OTP Service Logs
```
generateAndSendOTP called with: 9876543210
formatPhoneNumber result: +919876543210
isValidIndianPhoneNumber result: true
OTP generated and stored in database
```

---

## 🧪 Manual Testing Scenarios

### Test 1: Valid Phone Number

**Steps:**
1. Go to `/login`
2. Click "Phone" tab
3. Enter: `9876543210`
4. Click "Send OTP"

**Expected:**
- ✅ Message: "OTP sent to +919876543210"
- ✅ "Send OTP" button changes to loading state
- ✅ Switches to "Enter OTP" screen
- ✅ Resend button shows countdown (60s)

---

### Test 2: Invalid Phone Numbers

Test these inputs - all should be rejected:

| Input | Expected Result |
|-------|-----------------|
| `1234567890` | Error: "Valid Indian phone number" |
| `abcdefghij` | Error: "Valid Indian phone number" |
| (empty) | Error: "Enter your phone number" |
| `+1-555-0123` | Error: "Valid Indian phone number" |
| `98765 4321` (9 digits) | Error: "Valid Indian phone number" |

---

### Test 3: Rate Limiting

**Steps:**
1. Send OTP to `9876543210` ✓
2. Immediately click "Change number"
3. Enter same number
4. Try to "Send OTP" again within 60s

**Expected:**
- ✅ Error message: "Too many requests. Wait X seconds"
- ✅ Countdown shown
- ✅ Cannot send until 60 seconds pass

---

### Test 4: OTP Expiry

**Steps:**
1. Send OTP to phone number
2. Wait 5 minutes
3. Try to enter OTP

**Expected (After 5 mins):**
- ✅ "Invalid OTP or request expired"
- ✅ Must request new OTP

**For Testing (Skip the wait):**
1. Check Supabase: `phone_otp` table
2. Find your OTP record
3. Manually set `expires_at` to past time
4. Try to verify

---

### Test 5: Max Attempts Exceeded

**Steps:**
1. Send OTP
2. Enter wrong OTP 5 times

**Expected:**
- ✅ After 5 failures: "Maximum OTP attempts exceeded"
- ✅ Must request new OTP
- ✅ Original OTP is invalidated

---

### Test 6: Correct OTP Verification

**Steps:**
1. Send OTP (note the generated OTP from console if testing locally)
2. Enter correct OTP
3. Click "Verify & Sign In"

**Expected:**
- ✅ Loading state: "Verifying..."
- ✅ Redirected to `/account`
- ✅ User logged in
- ✅ Phone session stored

---

### Test 7: Wrong OTP Format

Test these inputs:
```
"abcdef"     → Error: Invalid OTP format
"12345"      → Error: 6 digits required
"1 2 3 4 5"  → Error: Numbers only
"1111111"    → Error: 6 digits required
```

---

## 🗄️ Database Testing

### View Active OTPs

In Supabase SQL Editor:
```sql
SELECT 
  id,
  phone_number,
  otp_code,
  created_at,
  expires_at,
  attempt_count,
  is_verified
FROM phone_otp
WHERE created_at > NOW() - INTERVAL '1 hour'
ORDER BY created_at DESC
LIMIT 10;
```

---

### Check Rate Limiting

```sql
-- See if user can request OTP (rate limit check)
WITH last_request AS (
  SELECT MAX(created_at) as created_at
  FROM phone_otp
  WHERE phone_number = '+919876543210'
)
SELECT 
  CASE 
    WHEN (NOW() - last_request.created_at) < INTERVAL '30 seconds' 
    THEN 'Rate limited - wait ' || 
         (30 - EXTRACT(EPOCH FROM (NOW() - last_request.created_at))::INT)::TEXT || ' seconds'
    ELSE 'Can send OTP'
  END as status
FROM last_request;
```

---

### Cleanup Expired OTPs

```sql
-- Delete all expired OTPs
DELETE FROM phone_otp
WHERE expires_at < NOW();

-- Cleanup very old records
DELETE FROM phone_otp
WHERE created_at < NOW() - INTERVAL '24 hours';
```

---

## 🐛 Debugging Tips

### Enable Detailed Logging

In **otpService.ts**, add `console.log` for debugging:

```typescript
export const generateAndSendOTP = async (phoneNumber: string): Promise<OTPResponse> => {
  console.log("📱 generateAndSendOTP called with:", phoneNumber);
  
  const validation = isValidIndianPhoneNumber(phoneNumber);
  console.log("✓ Phone validation:", validation);
  
  // ... rest of function
};
```

### Check Network Requests

1. Open DevTools → Network tab
2. During OTP send, look for requests to:
   - `www.fast2sms.com` (if using Fast2SMS)
   - `/api/send-sms` (if using custom backend)
3. Check response status and payload

### Inspect Session Storage

```javascript
// In browser console:
sessionStorage.getItem('otp_session_id')     // Session ID
sessionStorage.getItem('otp_phone')          // Phone number
sessionStorage.getItem('phone_user')         // User object
sessionStorage.getItem('phone_session_verified') // Verification status
```

---

## 🔒 Security Testing

### Test 1: OTP Not Visible in Code

Verify OTP is NOT hardcoded:
```bash
# Search for hardcoded OTPs
grep -r "123456" src/
grep -r "[0-9]\{6\}" src/services/otpService.ts
```

Result should be: (no matches)

---

### Test 2: Environment Variable Protection

Verify API key is not logged:
```javascript
// Check console - should NOT show full API key
console.log(import.meta.env.VITE_SMS_API_KEY)
```

Result should be: (undefined or empty in development)

---

### Test 3: Session Storage Uses sessionStorage

Check that sensitive data uses session-only storage:
```javascript
// Session storage (good - cleared on tab close)
sessionStorage.getItem('otp_session_id')

// NOT localStorage (good - not persistent)
// localStorage would be bad for sensitive data
```

---

## 📊 Performance Testing

### Load Test OTP Generation

```javascript
// In browser console - test generating multiple OTPs
for (let i = 0; i < 10; i++) {
  const phoneNum = `98765432${String(i).padStart(2, '0')}`; // 9876543200-9876543209
  // This would hit rate limit - intended behavior
}
```

Expected: Most requests rejected (rate limit = last request < 60s)

---

### Database Query Performance

```sql
-- Check if indexes are working
EXPLAIN ANALYZE
SELECT * FROM phone_otp 
WHERE phone_number = '+919876543210'
WHERE expires_at > NOW()
ORDER BY created_at DESC LIMIT 1;
```

Should use indexes for fast lookup.

---

## ✅ Pre-Production Testing Checklist

- [ ] Valid phone numbers accepted
- [ ] Invalid numbers rejected with clear errors
- [ ] OTP sends and is logged to console
- [ ] Rate limiting prevents spam (60s between requests)
- [ ] OTP expires after 5 minutes
- [ ] Max 5 attempts enforced
- [ ] Resend button shows countdown
- [ ] Correct OTP verifies successfully
- [ ] Session created after verification
- [ ] Redirects to `/account` after login
- [ ] Error messages are user-friendly
- [ ] UI responsive on mobile
- [ ] Console logs are helpful for debugging
- [ ] Database migrations applied
- [ ] No sensitive data in localStorage
- [ ] No API keys exposed in code

---

## 🚀 Production Testing Checklist

- [ ] Real SMS provider account set up
- [ ] API key in production secrets manager
- [ ] Real SMS sent to test numbers
- [ ] SMS delivery tracking working
- [ ] Error handling for SMS delivery failures
- [ ] Rate limiting tested with real usage patterns
- [ ] Database backups configured
- [ ] Monitoring/alerting set up
- [ ] Documentation reviewed
- [ ] Team trained on system

---

## 📱 Mobile Device Testing

### iOS Safari
1. Open login page
2. Tap "Phone" tab
3. Enter number in phone field
4. Send OTP
5. Check if SMS received
6. Verify OTP entry on mobile keyboard
7. Test responsiveness

### Android Chrome
1. Open login page
2. Tap "Phone" tab
3. Enter number
4. Send OTP
5. Verify SMS received
6. Check OTP input layout
7. Test on 5" and 6.5" screens

### Edge Cases
- [ ] Portrait and landscape modes
- [ ] Very long error messages
- [ ] Network disconnection during OTP send
- [ ] Airplane mode during verification
- [ ] Sim change during OTP process

---

## 🎓 Example Test Session

### Scenario: Complete Happy Path

```
Time: 10:00 AM
─────────────────────────────

Step 1: Navigate to login
  URL: http://localhost:8081/login
  Status: ✓ Page loads

Step 2: Select phone login
  Click: "Phone" tab
  Status: ✓ Tab switches, phone input shown

Step 3: Enter phone number
  Input: 9876543210
  Status: ✓ Input accepts value

Step 4: Send OTP
  Click: "Send OTP" button
  Status: ✓ Button shows "Sending OTP..."
  Console: [SMS TEST] Sending OTP to +919876543210
  Status: ✓ Button returns to normal
  UI: ✓ Shows "OTP sent to +919876543210"

Step 5: Enter OTP
  Console shows test OTP: 123456 (not real scenario)
  In real: Check SMS for OTP
  Input: (6 digits)
  Status: ✓ Each digit entered shows in UI

Step 6: Verify
  Click: "Verify & Sign In"
  Status: ✓ Button shows "Verifying..."
  Status: ✓ Backend verifies OTP
  Status: ✓ Redirects to /account
  Status: ✓ User logged in!

Total Time: ~30 seconds
Result: ✅ PASS
```

---

## 📖 Related Files

- `OTP_INTEGRATION_GUIDE.md` - Detailed technical docs
- `OTP_SETUP_QUICK_REFERENCE.md` - Quick setup guide  
- `OTP_IMPLEMENTATION_SUMMARY.md` - Implementation overview
- `src/services/otpService.ts` - Source code
- `.env.local.example` - Configuration template

---

**Testing Guide - Last Updated:** April 14, 2026

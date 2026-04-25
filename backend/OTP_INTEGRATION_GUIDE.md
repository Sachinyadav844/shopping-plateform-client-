# OTP & Phone Login Integration Guide

## Overview
This document explains how to set up the OTP (One-Time Password) system for phone-based login with SMS integration.

## SMS Provider Setup Options

### Option 1: Fast2SMS (Recommended for India)

**Pros:**
- Excellent for Indian numbers
- Cost-effective
- Simple API
- Good support

**Setup Steps:**

1. Sign up at https://www.fast2sms.com/
2. After registration, go to Dashboard → API Keys
3. Copy your Auth Key
4. Create/update `.env.local`:
```
VITE_SMS_PROVIDER=fast2sms
VITE_SMS_API_KEY=your_fast2sms_auth_key
```

5. Add to your `.env.production`:
```
VITE_SMS_PROVIDER=fast2sms
VITE_SMS_API_KEY=your_production_key
```

**API Endpoint:** https://www.fast2sms.com/dev/bulkV2
**Rate Limits:** Varies by plan (typically 100-1000 SMS/day free tier)

---

### Option 2: Twilio

**Pros:**
- Global coverage
- Excellent documentation
- More features (calls, WhatsApp, etc.)
- Great for production

**Setup Steps:**

1. Sign up at https://www.twilio.com/
2. Get your Account SID and Auth Token from Console
3. Purchase a Twilio phone number
4. Create `.env.local`:
```
VITE_SMS_PROVIDER=twilio
VITE_SMS_ACCOUNT_SID=your_account_sid
VITE_SMS_AUTH_TOKEN=your_auth_token
VITE_SMS_FROM_NUMBER=+1234567890
```

5. Create a backend endpoint `/api/send-sms` that uses Twilio Node.js SDK:
```javascript
const twilio = require('twilio');
const client = twilio(accountSid, authToken);

app.post('/api/send-sms', async (req, res) => {
  try {
    await client.messages.create({
      body: req.body.message,
      from: process.env.TWILIO_PHONE_NUMBER,
      to: req.body.phone
    });
    res.json({ success: true });
  } catch (error) {
    res.json({ success: false, error: error.message });
  }
});
```

---

### Option 3: MSG91

**Pros:**
- Indian SMS provider
- Good rates
- Multiple channels (SMS, DLT)

**Setup Steps:**

1. Sign up at https://www.msg91.com/
2. Get API Key from Settings → API
3. Create `.env.local`:
```
VITE_SMS_PROVIDER=msg91
VITE_SMS_API_KEY=your_msg91_key
```

---

## Database Setup

The OTP system uses a `phone_otp` table in Supabase. Run the migration:

```bash
# The migration file is located at:
# supabase/migrations/20260414_create_otp_table.sql

# Apply it via Supabase CLI:
npx supabase db push
```

Or manually execute the SQL in Supabase SQL Editor.

**Table Structure:**
```
- id: UUID (Primary Key)
- phone_number: VARCHAR(20)
- otp_code: VARCHAR(6) - Must be 6 digits
- created_at: TIMESTAMP
- expires_at: TIMESTAMP - Default 5 minutes
- verified_at: TIMESTAMP
- attempt_count: INT - Max 5 attempts
- is_verified: BOOLEAN
- session_id: VARCHAR(100) - Unique per OTP
```

**Features:**
- Rate limiting (1 OTP per 30 seconds per phone)
- Expiry after 5 minutes
- Max 5 verification attempts
- Automatic cleanup of old records

---

## OTP Service Functions

### `generateAndSendOTP(phoneNumber: string)`

Generates and sends OTP to the specified phone number.

**Parameters:**
- `phoneNumber`: Phone number (supports +91, 91, or plain 10 digits)

**Returns:**
```typescript
{
  success: boolean,
  message: string,
  sessionId?: string,
  retryAfter?: number
}
```

**Example:**
```typescript
import { generateAndSendOTP } from '@/services/otpService';

const result = await generateAndSendOTP('9876543210');
if (result.success) {
  console.log('OTP sent! Session:', result.sessionId);
} else {
  console.error('Error:', result.message);
  // Handle rate limiting
  if (result.retryAfter) {
    console.log(`Retry after ${result.retryAfter} seconds`);
  }
}
```

---

### `verifyOTPCode(phoneNumber: string, otpCode: string)`

Verifies the OTP code entered by the user.

**Parameters:**
- `phoneNumber`: Original phone number
- `otpCode`: 6-digit OTP entered by user

**Returns:**
```typescript
{
  success: boolean,
  message: string,
  sessionId?: string
}
```

**Example:**
```typescript
import { verifyOTPCode } from '@/services/otpService';

const result = await verifyOTPCode('9876543210', '123456');
if (result.success) {
  console.log('OTP verified! Session:', result.sessionId);
  // Proceed with login
} else {
  console.error('Invalid OTP:', result.message);
}
```

---

### `isValidIndianPhoneNumber(phone: string)`

Validates if the phone number is a valid Indian number.

**Parameters:**
- `phone`: Phone number (with or without +91)

**Returns:** `boolean`

**Validation Rules:**
- Must be 10-12 digits
- First digit after country code must be 6-9
- Supports +91, 91, or plain 10-digit format

**Examples:**
```typescript
isValidIndianPhoneNumber('9876543210') // true
isValidIndianPhoneNumber('+919876543210') // true
isValidIndianPhoneNumber('+91 98765 43210') // true
isValidIndianPhoneNumber('1234567890') // false (starts with 1)
```

---

## Security Considerations

### 1. OTP Best Practices
✓ OTPs expire after 5 minutes
✓ Maximum 5 verification attempts per request
✓ Rate limiting: 1 OTP per 30 seconds
✓ OTPs are 6 random digits
✓ Stored securely in database with timestamps

### 2. API Key Protection
- Never commit `.env` files to git
- Use environment variables for all API keys
- In production, use secrets manager (AWS Secrets Manager, Vercel Secrets, etc.)
- Rotate API keys regularly

### 3. SMS Security
- Messages are sent directly from provider's infrastructure
- Not stored in application logs
- Phone numbers validated before sending

### 4. Session Management
- Each verified OTP generates a unique `sessionId`
- Session ID used for temporary authentication
- Phone-based users stored securely in session storage

---

## Testing

### Development Testing (Without SMS)

If you don't have an SMS provider configured:
1. OTP service logs to console: `[SMS TEST] Sending OTP to [number]`
2. Check browser console for the generated OTP
3. Use that OTP to verify locally

**Example Flow:**
```
Console shows: [SMS TEST] Sending OTP to +919876543210
Generated OTP internally (e.g., 123456)
Use "123456" in the UI to verify
```

### Manual Testing Checklist

- [ ] Valid Indian phone number accepted
- [ ] Invalid numbers rejected with clear error
- [ ] Rate limiting message shows after 60 seconds
- [ ] OTP expires after 5 minutes
- [ ] Max 5 attempts enforced
- [ ] Resend button disabled during countdown
- [ ] UI shows success message after verification
- [ ] User can change number before verifying
- [ ] Phone login redirects to account page after verification

---

## Troubleshooting

### "Unable to get SMS provider" Error

**Causes:**
1. `VITE_SMS_API_KEY` not set in `.env.local`
2. Wrong SMS provider specified

**Solution:**
```bash
# Create .env.local in project root
VITE_SMS_PROVIDER=fast2sms
VITE_SMS_API_KEY=your_actual_key
```

Restart dev server: `npm run dev`

---

### OTP Not Received

**Checklist:**
1. Phone number is valid Indian number
2. SMS provider account has active credits/balance
3. Phone number not in provider's blacklist
4. Check SMS logs in provider dashboard
5. Verify phone hasn't exceeded rate limit (60 seconds)

---

### "Invalid OTP" Error

**Causes:**
1. Typo in entered OTP
2. OTP expired (more than 5 minutes)
3. Wrong phone number for verification
4. Max 5 attempts exceeded

**Solution:**
- Request new OTP using "Resend OTP" button
- Wait 60 seconds before resending

---

## Production Deployment

### Environment Variables for Vercel/Netlify

```
VITE_SMS_PROVIDER=fast2sms
VITE_SMS_API_KEY=[your-production-key]
```

### Database

Ensure Supabase migrations are applied in production:
```bash
# Using Supabase CLI
supabase db push --linked

# Or manually run in Supabase Dashboard:
# SQL Editor → Copy migration SQL → Execute
```

### Monitoring

1. Monitor SMS delivery rates in provider dashboard
2. Set up alerts for high failure rates
3. Track OTP request volumes
4. Monitor rate limiting impacts

---

## File Locations

- **OTP Service:** `src/services/otpService.ts`
- **AuthContext:** `src/context/AuthContext.tsx`
- **Login Page:** `src/pages/Login.tsx`
- **Database Migration:** `supabase/migrations/20260414_create_otp_table.sql`
- **Environment Config:** `.env.local` (local testing)

---

## Support & Updates

For issues or to add new SMS providers:
1. Check error messages in browser console
2. Review Supabase logs in dashboard
3. Check SMS provider's API documentation
4. Verify database migration applied

---

**Last Updated:** April 14, 2026
**Version:** 1.0.0

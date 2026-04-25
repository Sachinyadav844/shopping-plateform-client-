# OTP System Configuration Reference

## Environment Variables

### Required Variables

```env
# SMS Provider Selection
VITE_SMS_PROVIDER=fast2sms|twilio|msg91
```

### SMS Provider API Keys

#### Fast2SMS
```env
VITE_SMS_PROVIDER=fast2sms
VITE_SMS_API_KEY=your_fast2sms_auth_key
```
[Get Auth Key](https://www.fast2sms.com/dashboard/api)

#### Twilio
```env
VITE_SMS_PROVIDER=twilio
VITE_SMS_ACCOUNT_SID=AC...
VITE_SMS_AUTH_TOKEN=your_token_here
VITE_SMS_FROM_NUMBER=+1234567890
```
[Get Credentials](https://www.twilio.com/console)

#### MSG91
```env
VITE_SMS_PROVIDER=msg91
VITE_SMS_API_KEY=your_msg91_key
```
[Get API Key](https://www.msg91.com/settings/api)

---

## OTP Settings (Optional Overrides)

```env
# OTP Expiry Time (minutes)
# Default: 5
OTP_EXPIRY_MINUTES=5

# Maximum Verification Attempts
# Default: 5
OTP_MAX_ATTEMPTS=5

# Rate Limiting (seconds between OTP requests)
# Default: 30
OTP_RATE_LIMIT_SECONDS=30

# Rate Limiting for Verification Attempts (seconds)
# Default: 60
OTP_VERIFY_RATE_LIMIT_SECONDS=60
```

---

## Database Configuration

### Connection String
Add to `.env.local` for local Supabase testing:
```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your_anon_key
```

Get from: [Supabase Dashboard](https://supabase.com/dashboard/settings/api)

---

## SMS Provider Selection Guide

### Fast2SMS (Recommended for India)
**Best For:** Indian-focused businesses, cost-sensitive projects

**Pros:**
- ✅ India-specific optimization
- ✅ Cheapest option
- ✅ No setup required
- ✅ Instant activation
- ✅ Simple authentication

**Cons:**
- ❌ Limited to India
- ❌ SMS delivery varies by carrier

**Configuration:**
```env
VITE_SMS_PROVIDER=fast2sms
VITE_SMS_API_KEY=<auth_key_from_dashboard>
```

**Testing:**
1. Create account at https://www.fast2sms.com
2. Go to Dashboard → API
3. Copy AuthKey
4. Add to `.env.local`
5. Restart server

---

### Twilio (Global Coverage)
**Best For:** International applications, feature-rich solutions

**Pros:**
- ✅ Global SMS delivery
- ✅ Multiple channels (SMS, WhatsApp, Voice)
- ✅ Excellent documentation
- ✅ Production-grade reliability
- ✅ Analytics dashboard

**Cons:**
- ❌ More expensive
- ❌ Requires backend integration
- ❌ Longer setup

**Configuration:**
```env
VITE_SMS_PROVIDER=twilio
VITE_SMS_ACCOUNT_SID=<account_sid>
VITE_SMS_AUTH_TOKEN=<auth_token>
VITE_SMS_FROM_NUMBER=+1234567890
```

**Testing:**
1. Create account at https://www.twilio.com
2. Go to Console
3. Get Account SID & Auth Token
4. Buy a Twilio phone number
5. Create `/api/send-sms` endpoint (backend)
6. Add credentials to `.env.local`

---

### MSG91 (Indian Alternative)
**Best For:** India-specific + DLT compliance needs

**Pros:**
- ✅ Indian provider
- ✅ DLT verification support
- ✅ Good rates
- ✅ Multiple channels

**Cons:**
- ❌ Limited to India
- ❌ More setup required

**Configuration:**
```env
VITE_SMS_PROVIDER=msg91
VITE_SMS_API_KEY=<msg91_key>
```

---

## Local Testing Without SMS Provider

```env
# Leave VITE_SMS_API_KEY empty/commented out
# System will log OTPs to console instead
```

**Console Output:**
```
[SMS TEST] Sending OTP to +919876543210
```

---

## Environment by Stage

### Development (.env.local)
```env
# Use test provider or no API key
VITE_SMS_PROVIDER=fast2sms
VITE_SMS_API_KEY=dev_test_key_for_1000_sms_free_plan

# Use local Supabase
VITE_SUPABASE_URL=http://localhost:54321
VITE_SUPABASE_ANON_KEY=local_key
```

### Staging (.env.staging)
```env
# Use staging SMS provider account
VITE_SMS_PROVIDER=fast2sms
VITE_SMS_API_KEY=staging_key_from_dev_account

# Use staging Supabase project
VITE_SUPABASE_URL=https://staging-project.supabase.co
VITE_SUPABASE_ANON_KEY=staging_key
```

### Production (.env.production)
```env
# Use production SMS provider account
VITE_SMS_PROVIDER=fast2sms
VITE_SMS_API_KEY=production_key_from_production_account

# Use production Supabase project
VITE_SUPABASE_URL=https://production-project.supabase.co
VITE_SUPABASE_ANON_KEY=production_key

# Optional: Enable additional logging
OTP_DEBUG=false
```

---

## Secrets Management

### For Vercel Deployment
1. Go to Project Settings → Environment Variables
2. Add each variable for each environment:
   - Development
   - Preview
   - Production

### For Netlify Deployment
1. Go to Site Settings → Build & Deploy → Environment
2. Add each variable for each context:
   - Development
   - Deploy Preview
   - Production

### For Self-Hosted
1. Use `.env.local` (git-ignored)
2. Use `.env.production` (for production builds)
3. Never commit keys to repository

---

## Validation Rules

### Phone Number Validation
```
Format: +919876543210, +91 98765 43210, or 9876543210
Requirements:
- Must be valid Indian number
- First digit after country code: 6-9
- Total: 10 digits
- Spaces and dashes are stripped
```

### OTP Validation
```
Format: Exactly 6 numeric characters
- 000000 to 999999 (valid)
- 12345 (invalid - 5 digits)
- 1234567 (invalid - 7 digits)
- abcdef (invalid - not numeric)
- 12 34 56 (invalid - contains spaces)
```

---

## Database Schema

### phone_otp Table
```sql
CREATE TABLE phone_otp (
  id UUID PRIMARY KEY,
  phone_number VARCHAR(20) NOT NULL,
  otp_code VARCHAR(6) NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  expires_at TIMESTAMP DEFAULT NOW() + INTERVAL '5 minutes',
  verified_at TIMESTAMP NULL,
  attempt_count INT DEFAULT 0,
  max_attempts INT DEFAULT 5,
  is_verified BOOLEAN DEFAULT FALSE,
  session_id VARCHAR(100) UNIQUE
)
```

### Indexes
```sql
CREATE INDEX idx_phone_otp_phone ON phone_otp(phone_number);
CREATE INDEX idx_phone_otp_expires ON phone_otp(expires_at);
CREATE INDEX idx_phone_otp_session ON phone_otp(session_id);
```

---

## API Endpoints (Future)

### For Backend Integration

#### Send OTP
```
POST /api/otp/send
Body: {
  phone: "+919876543210"
}
Response: {
  success: boolean,
  message: string,
  sessionId: string,
  retryAfter: number (seconds)
}
```

#### Verify OTP
```
POST /api/otp/verify
Body: {
  phone: "+919876543210",
  code: "123456"
}
Response: {
  success: boolean,
  message: string,
  sessionId: string,
  userId: string
}
```

---

## Rate Limiting Configuration

### OTP Request Rate Limit
```
Interval: 30 seconds
Max Requests: 1 per interval per phone
Action: Reject with "Too many requests" message
```

### Verification Attempt Rate Limit  
```
Interval: Per OTP request
Max Attempts: 5
Action: After 5 failures, request new OTP
```

### Resend Rate Limit (UI)
```
Cooldown: 60 seconds
Display: Countdown timer
Action: Resend button disabled during cooldown
```

---

## Error Messages

### User-Facing Errors
```
"Please enter a valid Indian phone number"
"Too many requests. Wait 60 seconds before requesting new OTP"
"OTP sent to +919876543210"
"Enter the 6-digit OTP sent to your phone"
"Invalid OTP or request expired"
"Maximum OTP attempts exceeded"
```

### Developer Errors (Console)
```
"SMS API key not configured"
"Invalid SMS provider"
"OTP generation failed"
"Supabase connection error"
```

---

## Monitoring & Logging

### Key Metrics to Monitor
- OTP generation success rate
- SMS delivery success rate
- Average OTP verification time
- Failure reasons distribution
- Rate limit hit frequency

### Alerts to Configure
- SMS provider rate limit exceeded
- SMS delivery failure > 5%
- OTP verification success < 80%
- Database connection issues

---

## Troubleshooting Configuration

### OTP Not Sending?
1. ✓ Check `VITE_SMS_API_KEY` in `.env.local`
2. ✓ Verify SMS provider account is active
3. ✓ Check provider account balance/credits
4. ✓ Verify phone number is valid Indian number
5. ✓ Check browser console for error messages

### "Invalid Configuration"?
1. ✓ Ensure `VITE_SMS_PROVIDER` is valid
2. ✓ Check for typos in variable names
3. ✓ Restart dev server after changing `.env.local`
4. ✓ Clear browser cache (Ctrl+Shift+Delete)

### Database Errors?
1. ✓ Verify Supabase connection
2. ✓ Check if migration was applied
3. ✓ Verify RLS policies are enabled
4. ✓ Check database logs in Supabase dashboard

---

## File Locations

| File | Purpose |
|------|---------|
| `.env.local` | Local environment variables (git-ignored) |
| `.env.local.example` | Template for environment variables |
| `.env.production` | Production environment variables |
| `src/services/otpService.ts` | OTP service configuration |
| `src/context/AuthContext.tsx` | Auth provider configuration |
| `supabase/migrations/20260414_create_otp_table.sql` | Database schema |

---

## Version History

| Version | Date | Changes |
|---------|------|---------|
| 1.0.0 | Apr 14, 2026 | Initial release with Fast2SMS, Twilio, MSG91 support |

---

**Configuration Reference - Last Updated:** April 14, 2026

# OTP Phone Login - Quick Setup Guide

## 🚀 5-Minute Setup

### Step 1: Choose SMS Provider
Pick ONE:
- **Fast2SMS** (Best for India) → https://www.fast2sms.com
- **Twilio** (Global) → https://www.twilio.com
- **MSG91** (Indian) → https://www.msg91.com

### Step 2: Get API Key
- Sign up on provider website
- Copy your API Key from dashboard

### Step 3: Add Environment Variable
Create `.env.local` in project root:
```
VITE_SMS_PROVIDER=fast2sms
VITE_SMS_API_KEY=your_actual_key_here
```

### Step 4: Restart Dev Server
```bash
npm run dev
```

### Step 5: Apply Database Migration
```bash
npx supabase db push
```

Or manually in Supabase Dashboard → SQL Editor:
- Open: `supabase/migrations/20260414_create_otp_table.sql`
- Copy all SQL
- Paste in SQL Editor
- Execute

---

## ✅ Test the System

1. Go to http://localhost:8081/login
2. Click "Phone" tab
3. Enter any valid Indian phone number (e.g., 9876543210)
4. Click "Send OTP"
5. Check console for OTP (if SMS not configured)
6. Enter OTP and click "Verify & Sign In"

---

## 🔑 SMS Providers - Quick Links

| Provider | URL | Pros |
|----------|-----|------|
| Fast2SMS | https://www.fast2sms.com | India-focused, Cheap, Easy |
| Twilio | https://www.twilio.com | Global, Feature-rich |
| MSG91 | https://www.msg91.com | Local, DLT support |

---

## 🆘 Troubleshooting

### OTP Not Sending?
1. Check `.env.local` exists and has correct key
2. Restart dev server
3. Check browser console for errors
4. Verify SMS provider account has balance

### "SMS provider error"?
- Environment variable not set
- Invalid API key
- SMS provider account inactive
- Rate limit exceeded (wait 60 seconds)

### OTP Expired?
- Default expiry: 5 minutes
- Request new OTP using "Resend" button
- Wait 60 seconds between requests

---

## 📱 Testing Without SMS

If you don't have SMS provider configured:
1. Open browser DevTools (F12)
2. Go to Console tab
3. Try sending OTP
4. You'll see: `[SMS TEST] Sending OTP to +919876543210`
5. OTP is logged in console
6. Use that OTP to verify

---

## 🔒 Security Features

✅ 6-digit random OTP  
✅ 5-minute expiry  
✅ Max 5 verification attempts  
✅ 60-second rate limiting (1 OTP per 60 sec)  
✅ Secure database storage  
✅ Session-based verification  

---

## 📝 Validation Rules

### Phone Number
- Must be valid Indian number
- 10 digits starting with 6-9
- Supports: `9876543210`, `+919876543210`, `+91 98765 43210`

### OTP Entry
- 6 digits only
- Numbers only (0-9)
- Must be verified within 5 minutes

---

## 🗂️ Key Files

| File | Purpose |
|------|---------|
| `src/services/otpService.ts` | OTP logic & SMS sending |
| `src/context/AuthContext.tsx` | Phone auth integration |
| `src/pages/Login.tsx` | UI for phone login |
| `supabase/migrations/20260414_create_otp_table.sql` | Database schema |
| `OTP_INTEGRATION_GUIDE.md` | Full documentation |

---

## 🎯 User Flow

```
Login Page
    ↓
Select "Phone" Tab
    ↓
Enter Phone Number
    ↓
Click "Send OTP"
    ↓ [Rate Limit Check: 60s]
    ↓
Supabase generates OTP
    ↓
SMS sent to phone
    ↓
User sees "OTP Sent" message
    ↓
Enter 6-digit code
    ↓ [Expiry Check: 5 min]
    ↓ [Attempt Check: Max 5]
    ↓
Click "Verify & Sign In"
    ↓
OTP verified ✓
    ↓
User logged in → Redirected to /account
```

---

## 💡 Production Checklist

- [ ] SMS API key stored in secrets manager
- [ ] Database migration applied
- [ ] `.env.local.example` committed to git (WITHOUT keys)
- [ ] SMS provider account funded
- [ ] Phone login tested with real number
- [ ] Error messages user-friendly
- [ ] Rate limiting tested
- [ ] OTP expiry tested
- [ ] Resend functionality working
- [ ] All UI responsive on mobile

---

## 📞 Support Resources

- **Fast2SMS Help:** https://www.fast2sms.com/support
- **Twilio Docs:** https://www.twilio.com/docs
- **MSG91 Docs:** https://www.msg91.com/support/api
- **Supabase Docs:** https://supabase.com/docs

---

**Last Updated:** April 14, 2026  
**Status:** Production Ready

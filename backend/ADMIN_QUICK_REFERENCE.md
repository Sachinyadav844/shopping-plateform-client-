# Admin Quick Reference Card

## Login Credentials
```
Email:    shreejiclothing720@gmail.com
Password: PankajJiiShreeJii@2026#720
```

## Login URL
- **Local:** http://localhost:8081/admin
- **Production:** https://shreejiclothing.com/admin

## Password Security Requirements
✅ Minimum 12 characters
✅ At least one UPPERCASE letter
✅ At least one lowercase letter
✅ At least one number (0-9)
✅ At least one special character (!@#$%^&*)

Example strong password:
```
PankajJiiShreeJii@2026#720
^        ^    ^    ^ ^^^^
Upper  Lower  Spec Num
```

## Admin Dashboard Features

| Feature | Access | Status |
|---------|--------|--------|
| Product Management | Create, Edit, Delete | ✅ Full |
| Order Management | View, Update Status | ✅ Full |
| User Management | View, Edit Roles | ✅ Full |
| Coupon Management | Create, View, Delete | ✅ Full |
| Review Moderation | View, Approve, Delete | ✅ Full |
| Store Settings | Configure Options | ✅ Full |
| Analytics | View Metrics | ✅ Full |

## Session Security

| Feature | Status | Duration |
|---------|--------|----------|
| Session Timeout | ✅ Enabled | 30 minutes |
| Auto Logout | ✅ Enabled | On timeout |
| Failed Login Lock | ✅ Enabled | After 5 attempts |
| Lock Duration | 15 minutes | - |

## First Login Checklist

After first successful login:

- [ ] Verify you can access all admin features
- [ ] Check that products display correctly
- [ ] Test order management functionality
- [ ] Verify user and role management works
- [ ] Confirm promotional features are active
- [ ] Test logout and re-login

## Security Practices

### DO ✅
- Use strong, unique administrator password
- Log out when leaving workstation
- Use HTTPS only (production)
- Report suspicious activity immediately
- Change password every 90 days
- Use VPN for remote access
- Keep credentials secure

### DON'T ❌
- Share login credentials with anyone
- Use same password on multiple sites
- Login from untrusted networks
- Leave admin panel open unattended
- Store password in plain text
- Click suspicious links in emails
- Use admin account for testing

## Common Actions

### Add New Product
1. Login to admin dashboard
2. Go to `Products` → `Add Product`
3. Fill in details (name, price, images, description)
4. Set category and tags
5. Click `Save`

### View Orders
1. Login to admin dashboard
2. Go to `Orders`
3. Filter by date, status, or customer
4. Click order ID to view details

### Manage Users
1. Login to admin dashboard
2. Go to `Users`
3. View user list with roles
4. Click user to edit or change role

### Create Coupon
1. Login to admin dashboard
2. Go to `Coupons` → `Create`
3. Enter coupon code and discount percentage
4. Set expiration date
5. Click `Create`

## Emergency Contacts

### Password Reset
- If you forget your password, click "Reset Password" on login page
- Follow email instructions to reset

### Account Locked
- Account locks after 5 failed attempts in 15 minutes
- Wait 15 minutes and try again
- Clear browser cache if issues persist

### Technical Support
- Contact: shreejiclothing720@gmail.com
- Check system status and logs in admin dashboard
- Review error messages carefully

## Keyboard Shortcuts

| Action | Shortcut |
|--------|----------|
| Show/Hide Password | Click eye icon or Tab+Space |
| Logout | Ctrl+L or Profile Menu → Logout |
| Go to Dashboard | Click logo or Home icon |
| Search | Ctrl+K or search bar |

## Two-Factor Authentication (Future)

When 2FA is enabled:
1. Enter email and password
2. Enter 6-digit code from authenticator app
3. Check "Remember this device" (optional)
4. Click "Verify"

**Recommended 2FA Apps:**
- Google Authenticator
- Authy
- Microsoft Authenticator

## Profile Management

### Update Profile
1. Click profile icon (top right)
2. Select "Edit Profile"
3. Update information
4. Click "Save"

### Change Password
1. Click profile icon (top right)
2. Select "Change Password"
3. Enter current password
4. Enter new password (meets requirements)
5. Click "Update"

### View Recent Activity
1. Click profile icon (top right)
2. Select "Activity Log"
3. Review recent login attempts and actions

## Frequently Asked Questions

**Q: How long can I stay logged in?**
A: 30 minutes of inactivity. After that, you'll be logged out for security.

**Q: Can I use the same password on multiple sites?**
A: No. Always use unique passwords for each account.

**Q: What if I see unfamiliar activity?**
A: Immediately change your password and contact support.

**Q: Is there a backup admin account?**
A: No. This is the primary admin account. Backup accounts can be created by support.

**Q: Can I delete my own admin account?**
A: No. Only contact support to modify admin access.

**Q: How do I create additional admin users?**
A: Contact support with the new user's email. They will handle role assignment.

## Support Documentation

- Full Setup Guide: `ADMIN_SETUP.md`
- Security Implementation: `ADMIN_SECURITY_IMPLEMENTATION.md`
- Password Validator: `src/lib/passwordValidator.ts`
- Auth Service: `src/services/authService.ts`

## Important Reminders

⚠️ **CRITICAL:**
- Never share admin credentials verbally or via unencrypted channels
- Always use HTTPS on production
- Report security concerns immediately
- Maintain strong password discipline
- Log out after each session
- Don't use public WiFi for admin access

---

**Last Updated:** April 14, 2026
**Version:** 1.0
**Status:** Active ✅

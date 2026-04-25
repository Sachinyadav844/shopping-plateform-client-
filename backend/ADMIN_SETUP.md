# Admin Account Setup Guide

## Overview
This guide explains how to create and configure the admin account for Shree Ji Clothing's system.

## Admin Credentials
- **Email:** `shreejiclothing720@gmail.com`
- **Password:** `PankajJiiShreeJii@2026#720`
- **Password Requirements:**
  - Minimum 12 characters
  - Contains uppercase letters
  - Contains lowercase letters
  - Contains numbers
  - Contains special characters (@, #, &, etc.)

## Admin Account Setup Instructions

### Method 1: Using Supabase Dashboard (Recommended)

1. **Go to Supabase Dashboard**
   - Navigate to your project at https://app.supabase.com
   
2. **Create Auth User**
   - Go to `Authentication` > `Users`
   - Click `Add User`
   - Email: `shreejiclothing720@gmail.com`
   - Password: `PankajJiiShreeJii@2026#720`
   - Click `Save`

3. **Assign Admin Role**
   - Go to `SQL Editor`
   - Copy and paste the following query:
   ```sql
   INSERT INTO public.user_roles (user_id, role)
   VALUES (
     (SELECT id FROM auth.users WHERE email = 'shreejiclothing720@gmail.com'),
     'admin'
   )
   ON CONFLICT (user_id, role) DO NOTHING;
   ```
   - Click `Run`

4. **Verify Admin Role**
   - Query to verify:
   ```sql
   SELECT ur.role FROM public.user_roles ur
   JOIN auth.users u ON ur.user_id = u.id
   WHERE u.email = 'shreejiclothing720@gmail.com';
   ```

### Method 2: Using Supabase CLI

```bash
# Set your Supabase URL and API key
export SUPABASE_URL="your_supabase_url"
export SUPABASE_SERVICE_ROLE_KEY="your_service_role_key"

# Create user (requires service role)
curl -X POST https://$SUPABASE_URL/auth/v1/admin/users \
  -H "Authorization: Bearer $SUPABASE_SERVICE_ROLE_KEY" \
  -H "Content-Type: application/json" \
  -d "{
    \"email\": \"shreejiclothing720@gmail.com\",
    \"password\": \"PankajJiiShreeJii@2026#720\",
    \"user_metadata\": {
      \"full_name\": \"Admin User\",
      \"role\": \"admin\"
    }
  }"

# Then assign role using the function
supabase sql < supabase/migrations/20260414_create_admin_account.sql
```

## Admin Dashboard Access

1. **Login at Admin Panel**
   - Navigate to: `http://localhost:8081/admin` or your production URL
   - Email: `shreejiclothing720@gmail.com`
   - Password: `PankajJiiShreeJii@2026#720`

2. **Available Admin Features** (with admin role):
   - ✅ Dashboard - View analytics and metrics
   - ✅ Products - Create, edit, delete products
   - ✅ Orders - View and manage orders
   - ✅ Users - Manage user accounts and roles
   - ✅ Coupons - Create and manage promotional codes
   - ✅ Settings - Configure system settings
   - ✅ Reviews - Moderate product reviews

## Security Features Implemented

### 1. Authentication
- ✅ Secure password requirements (min 12 chars, mixed case, numbers, special chars)
- ✅ Supabase Auth with session management
- ✅ Persistent sessions with auto-refresh tokens
- ✅ Email verification (optional, can be enabled)

### 2. Authorization
- ✅ Role-based access control (RBAC) with app_role enum
- ✅ AdminGuard component protects admin routes
- ✅ Database-level RLS (Row Level Security) policies
- ✅ Backend functions use SECURITY DEFINER for safe role checking

### 3. Password Security
- ✅ Passwords hashed by Supabase Auth (bcrypt with salt)
- ✅ No plain-text passwords stored
- ✅ Password reset functionality available
- ✅ Support for OTP-based login

### 4. Session Security
- ✅ JWT tokens with expiration
- ✅ Auto-refresh tokens enabled
- ✅ Session stored securely in localStorage
- ✅ HTTPS recommended for production

## Admin Features & Permissions

### Product Management
- Add new products with images, descriptions, and pricing
- Edit existing product details
- Manage inventory
- Set product categories and tags
- Delete products
- Upload product images

### Order Management
- View all customer orders
- Update order status
- Track shipments
- Generate invoices
- Handle refunds

### User Management
- View all registered users
- Edit user information
- Assign roles (admin, moderator, user)
- Deactivate accounts
- View user activity logs

### Settings
- Store configuration
- Shipping settings
- Payment gateway configuration
- Email notification settings
- Tax configuration

### Coupons & Promotions
- Create discount codes
- Set expiration dates
- Limit usage
- Track coupon usage

### Reviews & Ratings
- Moderate product reviews
- Block inappropriate reviews
- Respond to customer reviews
- View analytics on reviews

## Best Practices

### Password Management
- [ ] Change the initial password after first login
- [ ] Store secure password in password manager
- [ ] Enable two-factor authentication (2FA) if available
- [ ] Regularly update password (every 90 days recommended)

### Access Control
- [ ] Create separate admin accounts for each team member
- [ ] Use different roles (admin, moderator) based on responsibility
- [ ] Remove admin access when team members leave
- [ ] Audit admin action logs regularly

### Session Management
- [ ] Don't share login credentials
- [ ] Log out from admin panel when not in use
- [ ] Clear browser cache and cookies regularly
- [ ] Use VPN/secure network for admin access

### Data Protection
- [ ] Enable HTTPS on production
- [ ] Regularly backup Supabase database
- [ ] Monitor unauthorized access attempts
- [ ] Enable Supabase security features (audit logs)

## Troubleshooting

### Admin Login Not Working
1. Verify email is correctly spelled: `shreejiclothing720@gmail.com`
2. Check password is exactly: `PankajJiiShreeJii@2026#720`
3. Verify user exists in Supabase Dashboard > Authentication > Users
4. Clear browser cache and try again

### Admin Role Not Assigned
1. Verify user exists in auth.users table
2. Run the role assignment query again:
```sql
INSERT INTO public.user_roles (user_id, role)
VALUES (
  (SELECT id FROM auth.users WHERE email = 'shreejiclothing720@gmail.com'),
  'admin'
)
ON CONFLICT (user_id, role) DO NOTHING;
```
3. Check that user_roles table has the record:
```sql
SELECT * FROM public.user_roles 
WHERE role = 'admin';
```

### "Access Denied" After Login
1. The admin role wasn't properly assigned
2. Check the user_roles table query above
3. Wait a few seconds and refresh the page (role update delay)
4. Clear localStorage and log in again

## Security Incident Response

If you suspect unauthorized access:
1. **Immediately** change the admin password in Supabase
2. Check audit logs for suspicious activity
3. Review recent orders and user changes
4. Contact Supabase support if needed
5. Enable additional authentication methods (2FA)

## Additional Resources

- [Supabase Auth Documentation](https://supabase.com/docs/guides/auth)
- [Row Level Security (RLS)](https://supabase.com/docs/guides/auth/row-level-security)
- [Supabase Security Best Practices](https://supabase.com/docs/guides/security)
- [Password Security](https://owasp.org/www-community/attacks/Password_Attacks)

---

**Last Updated:** April 14, 2026
**Document Version:** 1.0

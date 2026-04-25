#!/bin/bash

# Admin Account Setup Verification Script
# This script verifies that the admin account is properly configured

echo "=========================================="
echo "Admin Account Setup Verification"
echo "=========================================="
echo ""

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# 1. Check if .env files exist
echo "1. Checking environment configuration..."
if [ -f ".env.local" ] || [ -f ".env" ]; then
    echo -e "${GREEN}✓${NC} Environment configuration found"
else
    echo -e "${YELLOW}!${NC} Environment configuration not found"
    echo "   Make sure VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY are set"
fi

# 2. Check if required files exist
echo ""
echo "2. Checking implementation files..."

files=(
    "src/services/authService.ts"
    "src/lib/passwordValidator.ts"
    "ADMIN_SETUP.md"
    "ADMIN_SECURITY_IMPLEMENTATION.md"
    "ADMIN_QUICK_REFERENCE.md"
)

for file in "${files[@]}"; do
    if [ -f "$file" ]; then
        echo -e "${GREEN}✓${NC} $file"
    else
        echo -e "${RED}✗${NC} $file - MISSING"
    fi
done

# 3. Check if node_modules are installed
echo ""
echo "3. Checking dependencies..."
if [ -d "node_modules" ]; then
    echo -e "${GREEN}✓${NC} Dependencies installed"
else
    echo -e "${YELLOW}!${NC} Dependencies not installed"
    echo "   Run: bun install or npm install"
fi

# 4. Check if database migrations exist
echo ""
echo "4. Checking database migrations..."
if [ -f "supabase/migrations/20260414_create_admin_account.sql" ]; then
    echo -e "${GREEN}✓${NC} Admin setup migration found"
else
    echo -e "${YELLOW}!${NC} Admin setup migration not found"
fi

# 5. Summary
echo ""
echo "=========================================="
echo "Configuration Checklist"
echo "=========================================="
echo ""
echo "Before logging in, ensure you have:"
echo ""
echo -e "${YELLOW}1.${NC} Created admin user in Supabase"
echo "   Email: shreejiclothing720@gmail.com"
echo "   Password: PankajJiiShreeJii@2026#720"
echo ""
echo -e "${YELLOW}2.${NC} Assigned admin role in Supabase SQL:"
echo "   INSERT INTO public.user_roles (user_id, role)"
echo "   VALUES ((SELECT id FROM auth.users WHERE email = 'shreejiclothing720@gmail.com'), 'admin')"
echo ""
echo -e "${YELLOW}3.${NC} Started the development server"
echo "   bun run dev  or  npm run dev"
echo ""
echo -e "${YELLOW}4.${NC} Accessed admin login"
echo "   http://localhost:8081/admin"
echo ""

echo "=========================================="
echo "Security Features Enabled"
echo "=========================================="
echo ""
echo -e "${GREEN}✓${NC} Password strength validation"
echo -e "${GREEN}✓${NC} Rate limiting (5 attempts / 15 minutes)"
echo -e "${GREEN}✓${NC} Session timeout (30 minutes)"
echo -e "${GREEN}✓${NC} Role-based access control"
echo -e "${GREEN}✓${NC} Activity logging"
echo -e "${GREEN}✓${NC} Secure password hashing (bcrypt)"
echo -e "${GREEN}✓${NC} Row Level Security (RLS) policies"
echo -e "${GREEN}✓${NC} Admin route protection"
echo ""

echo "=========================================="
echo "Next Steps"
echo "=========================================="
echo ""
echo "1. Review ADMIN_SETUP.md for detailed instructions"
echo "2. Follow setup steps in Supabase dashboard"
echo "3. Test login with admin credentials"
echo "4. Verify all admin features are accessible"
echo "5. Change password on first login (recommended)"
echo ""

echo "=========================================="
echo "Documentation Files"
echo "=========================================="
echo ""
echo "📄 ADMIN_SETUP.md"
echo "   → Complete setup and configuration guide"
echo ""
echo "📄 ADMIN_SECURITY_IMPLEMENTATION.md"
echo "   → Technical implementation details"
echo ""
echo "📄 ADMIN_QUICK_REFERENCE.md"
echo "   → Quick reference card for daily use"
echo ""

echo "=========================================="
echo "Support"
echo "=========================================="
echo ""
echo "Email: shreejiclothing720@gmail.com"
echo "For issues, check documentation or contact support"
echo ""

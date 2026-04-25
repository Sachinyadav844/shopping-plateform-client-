# Shree Ji Clothing - E-commerce Platform

A production-ready e-commerce web application for men's clothing, built with React, TypeScript, Vite, and Supabase.

## Project Structure

This project is split into two independent folders:

- `/frontend` - React-based user interface with Razorpay payment integration
- `/backend` - Express.js API server for payment processing and Supabase scripts

## Features

- User authentication with role-based access (admin/user)
- Product catalog with shopping cart
- Secure Razorpay payment gateway
- Admin panel for product and order management
- Responsive design with Tailwind CSS

## 🚀 Quick Start with Docker (Recommended)

Due to Windows Device Guard restrictions, use Docker for local development:

```bash
# Frontend + Backend
cd frontend
docker-compose up --build

# Or run separately:
docker build -t shreeji-frontend .
docker run -p 5173:5173 shreeji-frontend

cd ../backend
docker build -t shreeji-backend .
docker run -p 3001:3001 shreeji-backend
```

**Access:**
- Frontend: http://localhost:5173
- Backend API: http://localhost:3001

## 🖥️ Direct Run (If Device Guard Allows)

### Prerequisites
- Node.js v18+
- No Windows security restrictions

### Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

### Backend Setup
```bash
cd backend
npm install
node server.js
```

The backend API will start on `http://localhost:3001`

### Environment Variables

Copy `.env.local.example` to `.env.local` in both folders and fill in your actual values:

- Supabase URL and keys
- Razorpay API keys

## Admin Access

- Admin login: Use admin credentials to access `/admin`
- Role-based authentication ensures only admins can access admin features

## Payment Integration

- Razorpay payment gateway fully integrated
- Secure order creation and payment verification
- Automatic order status updates

## Deployment

1. Deploy frontend to Vercel/Netlify
2. Deploy backend to Railway/Render
3. Update environment variables in production
4. Configure CORS for production URLs
- Edit files directly within the Codespace and commit and push your changes once you're done.

## What technologies are used for this project?

This project is built with:

- Vite
- TypeScript
- React
- shadcn-ui
- Tailwind CSS

## How can I deploy this project?

Simply open [Lovable](https://lovable.dev/projects/REPLACE_WITH_PROJECT_ID) and click on Share -> Publish.

## Can I connect a custom domain to my Lovable project?

Yes, you can!

To connect a domain, navigate to Project > Settings > Domains and click Connect Domain.

Read more here: [Setting up a custom domain](https://docs.lovable.dev/features/custom-domain#custom-domain)

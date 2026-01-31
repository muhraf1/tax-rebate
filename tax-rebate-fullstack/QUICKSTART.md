# Quick Start Guide

## Prerequisites Checklist

- [ ] Node.js 18+ installed
- [ ] PostgreSQL installed and running
- [ ] Google Cloud account (for OAuth)
- [ ] Anthropic API account

## 5-Minute Setup

### Step 1: Install Dependencies (2 minutes)

```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### Step 2: Database Setup (1 minute)

```bash
cd backend
cp .env.example .env
# Edit .env with your database password
npm run init-db
```

### Step 3: Get API Keys (2 minutes)

1. **Google OAuth:**
   - Visit: https://console.cloud.google.com/
   - Create OAuth credentials
   - Add to backend/.env

2. **Anthropic API:**
   - Visit: https://console.anthropic.com/
   - Create API key
   - Add to backend/.env

### Step 4: Configure Environment

**backend/.env:**
```env
DB_PASSWORD=your_postgres_password
GOOGLE_CLIENT_ID=your_client_id
GOOGLE_CLIENT_SECRET=your_client_secret
ANTHROPIC_API_KEY=your_api_key
SESSION_SECRET=random_string_here
```

**frontend/.env:**
```env
REACT_APP_API_URL=http://localhost:5000
```

### Step 5: Run the App

```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend
cd frontend
npm run dev
```

Visit: http://localhost:3000

## Test the Application

1. Click "Continue with Google"
2. Login with your Google account
3. Upload a receipt image
4. Watch the AI extract data automatically
5. View your receipt in the dashboard

## Common Issues

**Database connection failed:**
```bash
sudo systemctl start postgresql
```

**OAuth error:**
- Check redirect URI is exactly: `http://localhost:5000/auth/google/callback`
- Verify origins include: `http://localhost:3000`

**OCR not working:**
- Verify Anthropic API key is valid
- Check you have API credits

## Next Steps

- Read the full README.md for detailed documentation
- Explore the Analytics tab
- Try exporting your data
- Customize the categories
- Deploy to production

## Need Help?

Check the troubleshooting section in README.md

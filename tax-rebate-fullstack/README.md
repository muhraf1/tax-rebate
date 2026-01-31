# Tax Rebate Manager - Full Stack Application

A comprehensive tax rebate management system with AI-powered OCR receipt scanning, Google OAuth authentication, and PostgreSQL database storage.

## Features

- ✅ **Google OAuth Authentication** - Secure user login and session management
- ✅ **AI-Powered OCR** - Automatic receipt scanning using Claude AI
- ✅ **Database Storage** - PostgreSQL database for persistent data storage
- ✅ **Receipt Management** - Upload, view, search, filter, and delete receipts
- ✅ **Tax Calculations** - Automatic tax deduction calculations by category
- ✅ **Analytics Dashboard** - Visual insights into spending patterns
- ✅ **Data Export** - Export all receipts as JSON for tax filing
- ✅ **Responsive Design** - Beautiful UI that works on all devices

## Tech Stack

### Backend
- Node.js + Express
- PostgreSQL database
- Passport.js (Google OAuth)
- Anthropic Claude API (OCR)
- Multer (file uploads)

### Frontend
- React 18
- Vite
- Lucide React (icons)
- Modern CSS (no framework needed)

## Prerequisites

Before you begin, ensure you have the following installed:
- Node.js (v18 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn

You'll also need:
- Google OAuth credentials
- Anthropic API key

## Setup Instructions

### 1. Clone and Install

```bash
# Navigate to the project directory
cd tax-rebate-fullstack

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 2. Set Up PostgreSQL Database

```bash
# Create PostgreSQL database (if not using init script)
psql -U postgres
CREATE DATABASE tax_rebate_db;
\q

# Or use the automated setup script
cd backend
npm run init-db
```

### 3. Configure Environment Variables

#### Backend (.env)
Create a `.env` file in the `backend` directory:

```env
# Server Configuration
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000

# Database Configuration
DB_USER=postgres
DB_HOST=localhost
DB_NAME=tax_rebate_db
DB_PASSWORD=your_database_password
DB_PORT=5432

# Google OAuth Configuration
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
GOOGLE_CALLBACK_URL=http://localhost:5000/auth/google/callback

# Session Secret (generate a random string)
SESSION_SECRET=your_random_secret_key_here

# Anthropic API Key
ANTHROPIC_API_KEY=your_anthropic_api_key
```

#### Frontend (.env)
Create a `.env` file in the `frontend` directory:

```env
REACT_APP_API_URL=http://localhost:5000
```

### 4. Set Up Google OAuth

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable the Google+ API
4. Go to "Credentials" → "Create Credentials" → "OAuth client ID"
5. Application type: Web application
6. Authorized JavaScript origins: `http://localhost:3000`
7. Authorized redirect URIs: `http://localhost:5000/auth/google/callback`
8. Copy the Client ID and Client Secret to your `.env` file

### 5. Get Anthropic API Key

1. Sign up at [Anthropic Console](https://console.anthropic.com/)
2. Navigate to API Keys
3. Create a new API key
4. Copy the key to your `.env` file

### 6. Initialize Database

```bash
cd backend
npm run init-db
```

This will create all necessary tables and indexes.

### 7. Run the Application

Open two terminal windows:

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

The application will be available at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

## Usage

### First Time Setup
1. Open http://localhost:3000 in your browser
2. Click "Continue with Google"
3. Authorize the application
4. You'll be redirected to the dashboard

### Uploading Receipts
1. Click "Upload Receipt" button
2. Select an image of your receipt
3. The AI will automatically extract:
   - Merchant name
   - Date
   - Total amount
   - Individual items
   - Tax amount
   - Payment method
   - Category
4. Receipt is saved to your account

### Managing Receipts
- **Search**: Use the search bar to find receipts by merchant or category
- **Filter**: Filter by category using the dropdown
- **View Details**: Click on any receipt card to see full details
- **Delete**: Open receipt details and click "Delete Receipt"
- **Export**: Click "Export" to download all receipts as JSON

### Analytics
- Click "Analytics" tab to view:
  - Spending by category
  - Monthly breakdown
  - Tax deductible amounts
  - Total statistics

## Database Schema

### Users Table
```sql
- id (PRIMARY KEY)
- google_id (UNIQUE)
- email (UNIQUE)
- name
- profile_picture
- created_at
- updated_at
```

### Receipts Table
```sql
- id (PRIMARY KEY)
- user_id (FOREIGN KEY → users.id)
- merchant_name
- date
- total_amount
- category
- items (JSONB)
- tax_amount
- payment_method
- tax_deductible
- image_data (base64)
- created_at
- updated_at
```

## API Endpoints

### Authentication
- `GET /auth/google` - Initiate Google OAuth
- `GET /auth/google/callback` - OAuth callback
- `POST /auth/logout` - Logout user
- `GET /auth/user` - Get current user

### Receipts
- `GET /api/receipts` - Get all user receipts (with filters)
- `POST /api/receipts` - Upload and process new receipt
- `GET /api/receipts/:id` - Get single receipt
- `PUT /api/receipts/:id` - Update receipt
- `DELETE /api/receipts/:id` - Delete receipt

### Analytics
- `GET /api/analytics` - Get spending analytics

### Export
- `GET /api/export` - Export all receipts as JSON

## Production Deployment

### Environment Variables for Production

Update your `.env` files for production:

```env
NODE_ENV=production
FRONTEND_URL=https://your-domain.com
GOOGLE_CALLBACK_URL=https://your-domain.com/auth/google/callback
```

### Recommended Hosting Platforms

**Backend:**
- Railway
- Render
- Heroku
- DigitalOcean App Platform

**Frontend:**
- Vercel
- Netlify
- Cloudflare Pages

**Database:**
- Supabase (PostgreSQL)
- Neon (PostgreSQL)
- Railway (PostgreSQL)
- AWS RDS

### Build Commands

**Backend:**
```bash
npm install
node server.js
```

**Frontend:**
```bash
npm install
npm run build
```

## Security Considerations

1. **Never commit `.env` files** - They contain sensitive credentials
2. **Use HTTPS in production** - Especially for OAuth callbacks
3. **Secure session secrets** - Use strong, random strings
4. **Database backups** - Set up automated backups
5. **Rate limiting** - Consider adding rate limiting to API endpoints
6. **Input validation** - All inputs are validated on the backend
7. **CORS configuration** - Only allow trusted origins in production

## Troubleshooting

### Database Connection Issues
```bash
# Check if PostgreSQL is running
sudo systemctl status postgresql

# Test connection
psql -U postgres -d tax_rebate_db
```

### Google OAuth Errors
- Verify redirect URIs match exactly
- Check that credentials are correct
- Ensure Google+ API is enabled

### OCR Not Working
- Verify Anthropic API key is valid
- Check API quota/limits
- Ensure image file is valid format

### Session Issues
- Clear browser cookies
- Check SESSION_SECRET is set
- Verify session middleware configuration

## Development Tips

### Running Tests
```bash
# Backend
cd backend
npm test

# Frontend
cd frontend
npm test
```

### Database Migrations
When updating schema:
1. Update `database/schema.sql`
2. Run `npm run init-db` (for dev)
3. Create migration scripts for production

### Adding New Features
1. Update database schema if needed
2. Add API endpoints in `server.js`
3. Update frontend components
4. Test thoroughly before deploying

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

MIT License - feel free to use this project for personal or commercial purposes.

## Support

For issues or questions:
- Check the troubleshooting section
- Review API documentation
- Contact support@yourdomain.com

## Acknowledgments

- Anthropic Claude AI for OCR capabilities
- Google OAuth for authentication
- PostgreSQL for reliable data storage
- React and Vite for the frontend framework

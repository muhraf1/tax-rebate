# Production Deployment Guide

This guide will help you deploy the Tax Rebate Manager to production.

## Recommended Stack

### Option 1: All-in-One Platform (Easiest)
- **Backend + Database:** Railway
- **Frontend:** Vercel
- **Estimated Cost:** $5-20/month

### Option 2: Best Performance
- **Backend:** Railway or Render
- **Database:** Supabase (PostgreSQL)
- **Frontend:** Vercel or Netlify
- **Estimated Cost:** $10-30/month

### Option 3: Self-Hosted
- **All Services:** DigitalOcean Droplet or AWS EC2
- **Estimated Cost:** $6-50/month

## Step-by-Step Deployment

### 1. Prepare Your Code

```bash
# Update package.json scripts for production
# Ensure all environment variables are documented
# Test locally in production mode
```

### 2. Deploy Database (Supabase - Recommended)

1. Go to [Supabase](https://supabase.com/)
2. Create a new project
3. Wait for database to initialize
4. Go to Settings → Database
5. Copy connection string
6. Run the schema:

```bash
# Connect to Supabase database
psql "your-connection-string"

# Copy and paste the contents of database/schema.sql
```

**Connection String Format:**
```
postgresql://postgres:[YOUR-PASSWORD]@[YOUR-PROJECT].supabase.co:5432/postgres
```

### 3. Deploy Backend (Railway)

1. Go to [Railway](https://railway.app/)
2. Click "New Project" → "Deploy from GitHub repo"
3. Select your repository
4. Railway will detect the backend automatically
5. Add environment variables:

```env
NODE_ENV=production
PORT=5000
FRONTEND_URL=https://your-frontend-domain.vercel.app

# Database (from Supabase)
DB_USER=postgres
DB_HOST=your-project.supabase.co
DB_NAME=postgres
DB_PASSWORD=your-supabase-password
DB_PORT=5432

# Google OAuth
GOOGLE_CLIENT_ID=your-client-id
GOOGLE_CLIENT_SECRET=your-client-secret
GOOGLE_CALLBACK_URL=https://your-backend.railway.app/auth/google/callback

# Session Secret (generate new one!)
SESSION_SECRET=generate-a-strong-random-string

# Anthropic API
ANTHROPIC_API_KEY=your-api-key
```

6. Set the start command: `cd backend && npm start`
7. Deploy!
8. Copy your Railway app URL (e.g., `https://your-app.railway.app`)

### 4. Update Google OAuth Credentials

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Navigate to your OAuth credentials
3. Add authorized redirect URIs:
   ```
   https://your-backend.railway.app/auth/google/callback
   ```
4. Add authorized JavaScript origins:
   ```
   https://your-frontend-domain.vercel.app
   ```

### 5. Deploy Frontend (Vercel)

1. Go to [Vercel](https://vercel.com/)
2. Click "Add New" → "Project"
3. Import your repository
4. Configure build settings:
   - **Build Command:** `cd frontend && npm run build`
   - **Output Directory:** `frontend/dist`
5. Add environment variable:
   ```
   REACT_APP_API_URL=https://your-backend.railway.app
   ```
6. Deploy!
7. Copy your Vercel URL

### 6. Update Backend with Frontend URL

Go back to Railway and update the `FRONTEND_URL` environment variable to your Vercel URL.

### 7. Test Your Deployment

1. Visit your frontend URL
2. Try logging in with Google
3. Upload a test receipt
4. Verify all features work

## Alternative: Railway (All-in-One)

Railway can host everything including the database:

1. Create new project on Railway
2. Add PostgreSQL service
3. Add backend service (deploy from GitHub)
4. Add frontend service (same repo, different root directory)
5. Configure environment variables
6. Railway will handle everything!

## Alternative: Render

### Backend on Render:
1. Create a new Web Service
2. Connect your repository
3. Set:
   - **Build Command:** `cd backend && npm install`
   - **Start Command:** `cd backend && npm start`
4. Add environment variables
5. Deploy

### Database on Render:
1. Create a PostgreSQL database
2. Copy connection string
3. Use it in your backend

## Environment Variables Checklist

Before deploying, ensure you have:

- [ ] Database connection details
- [ ] Google OAuth credentials (updated with production URLs)
- [ ] Anthropic API key
- [ ] Strong session secret (min 32 characters)
- [ ] Correct frontend/backend URLs
- [ ] NODE_ENV=production

## Post-Deployment Tasks

### 1. Set Up Monitoring

**Backend Monitoring:**
- Use Railway/Render built-in metrics
- Set up error tracking (Sentry)
- Monitor API response times

**Database Monitoring:**
- Check connection pools
- Monitor query performance
- Set up automated backups

### 2. Configure Custom Domain (Optional)

**Frontend (Vercel):**
1. Go to project settings
2. Add your domain
3. Update DNS records

**Backend (Railway):**
1. Go to project settings
2. Add custom domain
3. Update DNS records
4. Update Google OAuth redirect URIs

### 3. Enable HTTPS

Both Vercel and Railway provide free SSL certificates automatically.

### 4. Set Up Backups

**Database Backups:**
- Supabase: Automatic daily backups
- Railway: Configure backup schedule
- Consider weekly exports to S3/Google Cloud Storage

### 5. Performance Optimization

```javascript
// Add compression middleware
const compression = require('compression');
app.use(compression());

// Add caching headers
app.use((req, res, next) => {
  if (req.url.match(/\.(jpg|jpeg|png|gif|webp)$/)) {
    res.setHeader('Cache-Control', 'public, max-age=31536000');
  }
  next();
});
```

## Security Checklist

- [ ] HTTPS enabled on all services
- [ ] Environment variables not in code
- [ ] Session secret is strong and unique
- [ ] Database has strong password
- [ ] Google OAuth URLs match exactly
- [ ] CORS configured for production domain only
- [ ] Rate limiting enabled
- [ ] API key rotation policy in place

## Cost Estimates

### Free Tier (for testing)
- Vercel: Free (hobby plan)
- Railway: $5/month credit
- Supabase: Free (limited)
**Total: ~$0-5/month**

### Recommended Production
- Vercel: Free - $20/month
- Railway: $5-20/month
- Supabase: Free - $25/month
**Total: ~$10-65/month**

### High Traffic
- Vercel Pro: $20/month
- Railway Pro: $20/month
- Supabase Pro: $25/month
**Total: ~$65/month**

## Monitoring & Maintenance

### Weekly Tasks
- Check error logs
- Review database size
- Monitor API usage

### Monthly Tasks
- Review costs
- Check for updates
- Backup verification
- Security audit

### Quarterly Tasks
- Update dependencies
- Performance optimization
- User feedback review

## Rollback Plan

If deployment fails:

1. **Keep old version running** until new version is stable
2. **Database rollback:** Have schema version control
3. **Quick revert:** Keep last working commit tagged
4. **Zero-downtime:** Use blue-green deployment

## Scaling Considerations

### When to Scale:

**Database:**
- > 10,000 receipts
- > 100 concurrent users
- Slow query performance

**Backend:**
- Response time > 500ms
- High memory usage
- CPU constantly > 80%

**Frontend:**
- Large bundle size
- Slow page loads

### How to Scale:

1. **Database:** Upgrade Supabase tier or add read replicas
2. **Backend:** Increase Railway/Render resources
3. **Frontend:** Implement code splitting, lazy loading
4. **CDN:** Add Cloudflare for static assets

## Troubleshooting Production Issues

### OAuth Not Working
```bash
# Check callback URL matches exactly
# Verify domain is authorized
# Check session configuration
```

### Database Connection Issues
```bash
# Verify connection string
# Check database is running
# Review connection pool settings
```

### OCR Failures
```bash
# Check Anthropic API key
# Verify API quota
# Review file size limits
```

## Support Resources

- Railway Docs: https://docs.railway.app/
- Vercel Docs: https://vercel.com/docs
- Supabase Docs: https://supabase.com/docs
- Render Docs: https://render.com/docs

## Next Steps

After deployment:
1. Add analytics (Google Analytics, Plausible)
2. Set up error tracking (Sentry)
3. Add automated testing
4. Implement CI/CD pipeline
5. Create user documentation

Good luck with your deployment! 🚀

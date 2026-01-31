const express = require('express');
const cors = require('cors');
const session = require('express-session');
const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const multer = require('multer');
const Anthropic = require('@anthropic-ai/sdk');
const { Pool } = require('pg');
require('dotenv').config();

const app = express();
const upload = multer({ storage: multer.memoryStorage() });

// PostgreSQL connection
const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT || 5432,
});

// Anthropic client for OCR
const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Session configuration
app.use(session({
  secret: process.env.SESSION_SECRET || 'your-secret-key',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: process.env.NODE_ENV === 'production',
    maxAge: 24 * 60 * 60 * 1000 // 24 hours
  }
}));

// Passport configuration
app.use(passport.initialize());
app.use(passport.session());

passport.use(new GoogleStrategy({
    clientID: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackURL: process.env.GOOGLE_CALLBACK_URL || 'http://localhost:5000/auth/google/callback'
  },
  async (accessToken, refreshToken, profile, done) => {
    try {
      // Check if user exists
      let result = await pool.query(
        'SELECT * FROM users WHERE google_id = $1',
        [profile.id]
      );

      if (result.rows.length === 0) {
        // Create new user
        result = await pool.query(
          `INSERT INTO users (google_id, email, name, profile_picture, created_at)
           VALUES ($1, $2, $3, $4, NOW())
           RETURNING *`,
          [
            profile.id,
            profile.emails[0].value,
            profile.displayName,
            profile.photos[0]?.value
          ]
        );
      }

      return done(null, result.rows[0]);
    } catch (error) {
      return done(error, null);
    }
  }
));

passport.serializeUser((user, done) => {
  done(null, user.id);
});

passport.deserializeUser(async (id, done) => {
  try {
    const result = await pool.query('SELECT * FROM users WHERE id = $1', [id]);
    done(null, result.rows[0]);
  } catch (error) {
    done(error, null);
  }
});

// Authentication middleware
const isAuthenticated = (req, res, next) => {
  if (req.isAuthenticated()) {
    return next();
  }
  res.status(401).json({ error: 'Unauthorized' });
};

// ============= AUTH ROUTES =============

// Initiate Google OAuth
app.get('/auth/google',
  passport.authenticate('google', { scope: ['profile', 'email'] })
);

// Google OAuth callback
app.get('/auth/google/callback',
  passport.authenticate('google', { failureRedirect: '/login' }),
  (req, res) => {
    res.redirect(process.env.FRONTEND_URL || 'http://localhost:3000');
  }
);

// Logout
app.post('/auth/logout', (req, res) => {
  req.logout((err) => {
    if (err) {
      return res.status(500).json({ error: 'Logout failed' });
    }
    res.json({ message: 'Logged out successfully' });
  });
});

// Get current user
app.get('/auth/user', isAuthenticated, (req, res) => {
  res.json({
    id: req.user.id,
    email: req.user.email,
    name: req.user.name,
    profilePicture: req.user.profile_picture
  });
});

// ============= RECEIPT ROUTES =============

// OCR processing function
async function processReceiptOCR(imageBuffer, mimeType) {
  const base64Image = imageBuffer.toString('base64');
  
  const message = await anthropic.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 1024,
    messages: [{
      role: 'user',
      content: [
        {
          type: 'image',
          source: {
            type: 'base64',
            media_type: mimeType,
            data: base64Image,
          },
        },
        {
          type: 'text',
          text: `Extract receipt information from this image. Return ONLY a JSON object with this exact structure, no markdown formatting or backticks:
{
  "merchantName": "store name",
  "date": "YYYY-MM-DD",
  "totalAmount": 0.00,
  "category": "one of: groceries, dining, transportation, healthcare, office, utilities, entertainment, other",
  "items": [{"name": "item name", "price": 0.00}],
  "taxAmount": 0.00,
  "paymentMethod": "cash/card/other"
}`
        }
      ]
    }]
  });

  const textContent = message.content.find(block => block.type === 'text')?.text || '';
  const cleanedText = textContent.replace(/```json|```/g, '').trim();
  return JSON.parse(cleanedText);
}

// Upload and process receipt
app.post('/api/receipts', isAuthenticated, upload.single('receipt'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    // Process with OCR
    const receiptData = await processReceiptOCR(req.file.buffer, req.file.mimetype);
    
    // Calculate tax deductible amount
    const deductibleRates = {
      'office': 1.0,
      'healthcare': 0.8,
      'transportation': 0.5,
      'utilities': 0.3
    };
    const taxDeductible = (receiptData.totalAmount * (deductibleRates[receiptData.category] || 0)).toFixed(2);

    // Store image in database (base64)
    const imageData = `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`;

    // Save to database
    const result = await pool.query(
      `INSERT INTO receipts 
       (user_id, merchant_name, date, total_amount, category, items, tax_amount, 
        payment_method, tax_deductible, image_data, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, NOW())
       RETURNING *`,
      [
        req.user.id,
        receiptData.merchantName,
        receiptData.date,
        receiptData.totalAmount,
        receiptData.category,
        JSON.stringify(receiptData.items),
        receiptData.taxAmount,
        receiptData.paymentMethod,
        taxDeductible,
        imageData
      ]
    );

    res.json({
      message: 'Receipt processed successfully',
      receipt: {
        ...result.rows[0],
        items: JSON.parse(result.rows[0].items)
      }
    });
  } catch (error) {
    console.error('Error processing receipt:', error);
    res.status(500).json({ error: 'Failed to process receipt' });
  }
});

// Get all receipts for user
app.get('/api/receipts', isAuthenticated, async (req, res) => {
  try {
    const { category, search, startDate, endDate } = req.query;
    
    let query = 'SELECT * FROM receipts WHERE user_id = $1';
    const params = [req.user.id];
    let paramCount = 1;

    if (category && category !== 'all') {
      paramCount++;
      query += ` AND category = $${paramCount}`;
      params.push(category);
    }

    if (search) {
      paramCount++;
      query += ` AND (merchant_name ILIKE $${paramCount} OR category ILIKE $${paramCount})`;
      params.push(`%${search}%`);
    }

    if (startDate) {
      paramCount++;
      query += ` AND date >= $${paramCount}`;
      params.push(startDate);
    }

    if (endDate) {
      paramCount++;
      query += ` AND date <= $${paramCount}`;
      params.push(endDate);
    }

    query += ' ORDER BY date DESC';

    const result = await pool.query(query, params);
    
    const receipts = result.rows.map(row => ({
      ...row,
      items: JSON.parse(row.items)
    }));

    res.json(receipts);
  } catch (error) {
    console.error('Error fetching receipts:', error);
    res.status(500).json({ error: 'Failed to fetch receipts' });
  }
});

// Get single receipt
app.get('/api/receipts/:id', isAuthenticated, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM receipts WHERE id = $1 AND user_id = $2',
      [req.params.id, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Receipt not found' });
    }

    const receipt = {
      ...result.rows[0],
      items: JSON.parse(result.rows[0].items)
    };

    res.json(receipt);
  } catch (error) {
    console.error('Error fetching receipt:', error);
    res.status(500).json({ error: 'Failed to fetch receipt' });
  }
});

// Update receipt
app.put('/api/receipts/:id', isAuthenticated, async (req, res) => {
  try {
    const { merchantName, date, totalAmount, category, items, taxAmount, paymentMethod } = req.body;

    // Calculate new tax deductible
    const deductibleRates = {
      'office': 1.0,
      'healthcare': 0.8,
      'transportation': 0.5,
      'utilities': 0.3
    };
    const taxDeductible = (totalAmount * (deductibleRates[category] || 0)).toFixed(2);

    const result = await pool.query(
      `UPDATE receipts 
       SET merchant_name = $1, date = $2, total_amount = $3, category = $4, 
           items = $5, tax_amount = $6, payment_method = $7, tax_deductible = $8,
           updated_at = NOW()
       WHERE id = $9 AND user_id = $10
       RETURNING *`,
      [
        merchantName, date, totalAmount, category,
        JSON.stringify(items), taxAmount, paymentMethod, taxDeductible,
        req.params.id, req.user.id
      ]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Receipt not found' });
    }

    res.json({
      ...result.rows[0],
      items: JSON.parse(result.rows[0].items)
    });
  } catch (error) {
    console.error('Error updating receipt:', error);
    res.status(500).json({ error: 'Failed to update receipt' });
  }
});

// Delete receipt
app.delete('/api/receipts/:id', isAuthenticated, async (req, res) => {
  try {
    const result = await pool.query(
      'DELETE FROM receipts WHERE id = $1 AND user_id = $2 RETURNING id',
      [req.params.id, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Receipt not found' });
    }

    res.json({ message: 'Receipt deleted successfully' });
  } catch (error) {
    console.error('Error deleting receipt:', error);
    res.status(500).json({ error: 'Failed to delete receipt' });
  }
});

// Get analytics
app.get('/api/analytics', isAuthenticated, async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    
    let dateFilter = 'WHERE user_id = $1';
    const params = [req.user.id];

    if (startDate && endDate) {
      dateFilter += ' AND date BETWEEN $2 AND $3';
      params.push(startDate, endDate);
    }

    // Total stats
    const totalsResult = await pool.query(
      `SELECT 
        COUNT(*) as total_receipts,
        COALESCE(SUM(total_amount), 0) as total_spent,
        COALESCE(SUM(tax_deductible), 0) as total_deductible
       FROM receipts ${dateFilter}`,
      params
    );

    // Category breakdown
    const categoryResult = await pool.query(
      `SELECT 
        category,
        COUNT(*) as count,
        SUM(total_amount) as total
       FROM receipts ${dateFilter}
       GROUP BY category`,
      params
    );

    // Monthly breakdown
    const monthlyResult = await pool.query(
      `SELECT 
        TO_CHAR(date, 'YYYY-MM') as month,
        COUNT(*) as count,
        SUM(total_amount) as total
       FROM receipts ${dateFilter}
       GROUP BY month
       ORDER BY month DESC
       LIMIT 12`,
      params
    );

    res.json({
      totals: totalsResult.rows[0],
      byCategory: categoryResult.rows,
      byMonth: monthlyResult.rows
    });
  } catch (error) {
    console.error('Error fetching analytics:', error);
    res.status(500).json({ error: 'Failed to fetch analytics' });
  }
});

// Export receipts
app.get('/api/export', isAuthenticated, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM receipts WHERE user_id = $1 ORDER BY date DESC',
      [req.user.id]
    );

    const receipts = result.rows.map(row => ({
      ...row,
      items: JSON.parse(row.items)
    }));

    res.json(receipts);
  } catch (error) {
    console.error('Error exporting receipts:', error);
    res.status(500).json({ error: 'Failed to export receipts' });
  }
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

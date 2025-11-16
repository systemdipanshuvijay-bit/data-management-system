const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });
const express = require('express');
const session = require('express-session');
const bodyParser = require('body-parser');
const flash = require('connect-flash');

// Initialize express app
const app = express();
const port = process.env.PORT || 3000;

// Trust proxy - required for ngrok and other reverse proxies
app.set('trust proxy', 1);

// Middleware
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Serve static files from frontend folder
app.use(express.static(path.join(__dirname, '../frontend')));
app.use('/assets', express.static(path.join(__dirname, '../frontend/assets')));

// Session configuration
app.use(session({
    secret: process.env.SESSION_SECRET || 'default_secret_key',
    resave: true,
    saveUninitialized: true,
    cookie: {
        secure: process.env.NODE_ENV === 'production' || process.env.USE_HTTPS === 'true', // Enable for HTTPS (e.g., ngrok)
        httpOnly: true,
        maxAge: 24 * 60 * 60 * 1000, // 24 hours
        sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax' // 'none' required for cross-site cookies with HTTPS
    }
}));

// Flash messages
app.use(flash());

// API Routes
const authRoutes = require('./routes/auth.routes');
const contactsRoutes = require('./routes/contacts.routes');
const tagsRoutes = require('./routes/tags.routes');
const columnsRoutes = require('./routes/columns.routes');
const settingsRoutes = require('./routes/settings.routes');
const webhooksRoutes = require('./routes/webhooks.routes');
const webhooksController = require('./controllers/webhooks.controller');

// Initialize API routes
app.use('/api/auth', authRoutes);
app.use('/api/contacts', contactsRoutes);
app.use('/api/tags', tagsRoutes);
app.use('/api/columns', columnsRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/webhooks', webhooksRoutes);

// Public webhook endpoint (no authentication required)
app.post('/api/webhook/:webhookId', webhooksController.receiveWebhookData);

// Page Routes - should be last to handle all page requests
const pageRoutes = require('./routes/pages.routes');
app.use('/', pageRoutes);

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ 
        success: false, 
        message: 'Something went wrong!'
    });
});

// Start server
app.listen(port, '0.0.0.0', () => {
    console.log(`Server is running on port ${port}`);
    if (process.env.NGROK_URL) {
        console.log(`ngrok URL: ${process.env.NGROK_URL}`);
    }
    console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
});
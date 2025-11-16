const express = require('express');
const router = express.Router();
const path = require('path');
const { isAuthenticated } = require('../middleware/auth.middleware');

// Apply authentication middleware to all routes except login
router.use((req, res, next) => {
    if (req.path === '/' || req.path === '/index.html') {
        return next();
    }
    isAuthenticated(req, res, next);
});

// Home/Login page
router.get(['/', '/index.html'], (req, res) => {
    if (req.session && req.session.userId) {
        res.redirect('/dashboard.html');
    } else {
        res.sendFile(path.join(__dirname, '../../frontend/index.html'));
    }
});

// Protected routes with .html extension
const protectedPages = [
    'dashboard',
    'contacts',
    'tags',
    'columns',
    'settings'
];

// Create routes for both with and without .html extension
protectedPages.forEach(page => {
    router.get(`/${page}`, (req, res) => {
        res.sendFile(path.join(__dirname, `../../frontend/${page}.html`));
    });
    router.get(`/${page}.html`, (req, res) => {
        res.sendFile(path.join(__dirname, `../../frontend/${page}.html`));
    });
});

// Catch-all route for 404
router.get('*', (req, res) => {
    res.status(404).sendFile(path.join(__dirname, '../../frontend/404.html'));
});

module.exports = router;
const express = require('express');
const router = express.Router();
const { check } = require('express-validator');
const settingsController = require('../controllers/settings.controller');
const { isAuthenticated } = require('../middleware/auth.middleware');

// Apply authentication middleware to all routes
router.use(isAuthenticated);

// Validation middleware
const profileValidation = [
    check('username')
        .notEmpty().withMessage('Username is required')
        .isLength({ min: 3 }).withMessage('Username must be at least 3 characters long'),
    check('email')
        .notEmpty().withMessage('Email is required')
        .isEmail().withMessage('Please provide a valid email')
];

const passwordValidation = [
    check('currentPassword')
        .notEmpty().withMessage('Current password is required'),
    check('newPassword')
        .notEmpty().withMessage('New password is required')
        .isLength({ min: 6 }).withMessage('Password must be at least 6 characters long')
];

// Routes
router.get('/', settingsController.getSettings);
router.put('/profile', profileValidation, settingsController.updateProfile);
router.put('/password', passwordValidation, settingsController.changePassword);
router.delete('/account', settingsController.deleteAccount);

module.exports = router;

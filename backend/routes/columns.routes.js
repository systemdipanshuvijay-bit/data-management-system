const express = require('express');
const router = express.Router();
const { check } = require('express-validator');
const columnsController = require('../controllers/columns.controller');
const { isAuthenticated } = require('../middleware/auth.middleware');

// Apply authentication middleware to all routes
router.use(isAuthenticated);

// Validation middleware for custom columns
const customColumnValidation = [
    check('columnName')
        .notEmpty().withMessage('Column name is required')
        .isLength({ min: 2, max: 50 }).withMessage('Column name must be between 2 and 50 characters'),
    check('displayName')
        .notEmpty().withMessage('Display name is required'),
    check('dataType')
        .notEmpty().withMessage('Data type is required')
        .isIn(['text', 'number', 'date', 'boolean', 'textarea', 'select']).withMessage('Invalid data type')
];

// Routes
router.get('/', columnsController.getAllColumns);
router.get('/custom', columnsController.getCustomColumns);
router.post('/custom', customColumnValidation, columnsController.addCustomColumn);
router.delete('/custom/:columnName', columnsController.deleteCustomColumn);
router.put('/', columnsController.updateColumns);
router.post('/reset', columnsController.resetColumns);

module.exports = router;

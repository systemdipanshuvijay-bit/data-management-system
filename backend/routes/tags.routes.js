const express = require('express');
const router = express.Router();
const { check } = require('express-validator');
const tagsController = require('../controllers/tags.controller');
const { isAuthenticated } = require('../middleware/auth.middleware');

// Apply authentication middleware to all routes
router.use(isAuthenticated);

// Validation middleware
const tagValidation = [
    check('name')
        .notEmpty().withMessage('Tag name is required')
        .isLength({ min: 2, max: 50 }).withMessage('Tag name must be between 2 and 50 characters'),
    check('color')
        .optional()
        .matches(/^#[0-9A-F]{6}$/i).withMessage('Invalid color format (use hex format like #3498db)')
];

// Routes
router.get('/', tagsController.getAllTags);
router.get('/:id', tagsController.getTagById);
router.get('/:id/contacts', tagsController.getContactsByTag);
router.post('/', tagValidation, tagsController.createTag);
router.put('/:id', tagValidation, tagsController.updateTag);
router.delete('/:id', tagsController.deleteTag);

module.exports = router;

const express = require('express');
const router = express.Router();
const { check } = require('express-validator');
const contactsController = require('../controllers/contacts.controller');
const { isAuthenticated } = require('../middleware/auth.middleware');

// Apply authentication middleware to all routes
router.use(isAuthenticated);

// Validation middleware
const contactValidation = [
    check('name').notEmpty().withMessage('Name is required'),
    check('email').optional({ checkFalsy: true }).isEmail().withMessage('Invalid email format'),
    check('phone').optional({ checkFalsy: true })
];

// Routes
router.get('/', contactsController.getContacts);
router.get('/all-ids', contactsController.getAllContactIds);
router.get('/filter-options', contactsController.getFilterOptions);
router.get('/statistics', contactsController.getStatistics);
router.get('/export', contactsController.exportContacts);
router.post('/export-selected', contactsController.exportSelectedContacts);
router.get('/:id', contactsController.getContactById);
router.post('/', contactValidation, contactsController.createContact);
router.put('/:id', contactValidation, contactsController.updateContact);
router.delete('/:id', contactsController.deleteContact);

// Bulk operations
router.post('/bulk/update', contactsController.bulkUpdate);
router.post('/bulk/delete', contactsController.bulkDelete);
router.post('/bulk/assign', contactsController.bulkAssign);
router.post('/bulk/tag', contactsController.bulkTag);
router.post('/import', contactsController.importContacts);

module.exports = router;
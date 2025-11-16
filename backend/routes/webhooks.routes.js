const express = require('express');
const router = express.Router();
const webhooksController = require('../controllers/webhooks.controller');

// Get all webhooks
router.get('/', webhooksController.getAllWebhooks);

// Create webhook
router.post('/', webhooksController.createWebhook);

// Update webhook
router.put('/:webhookId', webhooksController.updateWebhook);

// Delete webhook
router.delete('/:webhookId', webhooksController.deleteWebhook);

module.exports = router;

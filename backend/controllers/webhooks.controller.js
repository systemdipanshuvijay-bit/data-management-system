const db = require('../config/database');
const crypto = require('crypto');

// Generate unique webhook ID
function generateWebhookId() {
    return crypto.randomBytes(16).toString('hex');
}

// Get all webhooks
exports.getAllWebhooks = async (req, res) => {
    try {
        const [webhooks] = await db.query(
            'SELECT * FROM webhooks ORDER BY created_at DESC'
        );

        // Add webhook URL to each webhook
        const baseUrl = process.env.BASE_URL || process.env.NGROK_URL || `http://localhost:${process.env.PORT || 3000}`;
        const webhooksWithUrl = webhooks.map(webhook => ({
            ...webhook,
            webhook_url: `${baseUrl}/api/webhook/${webhook.webhook_id}`
        }));

        res.json({
            success: true,
            webhooks: webhooksWithUrl
        });
    } catch (error) {
        console.error('Error fetching webhooks:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching webhooks'
        });
    }
};

// Create new webhook
exports.createWebhook = async (req, res) => {
    try {
        const { name, description, source } = req.body;

        if (!name) {
            return res.status(400).json({
                success: false,
                message: 'Webhook name is required'
            });
        }

        const webhookId = generateWebhookId();

        await db.query(
            `INSERT INTO webhooks (webhook_id, name, description, source) 
             VALUES (?, ?, ?, ?)`,
            [webhookId, name, description, source]
        );

        const [webhook] = await db.query(
            'SELECT * FROM webhooks WHERE webhook_id = ?',
            [webhookId]
        );

        // Add webhook URL
        const baseUrl = process.env.BASE_URL || process.env.NGROK_URL || `http://localhost:${process.env.PORT || 3000}`;
        const webhookWithUrl = {
            ...webhook[0],
            webhook_url: `${baseUrl}/api/webhook/${webhookId}`
        };

        res.json({
            success: true,
            message: 'Webhook created successfully',
            webhook: webhookWithUrl
        });
    } catch (error) {
        console.error('Error creating webhook:', error);
        res.status(500).json({
            success: false,
            message: 'Error creating webhook'
        });
    }
};

// Update webhook
exports.updateWebhook = async (req, res) => {
    try {
        const { webhookId } = req.params;
        const { name, description, source, is_active } = req.body;

        const updates = [];
        const values = [];

        if (name !== undefined) {
            updates.push('name = ?');
            values.push(name);
        }
        if (description !== undefined) {
            updates.push('description = ?');
            values.push(description);
        }
        if (source !== undefined) {
            updates.push('source = ?');
            values.push(source);
        }
        if (is_active !== undefined) {
            updates.push('is_active = ?');
            values.push(is_active);
        }

        if (updates.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'No fields to update'
            });
        }

        values.push(webhookId);

        await db.query(
            `UPDATE webhooks SET ${updates.join(', ')} WHERE webhook_id = ?`,
            values
        );

        const [webhook] = await db.query(
            'SELECT * FROM webhooks WHERE webhook_id = ?',
            [webhookId]
        );

        // Add webhook URL
        const baseUrl = process.env.BASE_URL || process.env.NGROK_URL || `http://localhost:${process.env.PORT || 3000}`;
        const webhookWithUrl = {
            ...webhook[0],
            webhook_url: `${baseUrl}/api/webhook/${webhookId}`
        };

        res.json({
            success: true,
            message: 'Webhook updated successfully',
            webhook: webhookWithUrl
        });
    } catch (error) {
        console.error('Error updating webhook:', error);
        res.status(500).json({
            success: false,
            message: 'Error updating webhook'
        });
    }
};

// Delete webhook
exports.deleteWebhook = async (req, res) => {
    try {
        const { webhookId } = req.params;

        await db.query('DELETE FROM webhooks WHERE webhook_id = ?', [webhookId]);

        res.json({
            success: true,
            message: 'Webhook deleted successfully'
        });
    } catch (error) {
        console.error('Error deleting webhook:', error);
        res.status(500).json({
            success: false,
            message: 'Error deleting webhook'
        });
    }
};

// Receive webhook data
exports.receiveWebhookData = async (req, res) => {
    try {
        const { webhookId } = req.params;
        const contactData = req.body;

        // Verify webhook exists and is active
        const [webhooks] = await db.query(
            'SELECT * FROM webhooks WHERE webhook_id = ? AND is_active = true',
            [webhookId]
        );

        if (webhooks.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Webhook not found or inactive'
            });
        }

        const webhook = webhooks[0];

        // Validate required fields
        if (!contactData.name) {
            return res.status(400).json({
                success: false,
                message: 'Contact name is required'
            });
        }

        // Prepare contact data
        const {
            name,
            email,
            phone,
            company,
            source,
            status,
            tags,
            ...customFields
        } = contactData;

        // Use webhook's default source if not provided
        const contactSource = source || webhook.source || 'Webhook';

        // Insert contact
        const [result] = await db.query(
            `INSERT INTO contacts (name, email, phone, company, source, status) 
             VALUES (?, ?, ?, ?, ?, ?)`,
            [
                name,
                email || null,
                phone || null,
                company || null,
                contactSource,
                status || 'New'
            ]
        );

        const contactId = result.insertId;

        // Handle tags if provided
        if (tags && Array.isArray(tags)) {
            for (const tagName of tags) {
                // Find or create tag
                let [existingTags] = await db.query(
                    'SELECT id FROM tags WHERE name = ?',
                    [tagName]
                );

                let tagId;
                if (existingTags.length > 0) {
                    tagId = existingTags[0].id;
                } else {
                    const [tagResult] = await db.query(
                        'INSERT INTO tags (name, color) VALUES (?, ?)',
                        [tagName, '#6366f1']
                    );
                    tagId = tagResult.insertId;
                }

                // Associate tag with contact
                await db.query(
                    'INSERT IGNORE INTO contact_tags (contact_id, tag_id) VALUES (?, ?)',
                    [contactId, tagId]
                );
            }
        }

        // Store custom fields if any
        if (Object.keys(customFields).length > 0) {
            for (const [fieldName, fieldValue] of Object.entries(customFields)) {
                // Check if custom field exists in column_config
                const [fieldExists] = await db.query(
                    'SELECT id FROM column_config WHERE field_name = ?',
                    [fieldName]
                );

                if (fieldExists.length > 0) {
                    // Update contact with custom field value
                    await db.query(
                        `UPDATE contacts SET ${fieldName} = ? WHERE id = ?`,
                        [fieldValue, contactId]
                    );
                }
            }
        }

        // Update webhook statistics
        await db.query(
            `UPDATE webhooks 
             SET request_count = request_count + 1, 
                 last_used = NOW() 
             WHERE webhook_id = ?`,
            [webhookId]
        );

        res.json({
            success: true,
            message: 'Contact created successfully via webhook',
            contactId
        });

    } catch (error) {
        console.error('Error processing webhook data:', error);
        res.status(500).json({
            success: false,
            message: 'Error processing webhook data',
            error: error.message
        });
    }
};

const db = require('../config/database');
const { validationResult } = require('express-validator');

// Get all tags
exports.getAllTags = async (req, res) => {
    try {
        const [tags] = await db.query(
            `SELECT t.*, COUNT(ct.contact_id) as contact_count
             FROM tags t
             LEFT JOIN contact_tags ct ON t.id = ct.tag_id
             GROUP BY t.id
             ORDER BY t.name ASC`
        );
        
        res.json({
            success: true,
            tags
        });
    } catch (error) {
        console.error('Error fetching tags:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching tags'
        });
    }
};

// Get single tag by ID
exports.getTagById = async (req, res) => {
    try {
        const [tags] = await db.query(
            `SELECT t.*, COUNT(ct.contact_id) as contact_count
             FROM tags t
             LEFT JOIN contact_tags ct ON t.id = ct.tag_id
             WHERE t.id = ?
             GROUP BY t.id`,
            [req.params.id]
        );
        
        if (tags.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Tag not found'
            });
        }
        
        res.json({
            success: true,
            tag: tags[0]
        });
    } catch (error) {
        console.error('Error fetching tag:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching tag'
        });
    }
};

// Create new tag
exports.createTag = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                errors: errors.array()
            });
        }
        
        const { name, color } = req.body;
        
        // Check if tag already exists
        const [existing] = await db.query(
            'SELECT id FROM tags WHERE name = ?',
            [name]
        );
        
        if (existing.length > 0) {
            return res.status(400).json({
                success: false,
                message: 'Tag with this name already exists'
            });
        }
        
        // Create tag
        const [result] = await db.query(
            'INSERT INTO tags (name, color) VALUES (?, ?)',
            [name, color || '#3498db']
        );
        
        res.status(201).json({
            success: true,
            message: 'Tag created successfully',
            tagId: result.insertId
        });
    } catch (error) {
        console.error('Error creating tag:', error);
        res.status(500).json({
            success: false,
            message: 'Error creating tag'
        });
    }
};

// Update tag
exports.updateTag = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                errors: errors.array()
            });
        }
        
        const { name, color } = req.body;
        const tagId = req.params.id;
        
        // Check if tag exists
        const [existing] = await db.query('SELECT id FROM tags WHERE id = ?', [tagId]);
        if (existing.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Tag not found'
            });
        }
        
        // Check if new name conflicts with another tag
        const [nameCheck] = await db.query(
            'SELECT id FROM tags WHERE name = ? AND id != ?',
            [name, tagId]
        );
        
        if (nameCheck.length > 0) {
            return res.status(400).json({
                success: false,
                message: 'Tag with this name already exists'
            });
        }
        
        // Update tag
        await db.query(
            'UPDATE tags SET name = ?, color = ? WHERE id = ?',
            [name, color || '#3498db', tagId]
        );
        
        res.json({
            success: true,
            message: 'Tag updated successfully'
        });
    } catch (error) {
        console.error('Error updating tag:', error);
        res.status(500).json({
            success: false,
            message: 'Error updating tag'
        });
    }
};

// Delete tag
exports.deleteTag = async (req, res) => {
    try {
        const tagId = req.params.id;
        
        // Check if tag exists
        const [existing] = await db.query('SELECT id FROM tags WHERE id = ?', [tagId]);
        if (existing.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Tag not found'
            });
        }
        
        // Delete tag (cascade will remove from contact_tags)
        await db.query('DELETE FROM tags WHERE id = ?', [tagId]);
        
        res.json({
            success: true,
            message: 'Tag deleted successfully'
        });
    } catch (error) {
        console.error('Error deleting tag:', error);
        res.status(500).json({
            success: false,
            message: 'Error deleting tag'
        });
    }
};

// Get contacts by tag
exports.getContactsByTag = async (req, res) => {
    try {
        const tagId = req.params.id;
        
        const [contacts] = await db.query(
            `SELECT c.* 
             FROM contacts c
             INNER JOIN contact_tags ct ON c.id = ct.contact_id
             WHERE ct.tag_id = ?
             ORDER BY c.created_at DESC`,
            [tagId]
        );
        
        res.json({
            success: true,
            contacts
        });
    } catch (error) {
        console.error('Error fetching contacts by tag:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching contacts'
        });
    }
};

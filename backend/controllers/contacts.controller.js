const db = require('../config/database');
const { validationResult } = require('express-validator');

// Helper function to build condition SQL
function buildConditionSQL(condition, params) {
    const column = `c.${condition.column}`;
    
    switch (condition.operator) {
        case 'equals':
            params.push(condition.value);
            return `${column} = ?`;
        case 'not_equals':
            params.push(condition.value);
            return `${column} != ?`;
        case 'contains':
            params.push(`%${condition.value}%`);
            return `${column} LIKE ?`;
        case 'not_contains':
            params.push(`%${condition.value}%`);
            return `${column} NOT LIKE ?`;
        case 'starts_with':
            params.push(`${condition.value}%`);
            return `${column} LIKE ?`;
        case 'ends_with':
            params.push(`%${condition.value}`);
            return `${column} LIKE ?`;
        case 'greater_than':
            params.push(condition.value);
            return `${column} > ?`;
        case 'less_than':
            params.push(condition.value);
            return `${column} < ?`;
        case 'between':
            params.push(condition.valueStart, condition.valueEnd);
            return `${column} BETWEEN ? AND ?`;
        case 'is_empty':
            return `(${column} IS NULL OR ${column} = '')`;
        case 'is_not_empty':
            return `(${column} IS NOT NULL AND ${column} != '')`;
        case 'in':
            params.push(condition.value);
            return `${column} IN (?)`;
        default:
            params.push(condition.value);
            return `${column} = ?`;
    }
}

// Get all contacts with filters, search, and pagination
exports.getContacts = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const offset = (page - 1) * limit;
        const search = req.query.search || '';
        
        // Build WHERE clause
        let whereConditions = [];
        let queryParams = [];
        
        // Basic search functionality
        if (search) {
            whereConditions.push('(c.name LIKE ? OR c.phone LIKE ? OR c.email LIKE ?)');
            queryParams.push(`%${search}%`, `%${search}%`, `%${search}%`);
        }
        
        // Quick search (additional search field)
        if (req.query.quickSearch) {
            whereConditions.push('(c.name LIKE ? OR c.phone LIKE ? OR c.email LIKE ? OR c.source LIKE ?)');
            const quickSearchTerm = `%${req.query.quickSearch}%`;
            queryParams.push(quickSearchTerm, quickSearchTerm, quickSearchTerm, quickSearchTerm);
        }
        
        // Show unassigned only
        if (req.query.showUnassignedOnly === 'true') {
            whereConditions.push('(c.assigned_to IS NULL OR c.assigned_to = "")');
        }
        
        // Created date range
        if (req.query.createdStart && req.query.createdEnd) {
            whereConditions.push('DATE(c.created_at) BETWEEN ? AND ?');
            queryParams.push(req.query.createdStart, req.query.createdEnd);
        } else if (req.query.createdStart) {
            whereConditions.push('DATE(c.created_at) >= ?');
            queryParams.push(req.query.createdStart);
        } else if (req.query.createdEnd) {
            whereConditions.push('DATE(c.created_at) <= ?');
            queryParams.push(req.query.createdEnd);
        }
        
        // Assigned date range
        if (req.query.assignedStart && req.query.assignedEnd) {
            whereConditions.push('DATE(c.assigned_at) BETWEEN ? AND ?');
            queryParams.push(req.query.assignedStart, req.query.assignedEnd);
        } else if (req.query.assignedStart) {
            whereConditions.push('DATE(c.assigned_at) >= ?');
            queryParams.push(req.query.assignedStart);
        } else if (req.query.assignedEnd) {
            whereConditions.push('DATE(c.assigned_at) <= ?');
            queryParams.push(req.query.assignedEnd);
        }
        
        // Sources filter (multiple)
        if (req.query.sources) {
            try {
                const sources = JSON.parse(req.query.sources);
                if (sources.length > 0) {
                    const placeholders = sources.map(() => '?').join(',');
                    whereConditions.push(`c.source IN (${placeholders})`);
                    queryParams.push(...sources);
                }
            } catch (e) {
                console.error('Error parsing sources:', e);
            }
        }
        
        // Assigned to filter (multiple)
        if (req.query.assignedTo) {
            try {
                const assignedTo = JSON.parse(req.query.assignedTo);
                if (assignedTo.length > 0) {
                    const placeholders = assignedTo.map(() => '?').join(',');
                    whereConditions.push(`c.assigned_to IN (${placeholders})`);
                    queryParams.push(...assignedTo);
                }
            } catch (e) {
                console.error('Error parsing assignedTo:', e);
            }
        }
        
        // Status filter (multiple)
        if (req.query.statuses) {
            try {
                const statuses = JSON.parse(req.query.statuses);
                if (statuses.length > 0) {
                    const placeholders = statuses.map(() => '?').join(',');
                    whereConditions.push(`c.status IN (${placeholders})`);
                    queryParams.push(...statuses);
                }
            } catch (e) {
                console.error('Error parsing statuses:', e);
            }
        } else if (req.query.status) {
            // Single status (legacy support)
            whereConditions.push('c.status = ?');
            queryParams.push(req.query.status);
        }
        
        // Opt-in filter
        if (req.query.optIn !== undefined) {
            whereConditions.push('c.opt_in = ?');
            queryParams.push(req.query.optIn);
        }
        
        // Tags filter (multiple) - needs subquery
        if (req.query.tags) {
            try {
                const tags = JSON.parse(req.query.tags);
                if (tags.length > 0) {
                    const placeholders = tags.map(() => '?').join(',');
                    whereConditions.push(`c.id IN (SELECT contact_id FROM contact_tags WHERE tag_id IN (${placeholders}))`);
                    queryParams.push(...tags);
                }
            } catch (e) {
                console.error('Error parsing tags:', e);
            }
        }
        
        // Legacy date range filter
        if (req.query.startDate && req.query.endDate && !req.query.createdStart) {
            whereConditions.push('DATE(c.created_at) BETWEEN ? AND ?');
            queryParams.push(req.query.startDate, req.query.endDate);
        }
        
        // Legacy source filter
        if (req.query.source && !req.query.sources) {
            whereConditions.push('c.source = ?');
            queryParams.push(req.query.source);
        }

        // Handle grouped filters
        if (req.query.groups) {
            try {
                const groups = JSON.parse(req.query.groups);
                const globalLogic = req.query.globalLogic || 'AND';
                
                if (groups.length > 0) {
                    const groupConditions = [];
                    
                    groups.forEach(group => {
                        if (group.conditions && group.conditions.length > 0) {
                            const conditionSQLs = [];
                            
                            group.conditions.forEach(condition => {
                                if (condition.column && (condition.value || condition.operator === 'is_empty' || condition.operator === 'is_not_empty')) {
                                    const condSQL = buildConditionSQL(condition, queryParams);
                                    conditionSQLs.push(condSQL);
                                }
                            });
                            
                            if (conditionSQLs.length > 0) {
                                // Within a group, conditions are combined with OR
                                groupConditions.push('(' + conditionSQLs.join(' OR ') + ')');
                            }
                        }
                    });
                    
                    if (groupConditions.length > 0) {
                        // Between groups, use globalLogic (AND or OR)
                        const groupSQL = '(' + groupConditions.join(` ${globalLogic} `) + ')';
                        whereConditions.push(groupSQL);
                    }
                }
            } catch (e) {
                console.error('Error parsing groups:', e);
            }
        }
        
        const whereClause = whereConditions.length > 0 
            ? 'WHERE ' + whereConditions.join(' AND ')
            : '';
        
        // Get visible columns
        const [visibleColumns] = await db.query(
            'SELECT column_name FROM column_config WHERE is_visible = 1 ORDER BY order_position'
        );
        
        // Get total count
        const [countResult] = await db.query(
            `SELECT COUNT(DISTINCT c.id) as total FROM contacts c ${whereClause}`,
            queryParams
        );
        
        // Get contacts with tags
        const [contacts] = await db.query(
            `SELECT c.*, GROUP_CONCAT(t.name) as tag_names, GROUP_CONCAT(t.id) as tag_ids
             FROM contacts c
             LEFT JOIN contact_tags ct ON c.id = ct.contact_id
             LEFT JOIN tags t ON ct.tag_id = t.id
             ${whereClause}
             GROUP BY c.id
             ORDER BY c.created_at DESC
             LIMIT ? OFFSET ?`,
            [...queryParams, limit, offset]
        );
        
        // Format tags for each contact
        const formattedContacts = contacts.map(contact => ({
            ...contact,
            tags: contact.tag_ids ? contact.tag_ids.split(',').map((id, index) => ({
                id: parseInt(id),
                name: contact.tag_names.split(',')[index]
            })) : []
        }));
        
        res.json({
            success: true,
            contacts: formattedContacts,
            visibleColumns: visibleColumns.map(col => col.column_name),
            pagination: {
                total: countResult[0].total,
                page,
                limit,
                totalPages: Math.ceil(countResult[0].total / limit)
            }
        });
    } catch (error) {
        console.error('Error fetching contacts:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Error fetching contacts',
            error: error.message 
        });
    }
};

// Get all contact IDs (for bulk selection)
exports.getAllContactIds = async (req, res) => {
    try {
        const [contacts] = await db.query('SELECT id FROM contacts ORDER BY id');
        const contactIds = contacts.map(c => c.id);
        
        res.json({
            success: true,
            contactIds
        });
    } catch (error) {
        console.error('Error fetching all contact IDs:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Error fetching contact IDs' 
        });
    }
};

// Get single contact by ID
exports.getContactById = async (req, res) => {
    try {
        const [contacts] = await db.query(
            `SELECT c.*, GROUP_CONCAT(t.name) as tag_names, GROUP_CONCAT(t.id) as tag_ids
             FROM contacts c
             LEFT JOIN contact_tags ct ON c.id = ct.contact_id
             LEFT JOIN tags t ON ct.tag_id = t.id
             WHERE c.id = ?
             GROUP BY c.id`,
            [req.params.id]
        );
        
        if (contacts.length === 0) {
            return res.status(404).json({ 
                success: false, 
                message: 'Contact not found' 
            });
        }
        
        const contact = contacts[0];
        contact.tags = contact.tag_ids ? contact.tag_ids.split(',').map((id, index) => ({
            id: parseInt(id),
            name: contact.tag_names.split(',')[index]
        })) : [];
        
        res.json({ success: true, contact });
    } catch (error) {
        console.error('Error fetching contact:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Error fetching contact' 
        });
    }
};

// Create new contact
exports.createContact = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ 
                success: false, 
                errors: errors.array() 
            });
        }
        
        const { tags, ...contactData } = req.body;
        
        // Remove undefined/null values and build dynamic query
        const fields = [];
        const values = [];
        const skipFields = ['id', 'created_at', 'updated_at', 'tags'];
        
        for (const [key, value] of Object.entries(contactData)) {
            if (!skipFields.includes(key) && value !== undefined) {
                fields.push(key);
                values.push(value || null);
            }
        }
        
        // Ensure required defaults
        if (!fields.includes('status')) {
            fields.push('status');
            values.push('Not Assigned');
        }
        if (!fields.includes('opt_in')) {
            fields.push('opt_in');
            values.push('No');
        }
        
        // Build and execute dynamic insert query
        const placeholders = fields.map(() => '?').join(', ');
        const query = `INSERT INTO contacts (${fields.join(', ')}) VALUES (${placeholders})`;
        
        const [result] = await db.query(query, values);
        const contactId = result.insertId;
        
        // Add tags if provided
        if (tags && Array.isArray(tags) && tags.length > 0) {
            const tagValues = tags.map(tagId => [contactId, tagId]);
            await db.query(
                'INSERT INTO contact_tags (contact_id, tag_id) VALUES ?',
                [tagValues]
            );
        }
        
        res.status(201).json({ 
            success: true,
            message: 'Contact created successfully',
            contactId
        });
    } catch (error) {
        console.error('Error creating contact:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Error creating contact',
            error: error.message 
        });
    }
};

// Update contact
exports.updateContact = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ 
                success: false, 
                errors: errors.array() 
            });
        }
        
        const { tags, ...contactData } = req.body;
        const contactId = req.params.id;
        
        // Check if contact exists
        const [existing] = await db.query('SELECT id FROM contacts WHERE id = ?', [contactId]);
        if (existing.length === 0) {
            return res.status(404).json({ 
                success: false, 
                message: 'Contact not found' 
            });
        }
        
        // Build dynamic update query
        const fields = [];
        const values = [];
        const skipFields = ['id', 'created_at', 'updated_at', 'tags'];
        
        for (const [key, value] of Object.entries(contactData)) {
            if (!skipFields.includes(key) && value !== undefined) {
                fields.push(`${key} = ?`);
                values.push(value || null);
            }
        }
        
        // Only update if there are fields to update
        if (fields.length > 0) {
            values.push(contactId);
            const query = `UPDATE contacts SET ${fields.join(', ')} WHERE id = ?`;
            await db.query(query, values);
        }
        
        // Update tags
        if (tags !== undefined) {
            // Remove existing tags
            await db.query('DELETE FROM contact_tags WHERE contact_id = ?', [contactId]);
            
            // Add new tags
            if (Array.isArray(tags) && tags.length > 0) {
                const values = tags.map(tagId => [contactId, tagId]);
                await db.query(
                    'INSERT INTO contact_tags (contact_id, tag_id) VALUES ?',
                    [values]
                );
            }
        }
        
        res.json({ 
            success: true,
            message: 'Contact updated successfully' 
        });
    } catch (error) {
        console.error('Error updating contact:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Error updating contact',
            error: error.message 
        });
    }
};

// Delete contact
exports.deleteContact = async (req, res) => {
    try {
        const contactId = req.params.id;
        
        // Check if contact exists
        const [existing] = await db.query('SELECT id FROM contacts WHERE id = ?', [contactId]);
        if (existing.length === 0) {
            return res.status(404).json({ 
                success: false, 
                message: 'Contact not found' 
            });
        }
        
        // Delete contact (cascade will remove tags)
        await db.query('DELETE FROM contacts WHERE id = ?', [contactId]);
        
        res.json({ 
            success: true,
            message: 'Contact deleted successfully' 
        });
    } catch (error) {
        console.error('Error deleting contact:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Error deleting contact' 
        });
    }
};

// Bulk operations
exports.bulkUpdate = async (req, res) => {
    try {
        const { contactIds, updates } = req.body;
        
        if (!contactIds || !Array.isArray(contactIds) || contactIds.length === 0) {
            return res.status(400).json({ 
                success: false, 
                message: 'No contacts selected' 
            });
        }
        
        // Update status
        if (updates.status) {
            await db.query(
                'UPDATE contacts SET status = ? WHERE id IN (?)',
                [updates.status, contactIds]
            );
        }
        
        // Assign to user
        if (updates.assigned_to) {
            await db.query(
                'UPDATE contacts SET assigned_to = ?, assigned_at = NOW() WHERE id IN (?)',
                [updates.assigned_to, contactIds]
            );
        }
        
        // Add tags
        if (updates.addTags && Array.isArray(updates.addTags)) {
            const values = [];
            contactIds.forEach(contactId => {
                updates.addTags.forEach(tagId => {
                    values.push([contactId, tagId]);
                });
            });
            await db.query(
                'INSERT IGNORE INTO contact_tags (contact_id, tag_id) VALUES ?',
                [values]
            );
        }
        
        // Remove tags
        if (updates.removeTags && Array.isArray(updates.removeTags)) {
            await db.query(
                'DELETE FROM contact_tags WHERE contact_id IN (?) AND tag_id IN (?)',
                [contactIds, updates.removeTags]
            );
        }
        
        res.json({ 
            success: true,
            message: `${contactIds.length} contact(s) updated successfully` 
        });
    } catch (error) {
        console.error('Error bulk updating contacts:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Error updating contacts' 
        });
    }
};

// Bulk delete
exports.bulkDelete = async (req, res) => {
    try {
        const { contactIds } = req.body;
        
        if (!contactIds || !Array.isArray(contactIds) || contactIds.length === 0) {
            return res.status(400).json({ 
                success: false, 
                message: 'No contacts selected' 
            });
        }
        
        await db.query('DELETE FROM contacts WHERE id IN (?)', [contactIds]);
        
        res.json({ 
            success: true,
            message: `${contactIds.length} contact(s) deleted successfully` 
        });
    } catch (error) {
        console.error('Error bulk deleting contacts:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Error deleting contacts' 
        });
    }
};

// Import contacts
exports.importContacts = async (req, res) => {
    try {
        const { contacts, mode, updateKey } = req.body;
        
        if (!contacts || !Array.isArray(contacts) || contacts.length === 0) {
            return res.status(400).json({ 
                success: false, 
                message: 'No contacts provided' 
            });
        }

        const isUpdateMode = mode === 'update';
        const matchField = updateKey || 'email';
        
        let imported = 0;
        let updated = 0;
        let skipped = 0;
        let errors = [];

        // Get all column names from contacts table
        const [tableInfo] = await db.query('DESCRIBE contacts');
        const validColumns = tableInfo.map(col => col.Field).filter(
            col => !['id', 'created_at', 'updated_at'].includes(col)
        );
        
        for (const contact of contacts) {
            try {
                // Filter only valid columns
                const validContact = {};
                Object.keys(contact).forEach(key => {
                    if (validColumns.includes(key) && contact[key] !== null && contact[key] !== '') {
                        validContact[key] = contact[key];
                    }
                });

                if (Object.keys(validContact).length === 0) {
                    skipped++;
                    continue;
                }

                if (isUpdateMode && validContact[matchField]) {
                    // Check if contact exists
                    const [existing] = await db.query(
                        `SELECT id FROM contacts WHERE ${matchField} = ? LIMIT 1`,
                        [validContact[matchField]]
                    );

                    if (existing.length > 0) {
                        // Update existing contact
                        const contactId = existing[0].id;
                        const updateFields = [];
                        const updateValues = [];

                        Object.entries(validContact).forEach(([key, value]) => {
                            if (key !== matchField) { // Don't update the match field
                                updateFields.push(`${key} = ?`);
                                updateValues.push(value);
                            }
                        });

                        if (updateFields.length > 0) {
                            updateValues.push(contactId);
                            await db.query(
                                `UPDATE contacts SET ${updateFields.join(', ')} WHERE id = ?`,
                                updateValues
                            );
                            updated++;
                        } else {
                            skipped++;
                        }
                    } else {
                        // Insert new contact even in update mode if not found
                        const columns = Object.keys(validContact);
                        const placeholders = columns.map(() => '?').join(', ');
                        const values = Object.values(validContact);

                        await db.query(
                            `INSERT INTO contacts (${columns.join(', ')}) VALUES (${placeholders})`,
                            values
                        );
                        imported++;
                    }
                } else {
                    // Insert new contact
                    const columns = Object.keys(validContact);
                    const placeholders = columns.map(() => '?').join(', ');
                    const values = Object.values(validContact);

                    await db.query(
                        `INSERT INTO contacts (${columns.join(', ')}) VALUES (${placeholders})`,
                        values
                    );
                    imported++;
                }
            } catch (err) {
                console.error('Error processing contact:', err);
                errors.push({ 
                    contact: contact.name || contact.email || contact.phone || 'Unknown', 
                    error: err.message 
                });
            }
        }

        const total = contacts.length;
        let message;

        if (isUpdateMode) {
            message = `Updated ${updated} contact(s), added ${imported} new contact(s)`;
            if (skipped > 0) message += `, skipped ${skipped}`;
        } else {
            message = `Successfully imported ${imported} of ${total} contact(s)`;
            if (skipped > 0) message += `, skipped ${skipped}`;
        }
        
        res.json({ 
            success: true,
            message,
            imported,
            updated,
            skipped,
            total,
            errors: errors.length > 0 ? errors : undefined
        });
    } catch (error) {
        console.error('Error importing contacts:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Error importing contacts: ' + error.message
        });
    }
};

// Export contacts
exports.exportContacts = async (req, res) => {
    try {
        const format = req.query.format || 'json';
        
        // Get all columns including custom fields
        const [allColumns] = await db.query(
            `SELECT column_name, display_name 
             FROM column_config 
             WHERE column_name NOT IN ('id', 'created_at', 'updated_at')
             ORDER BY order_position`
        );
        
        // Get all contacts with tags
        const [contacts] = await db.query(
            `SELECT c.*, GROUP_CONCAT(t.name) as tags
             FROM contacts c
             LEFT JOIN contact_tags ct ON c.id = ct.contact_id
             LEFT JOIN tags t ON ct.tag_id = t.id
             GROUP BY c.id
             ORDER BY c.created_at DESC`
        );
        
        if (format === 'csv') {
            // Generate CSV with all columns
            const headers = ['ID'];
            const columnNames = ['id'];
            
            // Add all configured columns
            allColumns.forEach(col => {
                headers.push(col.display_name || col.column_name);
                columnNames.push(col.column_name);
            });
            
            // Add tags and timestamps
            headers.push('Tags', 'Created At', 'Updated At');
            
            const csvRows = [headers.join(',')];
            
            contacts.forEach(contact => {
                const row = [contact.id];
                
                // Add all column values
                columnNames.slice(1).forEach(colName => {
                    const value = contact[colName];
                    // Escape quotes and wrap in quotes
                    const escapedValue = value != null ? String(value).replace(/"/g, '""') : '';
                    row.push(`"${escapedValue}"`);
                });
                
                // Add tags and timestamps
                row.push(`"${contact.tags || ''}"`);
                row.push(contact.created_at);
                row.push(contact.updated_at);
                
                csvRows.push(row.join(','));
            });
            
            const csv = csvRows.join('\n');
            
            res.setHeader('Content-Type', 'text/csv');
            res.setHeader('Content-Disposition', 'attachment; filename=contacts.csv');
            res.send(csv);
        } else {
            // JSON format - include all fields
            const formattedContacts = contacts.map(contact => {
                const formattedContact = { ...contact };
                
                // Convert tags string to array if needed
                if (contact.tags) {
                    formattedContact.tagsArray = contact.tags.split(',');
                }
                
                return formattedContact;
            });
            
            res.json({ 
                success: true, 
                contacts: formattedContacts,
                total: contacts.length,
                columns: allColumns
            });
        }
    } catch (error) {
        console.error('Error exporting contacts:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Error exporting contacts' 
        });
    }
};

// Export selected contacts only
exports.exportSelectedContacts = async (req, res) => {
    try {
        const { format = 'json', contactIds = [] } = req.body;
        
        if (!contactIds || contactIds.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'No contacts selected for export'
            });
        }
        
        // Get all columns including custom fields
        const [allColumns] = await db.query(
            `SELECT column_name, display_name 
             FROM column_config 
             WHERE column_name NOT IN ('id', 'created_at', 'updated_at')
             ORDER BY order_position`
        );
        
        // Get selected contacts with tags
        const placeholders = contactIds.map(() => '?').join(',');
        const [contacts] = await db.query(
            `SELECT c.*, GROUP_CONCAT(t.name) as tags
             FROM contacts c
             LEFT JOIN contact_tags ct ON c.id = ct.contact_id
             LEFT JOIN tags t ON ct.tag_id = t.id
             WHERE c.id IN (${placeholders})
             GROUP BY c.id
             ORDER BY c.created_at DESC`,
            contactIds
        );
        
        if (format === 'csv') {
            // Generate CSV with all columns
            const headers = ['ID'];
            const columnNames = ['id'];
            
            // Add all configured columns
            allColumns.forEach(col => {
                headers.push(col.display_name || col.column_name);
                columnNames.push(col.column_name);
            });
            
            // Add tags and timestamps
            headers.push('Tags', 'Created At', 'Updated At');
            
            const csvRows = [headers.join(',')];
            
            contacts.forEach(contact => {
                const row = [contact.id];
                
                // Add all column values
                columnNames.slice(1).forEach(colName => {
                    const value = contact[colName];
                    // Escape quotes and wrap in quotes
                    const escapedValue = value != null ? String(value).replace(/"/g, '""') : '';
                    row.push(`"${escapedValue}"`);
                });
                
                // Add tags and timestamps
                row.push(`"${contact.tags || ''}"`);
                row.push(contact.created_at);
                row.push(contact.updated_at);
                
                csvRows.push(row.join(','));
            });
            
            const csv = csvRows.join('\n');
            
            res.setHeader('Content-Type', 'text/csv');
            res.setHeader('Content-Disposition', `attachment; filename=contacts_selected_${contacts.length}.csv`);
            res.send(csv);
        } else {
            // JSON format - include all fields
            const formattedContacts = contacts.map(contact => {
                const formattedContact = { ...contact };
                
                // Convert tags string to array if needed
                if (contact.tags) {
                    formattedContact.tagsArray = contact.tags.split(',');
                }
                
                return formattedContact;
            });
            
            res.json({ 
                success: true, 
                contacts: formattedContacts,
                total: contacts.length,
                columns: allColumns
            });
        }
    } catch (error) {
        console.error('Error exporting selected contacts:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Error exporting selected contacts' 
        });
    }
};

// Get dashboard statistics
// Get filter options (unique sources and assigned to values)
exports.getFilterOptions = async (req, res) => {
    try {
        // Get unique sources
        const [sources] = await db.query(
            `SELECT DISTINCT source 
             FROM contacts 
             WHERE source IS NOT NULL AND source != ''
             ORDER BY source`
        );
        
        // Get unique assigned_to values
        const [assignedTo] = await db.query(
            `SELECT DISTINCT assigned_to 
             FROM contacts 
             WHERE assigned_to IS NOT NULL AND assigned_to != ''
             ORDER BY assigned_to`
        );
        
        res.json({
            success: true,
            sources: sources.map(s => s.source),
            assignedTo: assignedTo.map(a => a.assigned_to)
        });
    } catch (error) {
        console.error('Error fetching filter options:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Error fetching filter options',
            error: error.message 
        });
    }
};

exports.getStatistics = async (req, res) => {
    try {
        const { startDate, endDate } = req.query;
        
        // Build date filter condition
        let dateFilter = '';
        let dateParams = [];
        if (startDate && endDate) {
            dateFilter = ' WHERE created_at >= ? AND created_at <= ?';
            dateParams = [startDate, endDate];
        }
        
        // Total contacts
        const [totalResult] = await db.query(`SELECT COUNT(*) as total FROM contacts${dateFilter}`, dateParams);
        
        // Contacts by status
        const [statusResult] = await db.query(
            `SELECT status, COUNT(*) as count 
             FROM contacts${dateFilter}
             GROUP BY status`,
            dateParams
        );
        
        // Contacts created in date range (or last 7 days if no date range)
        let recentQuery = '';
        let recentParams = [];
        if (startDate && endDate) {
            recentQuery = 'SELECT COUNT(*) as count FROM contacts WHERE created_at >= ? AND created_at <= ?';
            recentParams = [startDate, endDate];
        } else {
            recentQuery = 'SELECT COUNT(*) as count FROM contacts WHERE created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)';
        }
        const [recentResult] = await db.query(recentQuery, recentParams);
        
        // Contacts by source
        const [sourceResult] = await db.query(
            `SELECT source, COUNT(*) as count 
             FROM contacts 
             WHERE source IS NOT NULL${dateFilter ? ' AND created_at >= ? AND created_at <= ?' : ''}
             GROUP BY source`,
            dateParams
        );
        
        // Assigned vs unassigned
        const [assignedResult] = await db.query(
            `SELECT 
                SUM(CASE WHEN assigned_to IS NOT NULL THEN 1 ELSE 0 END) as assigned,
                SUM(CASE WHEN assigned_to IS NULL THEN 1 ELSE 0 END) as unassigned
             FROM contacts${dateFilter}`,
            dateParams
        );
        
        res.json({
            success: true,
            statistics: {
                total: totalResult[0].total,
                recent: recentResult[0].count,
                byStatus: statusResult,
                bySource: sourceResult,
                assigned: assignedResult[0].assigned || 0,
                unassigned: assignedResult[0].unassigned || 0
            }
        });
    } catch (error) {
        console.error('Error fetching statistics:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Error fetching statistics' 
        });
    }
};

// Bulk assign contacts
exports.bulkAssign = async (req, res) => {
    try {
        const { contactIds, assignedTo, status, assignedAt } = req.body;

        if (!contactIds || !Array.isArray(contactIds) || contactIds.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'No contacts selected'
            });
        }

        if (!assignedTo) {
            return res.status(400).json({
                success: false,
                message: 'Assigned to is required'
            });
        }

        // Update contacts
        await db.query(
            `UPDATE contacts 
             SET assigned_to = ?, status = ?, assigned_at = ?
             WHERE id IN (?)`,
            [assignedTo, status || 'Assigned', assignedAt || new Date(), contactIds]
        );

        res.json({
            success: true,
            message: `${contactIds.length} contact(s) assigned successfully`
        });
    } catch (error) {
        console.error('Error bulk assigning contacts:', error);
        res.status(500).json({
            success: false,
            message: 'Error assigning contacts'
        });
    }
};

// Bulk tag contacts
exports.bulkTag = async (req, res) => {
    try {
        const { contactIds, tagIds, action } = req.body;

        if (!contactIds || !Array.isArray(contactIds) || contactIds.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'No contacts selected'
            });
        }

        if (!tagIds || !Array.isArray(tagIds) || tagIds.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'No tags selected'
            });
        }

        if (action === 'remove') {
            // Remove tags from contacts
            await db.query(
                'DELETE FROM contact_tags WHERE contact_id IN (?) AND tag_id IN (?)',
                [contactIds, tagIds]
            );
        } else if (action === 'replace') {
            // Remove all existing tags first
            await db.query(
                'DELETE FROM contact_tags WHERE contact_id IN (?)',
                [contactIds]
            );
            // Then add new tags
            const values = [];
            contactIds.forEach(contactId => {
                tagIds.forEach(tagId => {
                    values.push([contactId, tagId]);
                });
            });
            await db.query(
                'INSERT IGNORE INTO contact_tags (contact_id, tag_id) VALUES ?',
                [values]
            );
        } else {
            // Add tags (default action)
            const values = [];
            contactIds.forEach(contactId => {
                tagIds.forEach(tagId => {
                    values.push([contactId, tagId]);
                });
            });
            await db.query(
                'INSERT IGNORE INTO contact_tags (contact_id, tag_id) VALUES ?',
                [values]
            );
        }

        res.json({
            success: true,
            message: `Tags ${action === 'remove' ? 'removed from' : action === 'replace' ? 'replaced for' : 'added to'} ${contactIds.length} contact(s)`
        });
    } catch (error) {
        console.error('Error bulk tagging contacts:', error);
        res.status(500).json({
            success: false,
            message: 'Error tagging contacts'
        });
    }
};

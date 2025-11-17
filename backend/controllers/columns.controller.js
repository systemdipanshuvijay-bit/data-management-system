const db = require('../config/database');
const { validationResult } = require('express-validator');

// Get all column configurations
exports.getAllColumns = async (req, res) => {
    try {
        const [columns] = await db.query(
            'SELECT * FROM column_config ORDER BY order_position ASC'
        );
        
        res.json({
            success: true,
            columns
        });
    } catch (error) {
        console.error('Error fetching columns:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching columns'
        });
    }
};

// Get custom columns only
exports.getCustomColumns = async (req, res) => {
    try {
        const [columns] = await db.query(
            `SELECT * FROM column_config 
             WHERE is_custom = 1
             ORDER BY order_position ASC`
        );
        
        res.json({
            success: true,
            columns
        });
    } catch (error) {
        console.error('Error fetching custom columns:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching custom columns'
        });
    }
};

// Add custom column
exports.addCustomColumn = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                errors: errors.array()
            });
        }
        
        const { columnName, displayName, dataType, isRequired } = req.body;
        
        // Sanitize column name (remove spaces, special chars)
        const sanitizedName = columnName.toLowerCase().replace(/[^a-z0-9_]/g, '_');
        
        // Check if column already exists
        const [existing] = await db.query(
            'SELECT id FROM column_config WHERE column_name = ?',
            [sanitizedName]
        );
        
        if (existing.length > 0) {
            return res.status(400).json({
                success: false,
                message: 'Column with this name already exists'
            });
        }
        
        // Get max order position
        const [maxOrder] = await db.query(
            'SELECT MAX(order_position) as max_order FROM column_config'
        );
        const nextOrder = (maxOrder[0].max_order || 0) + 1;
        
        // Check if column exists in contacts table
        const [tableColumns] = await db.query(
            `SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS 
             WHERE TABLE_SCHEMA = DATABASE() 
             AND TABLE_NAME = 'contacts' 
             AND COLUMN_NAME = ?`,
            [sanitizedName]
        );
        
        if (tableColumns.length > 0) {
            return res.status(400).json({
                success: false,
                message: `Duplicate column name '${sanitizedName}'`
            });
        }
        
        // Map data types to MySQL types
        const mysqlTypes = {
            'text': 'VARCHAR(255)',
            'number': 'DECIMAL(10,2)',
            'date': 'DATE',
            'boolean': 'BOOLEAN',
            'textarea': 'TEXT',
            'select': 'VARCHAR(100)'
        };
        
        const mysqlType = mysqlTypes[dataType] || 'VARCHAR(255)';
        
        // Add column to contacts table
        const alterQuery = `ALTER TABLE contacts ADD COLUMN ${sanitizedName} ${mysqlType} ${isRequired ? 'NOT NULL DEFAULT ""' : 'NULL'}`;
        
        try {
            await db.query(alterQuery);
        } catch (alterError) {
            console.error('Error altering table:', alterError);
            return res.status(500).json({
                success: false,
                message: 'Error adding column to database table: ' + alterError.message
            });
        }
        
        // Add to column configuration
        await db.query(
            `INSERT INTO column_config (column_name, display_name, is_visible, order_position, is_custom)
             VALUES (?, ?, 1, ?, 1)`,
            [sanitizedName, displayName, nextOrder]
        );
        
        res.status(201).json({
            success: true,
            message: 'Custom column added successfully',
            columnName: sanitizedName
        });
    } catch (error) {
        console.error('Error adding custom column:', error);
        res.status(500).json({
            success: false,
            message: 'Error adding custom column: ' + error.message
        });
    }
};

// Delete custom column
exports.deleteCustomColumn = async (req, res) => {
    try {
        const { columnName } = req.params;
        
        // Check if column is custom
        const [column] = await db.query(
            'SELECT is_custom FROM column_config WHERE column_name = ?',
            [columnName]
        );
        
        if (column.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Column not found'
            });
        }
        
        if (column[0].is_custom !== 1) {
            return res.status(400).json({
                success: false,
                message: 'Cannot delete default columns'
            });
        }
        
        // Remove from contacts table
        try {
            await db.query(`ALTER TABLE contacts DROP COLUMN ${columnName}`);
        } catch (alterError) {
            console.error('Error dropping column:', alterError);
            return res.status(500).json({
                success: false,
                message: 'Error removing column from database table'
            });
        }
        
        // Remove from column configuration
        await db.query('DELETE FROM column_config WHERE column_name = ?', [columnName]);
        
        res.json({
            success: true,
            message: 'Custom column deleted successfully'
        });
    } catch (error) {
        console.error('Error deleting custom column:', error);
        res.status(500).json({
            success: false,
            message: 'Error deleting custom column'
        });
    }
};

// Update column visibility and order
exports.updateColumns = async (req, res) => {
    try {
        const { columns } = req.body;
        
        if (!columns || !Array.isArray(columns)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid columns data'
            });
        }
        
        // Update each column
        for (const column of columns) {
            await db.query(
                `UPDATE column_config 
                 SET is_visible = ?, order_position = ?
                 WHERE column_name = ?`,
                [column.is_visible ? 1 : 0, column.order_position, column.column_name]
            );
        }
        
        res.json({
            success: true,
            message: 'Column configuration updated successfully'
        });
    } catch (error) {
        console.error('Error updating columns:', error);
        res.status(500).json({
            success: false,
            message: 'Error updating columns'
        });
    }
};

// Reset columns to default
exports.resetColumns = async (req, res) => {
    try {
        const defaultColumns = [
            ['created_at', 'Created', 1, 1],
            ['name', 'Name', 1, 2],
            ['phone', 'Phone', 1, 3],
            ['source', 'Source', 1, 4],
            ['opt_in', 'Opt In', 1, 5],
            ['assigned_at', 'Assigned At', 1, 6],
            ['assigned_to', 'Assigned To', 1, 7],
            ['tags', 'Tags', 1, 8],
            ['status', 'Status', 1, 9],
            ['email', 'Email', 1, 10]
        ];
        
        // Get custom columns before clearing
        const [customColumns] = await db.query(
            `SELECT column_name, display_name FROM column_config 
             WHERE is_custom = 1`
        );
        
        // Clear existing columns
        await db.query('DELETE FROM column_config');
        
        // Insert default columns
        await db.query(
            `INSERT INTO column_config (column_name, display_name, is_visible, order_position)
             VALUES ?`,
            [defaultColumns]
        );
        
        // Re-add custom columns with updated order
        let order = 11;
        for (const col of customColumns) {
            await db.query(
                `INSERT INTO column_config (column_name, display_name, is_visible, order_position, is_custom)
                 VALUES (?, ?, 1, ?, 1)`,
                [col.column_name, col.display_name, order++]
            );
        }
        
        res.json({
            success: true,
            message: 'Columns reset to default successfully'
        });
    } catch (error) {
        console.error('Error resetting columns:', error);
        res.status(500).json({
            success: false,
            message: 'Error resetting columns'
        });
    }
};

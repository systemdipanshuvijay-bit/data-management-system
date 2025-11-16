const mysql = require('mysql2');
const connection = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'Amit@123',
    database: 'data_management_system'
});

// Create contacts table
connection.query(`
CREATE TABLE IF NOT EXISTS contacts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100),
    phone VARCHAR(20),
    email VARCHAR(100),
    source VARCHAR(50),
    opt_in ENUM('Yes', 'No') DEFAULT 'No',
    assigned_at DATETIME,
    assigned_to VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    status VARCHAR(50) DEFAULT 'Not Assigned'
);
`, (err) => {
    if (err) throw err;
    console.log('Contacts table created');
});

// Create tags table
connection.query(`
CREATE TABLE IF NOT EXISTS tags (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE,
    color VARCHAR(7) DEFAULT '#000000',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
`, (err) => {
    if (err) throw err;
    console.log('Tags table created');
});

// Create contact_tags table for many-to-many relationship
connection.query(`
CREATE TABLE IF NOT EXISTS contact_tags (
    contact_id INT,
    tag_id INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (contact_id, tag_id),
    FOREIGN KEY (contact_id) REFERENCES contacts(id) ON DELETE CASCADE,
    FOREIGN KEY (tag_id) REFERENCES tags(id) ON DELETE CASCADE
);
`, (err) => {
    if (err) throw err;
    console.log('Contact_tags table created');
});

// Create columns configuration table
connection.query(`
CREATE TABLE IF NOT EXISTS column_config (
    id INT AUTO_INCREMENT PRIMARY KEY,
    column_name VARCHAR(50) NOT NULL,
    display_name VARCHAR(100) NOT NULL,
    is_visible BOOLEAN DEFAULT true,
    order_position INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
`, (err) => {
    if (err) throw err;
    console.log('Column configuration table created');

    // Insert default column configuration
    const defaultColumns = [
        ['created', 'Created', 1, 1],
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

    connection.query(`
        INSERT IGNORE INTO column_config (column_name, display_name, is_visible, order_position)
        VALUES ?
    `, [defaultColumns], (err) => {
        if (err) throw err;
        console.log('Default columns configured');
        connection.end();
    });
});
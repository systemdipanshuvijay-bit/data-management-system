CREATE DATABASE IF NOT EXISTS data_management_system;
USE data_management_system;

-- Users table
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Contacts table
CREATE TABLE IF NOT EXISTS contacts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100),
    phone VARCHAR(20),
    email VARCHAR(100),
    company VARCHAR(100),
    source VARCHAR(50),
    opt_in ENUM('Yes', 'No') DEFAULT 'No',
    assigned_at DATETIME,
    assigned_to VARCHAR(100),
    status VARCHAR(50) DEFAULT 'Not Assigned',
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Tags table
CREATE TABLE IF NOT EXISTS tags (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE,
    color VARCHAR(7) DEFAULT '#6366f1',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Contact_tags junction table
CREATE TABLE IF NOT EXISTS contact_tags (
    contact_id INT,
    tag_id INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (contact_id, tag_id),
    FOREIGN KEY (contact_id) REFERENCES contacts(id) ON DELETE CASCADE,
    FOREIGN KEY (tag_id) REFERENCES tags(id) ON DELETE CASCADE
);

-- Column configuration table
CREATE TABLE IF NOT EXISTS column_config (
    id INT AUTO_INCREMENT PRIMARY KEY,
    column_name VARCHAR(50) NOT NULL UNIQUE,
    display_name VARCHAR(100) NOT NULL,
    is_visible BOOLEAN DEFAULT true,
    order_position INT NOT NULL,
    is_custom BOOLEAN DEFAULT false,
    field_name VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Webhooks table
CREATE TABLE IF NOT EXISTS webhooks (
    id INT AUTO_INCREMENT PRIMARY KEY,
    webhook_id VARCHAR(255) NOT NULL UNIQUE,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    source VARCHAR(50),
    is_active BOOLEAN DEFAULT true,
    request_count INT DEFAULT 0,
    last_used TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Insert default column configuration
INSERT IGNORE INTO column_config (column_name, display_name, is_visible, order_position, field_name) VALUES
('created_at', 'Created', 1, 1, 'created_at'),
('name', 'Name', 1, 2, 'name'),
('phone', 'Phone', 1, 3, 'phone'),
('email', 'Email', 1, 4, 'email'),
('source', 'Source', 1, 5, 'source'),
('opt_in', 'Opt In', 1, 6, 'opt_in'),
('assigned_at', 'Assigned At', 1, 7, 'assigned_at'),
('assigned_to', 'Assigned To', 1, 8, 'assigned_to'),
('tags', 'Tags', 1, 9, 'tags'),
('status', 'Status', 1, 10, 'status'),
('company', 'Company', 1, 11, 'company'),
('notes', 'Notes', 0, 12, 'notes');

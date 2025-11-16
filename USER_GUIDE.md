# Data Management System - User Guide

## 🚀 Features Implemented

### ✅ **Authentication**
- Secure login and registration
- Session-based authentication
- Password encryption with bcrypt

### ✅ **Contact Management**
- Create, read, update, and delete contacts
- Search contacts by name, email, or phone
- Filter contacts by status, source, and date range
- Pagination (10, 25, 50, 100 rows per page)
- Bulk operations (delete, tag, assign)
- Tag assignment to contacts

### ✅ **Import/Export**
- **Import CSV**: Upload CSV files or paste CSV data
  - Format: `name, email, phone, source`
  - Example: `John Doe, john@example.com, 1234567890, Website`
- **Export CSV**: Download all contacts as CSV
- **Export JSON**: Download all contacts as JSON

### ✅ **Tag Management**
- Create and manage tags
- Assign colors to tags
- View contact count per tag
- Delete tags

### ✅ **Column Configuration**
- Show/hide table columns
- Drag and drop to reorder columns
- Save custom column preferences
- Reset to default configuration

### ✅ **Dashboard**
- Live statistics (total, recent, assigned/unassigned contacts)
- Interactive charts:
  - Contacts by Status (Pie Chart)
  - Contacts by Source (Bar Chart)
- Auto-refresh every 30 seconds
- Quick action buttons

### ✅ **Settings**
- Update user profile
- Change password
- Delete account

---

## 📖 How to Use

### **1. Login/Register**
1. Navigate to `http://localhost:3000`
2. Register a new account or login with existing credentials
3. After login, you'll be redirected to the dashboard

### **2. Dashboard**
- View total contacts, recent contacts (last 7 days)
- See assigned vs unassigned contacts
- View distribution charts
- Click quick action buttons to navigate

### **3. Contact Management**

#### **Add New Contact**
1. Go to **Contacts** page
2. Click **Create** button
3. Fill in the form:
   - Name (required)
   - Email (optional)
   - Phone (optional)
   - Source (optional: Website, Referral, Social Media)
   - Tags (optional: select multiple)
4. Click **Save Contact**

#### **Search Contacts**
1. Type in the search box
2. Click the search button or press Enter
3. Results will filter in real-time

#### **Edit/Delete Contact**
- Click the **edit icon** (✏️) to edit (coming soon)
- Click the **delete icon** (🗑️) to delete
- Confirm deletion when prompted

#### **Bulk Operations**
1. Select multiple contacts using checkboxes
2. Click **Bulk Actions** dropdown
3. Choose action:
   - Delete selected contacts
   - Assign to user
   - Add/remove tags

### **4. Import Contacts**

#### **Method 1: Upload CSV File**
1. Click **Import** button
2. Click **Upload CSV File**
3. Select your CSV file
4. Click **Import**

#### **Method 2: Paste CSV Data**
1. Click **Import** button
2. Paste CSV data in the text area
3. Format: Each row should be: `name, email, phone, source`
4. Click **Import**

**Example CSV:**
```
John Doe, john@example.com, 1234567890, Website
Jane Smith, jane@example.com, 9876543210, Referral
Bob Johnson, bob@example.com, 5555555555, Social Media
```

### **5. Export Contacts**

#### **Export as CSV**
1. Click **Export** dropdown
2. Select **Export as CSV**
3. File will download automatically

#### **Export as JSON**
1. Click **Export** dropdown
2. Select **Export as JSON**
3. File will download automatically

### **6. Tag Management**
1. Go to **Tag Management** page
2. Click **Create Tag** to add new tag
3. Enter tag name and select color
4. View all tags with contact counts
5. Edit or delete tags as needed

### **7. Column Configuration**
1. Go to **Column Management** page
2. **Show/Hide Columns**:
   - Toggle the switch next to each column
3. **Reorder Columns**:
   - Drag the grip icon (☰) to reorder
4. Click **Save Changes** to apply
5. Click **Reset to Default** to restore defaults

### **8. Settings**
1. Go to **Settings** page
2. **Update Profile**:
   - Change username or email
3. **Change Password**:
   - Enter current password
   - Enter new password
4. **Delete Account**:
   - Enter password to confirm
   - Account will be permanently deleted

---

## 🛠️ Technical Details

### **API Endpoints**

#### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login
- `POST /api/auth/logout` - Logout
- `GET /api/auth/user` - Get current user info

#### Contacts
- `GET /api/contacts` - List all contacts (with filters)
- `GET /api/contacts/:id` - Get single contact
- `POST /api/contacts` - Create contact
- `PUT /api/contacts/:id` - Update contact
- `DELETE /api/contacts/:id` - Delete contact
- `POST /api/contacts/bulk/update` - Bulk update
- `POST /api/contacts/bulk/delete` - Bulk delete
- `POST /api/contacts/import` - Import contacts
- `GET /api/contacts/export?format=csv|json` - Export contacts
- `GET /api/contacts/statistics` - Dashboard statistics

#### Tags
- `GET /api/tags` - List all tags
- `POST /api/tags` - Create tag
- `PUT /api/tags/:id` - Update tag
- `DELETE /api/tags/:id` - Delete tag
- `GET /api/tags/:id/contacts` - Get contacts by tag

#### Columns
- `GET /api/columns` - Get column configuration
- `PUT /api/columns` - Update column configuration
- `POST /api/columns/reset` - Reset to default

#### Settings
- `GET /api/settings` - Get user settings
- `PUT /api/settings/profile` - Update profile
- `PUT /api/settings/password` - Change password
- `DELETE /api/settings/account` - Delete account

### **Database Tables**
- `users` - User authentication
- `contacts` - Contact information
- `tags` - Tag definitions
- `contact_tags` - Many-to-many relationship
- `column_config` - Column display preferences

---

## 🎯 Future Enhancements
- Custom field creation (in progress)
- Advanced filtering
- Email integration
- Activity logs
- User roles and permissions
- Export filtering options
- Contact notes and history
- Bulk import validation
- Duplicate detection

---

## 🐛 Troubleshooting

### **Import not working?**
- Ensure CSV format is correct: `name, email, phone, source`
- Check for special characters or line breaks
- Try pasting data instead of uploading file

### **Columns not saving?**
- Ensure you click "Save Changes" after reordering
- Check browser console for errors
- Try resetting to default and reconfiguring

### **Can't login?**
- Verify database is running
- Check username and password are correct
- Clear browser cookies and try again

### **Dashboard not loading statistics?**
- Ensure you have contacts in the database
- Check browser console for API errors
- Refresh the page (Ctrl + F5)

---

## 💡 Tips
1. **Use tags** to organize contacts by categories
2. **Export regularly** to backup your data
3. **Use bulk operations** to save time on repetitive tasks
4. **Customize columns** to show only relevant information
5. **Use search** to quickly find specific contacts

---

## 📞 Support
For issues or questions, please check the browser console for error messages and refer to this guide.

---

**Version:** 1.0.0  
**Last Updated:** October 31, 2025

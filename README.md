# Data Management System

A secure data management system with authentication, contact management, tags, custom columns, and webhook integrations.

## Features

- 🔐 User Authentication (Login/Register)
- 👥 Contact Management
- 🏷️ Tag System
- 📊 Custom Columns
- 🔗 Webhook Integration
- ⚙️ Settings Management

## Tech Stack

**Frontend:**
- HTML, CSS, JavaScript
- Responsive Design

**Backend:**
- Node.js
- Express.js
- MySQL Database
- Session-based Authentication

## Project Structure

```
├── backend/              # Backend server code
│   ├── config/          # Database configuration
│   ├── controllers/     # Route controllers
│   ├── middleware/      # Authentication middleware
│   └── routes/          # API routes
├── frontend/            # Frontend static files
│   ├── assets/         # CSS, JS, images
│   └── *.html          # HTML pages
├── database.sql        # Database schema
├── init.sql           # Initial setup SQL
└── package.json       # Dependencies
```

## Installation

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd data-management-system
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   
   Create a `.env` file in the root directory:
   ```env
   DB_HOST=localhost
   DB_USER=your_db_user
   DB_PASSWORD=your_db_password
   DB_NAME=your_db_name
   SESSION_SECRET=your_session_secret
   PORT=3000
   ```

4. **Set up the database**
   
   Import the database schema:
   ```bash
   mysql -u your_user -p your_database < database.sql
   ```

5. **Start the server**
   ```bash
   npm start
   ```
   
   For development with auto-reload:
   ```bash
   npm run dev
   ```

6. **Access the application**
   
   Open your browser and navigate to: `http://localhost:3000`

## Usage

- Register a new account or login
- Add and manage contacts
- Create custom tags and columns
- Set up webhooks for data integration
- Configure system settings

## API Endpoints

- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/contacts` - Get all contacts
- `POST /api/contacts` - Create new contact
- `GET /api/tags` - Get all tags
- `POST /api/webhooks` - Create webhook
- And more...

## Documentation

- [Quick Start Guide](QUICK_START.md)
- [User Guide](USER_GUIDE.md)
- [Import Guide](IMPORT_GUIDE.md)
- [Webhooks Documentation](WEBHOOKS_DOCUMENTATION.md)

## Security

- Session-based authentication
- Password hashing with bcrypt
- SQL injection protection
- XSS protection

## License

MIT

## Contributing

Pull requests are welcome. For major changes, please open an issue first to discuss what you would like to change.

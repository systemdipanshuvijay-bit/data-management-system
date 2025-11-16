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

## Running with ngrok

To make your application accessible via an ngrok domain (useful for testing, webhooks, or remote access):

1. **Install ngrok**
   
   Download and install ngrok from [https://ngrok.com/download](https://ngrok.com/download)

2. **Update your .env file**
   
   ```env
   USE_HTTPS=true
   NGROK_URL=https://your-subdomain.ngrok-free.app
   BASE_URL=https://your-subdomain.ngrok-free.app
   ```

3. **Start your application server**
   
   ```bash
   npm start
   ```

4. **In a separate terminal, start ngrok**
   
   ```bash
   ngrok http 3000
   ```
   
   Or with a custom subdomain (requires ngrok paid plan):
   ```bash
   ngrok http 3000 --domain=your-subdomain.ngrok-free.app
   ```

5. **Update your .env with the ngrok URL**
   
   Copy the HTTPS URL from ngrok output (e.g., `https://abcd1234.ngrok-free.app`) and update your `.env` file:
   
   ```env
   NGROK_URL=https://abcd1234.ngrok-free.app
   BASE_URL=https://abcd1234.ngrok-free.app
   ```

6. **Restart your application**
   
   Stop and restart your Node.js server to apply the changes.

7. **Access via ngrok URL**
   
   Open your browser and navigate to the ngrok URL (e.g., `https://abcd1234.ngrok-free.app`)

### Important Notes for ngrok:

- The application is configured to handle HTTPS connections when `USE_HTTPS=true`
- Session cookies are automatically configured for secure connections
- The server trusts proxy headers from ngrok
- Webhooks will use the `BASE_URL` for callback URLs if configured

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

- [ngrok Setup Guide](NGROK_SETUP.md) - **Setup guide for running on ngrok domain**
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

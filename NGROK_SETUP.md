# ngrok Setup Guide

This guide will help you configure and run the Data Management System on an ngrok domain for remote access, testing webhooks, or demonstrations.

## What is ngrok?

ngrok is a tool that creates secure tunnels to your localhost, making your local application accessible from the internet via a public URL. It's particularly useful for:

- Testing webhooks from external services
- Sharing your local development with others
- Testing on real mobile devices
- Demonstrating applications without deploying

## Prerequisites

1. Node.js and npm installed
2. MySQL database set up and running
3. Application dependencies installed (`npm install`)

## Step-by-Step Setup

### 1. Install ngrok

#### Option A: Download from Website
1. Visit [https://ngrok.com/download](https://ngrok.com/download)
2. Download the version for your operating system
3. Extract and install ngrok
4. (Optional) Sign up for a free account at [https://dashboard.ngrok.com/signup](https://dashboard.ngrok.com/signup)
5. (Optional) Add your authtoken: `ngrok authtoken YOUR_AUTH_TOKEN`

#### Option B: Using Package Managers

**macOS (Homebrew):**
```bash
brew install ngrok/ngrok/ngrok
```

**Windows (Chocolatey):**
```bash
choco install ngrok
```

**Linux (Snap):**
```bash
snap install ngrok
```

### 2. Configure Your Application

Create or update your `.env` file in the root directory:

```env
# Database Configuration
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=data_management_system

# Server Configuration
PORT=3000

# Session Secret (change this to a random string)
SESSION_SECRET=your_random_secret_key_here

# Node Environment
NODE_ENV=production

# HTTPS Configuration (required for ngrok)
USE_HTTPS=true

# ngrok URL (update this after starting ngrok)
NGROK_URL=https://your-subdomain.ngrok-free.app

# Base URL for webhooks
BASE_URL=https://your-subdomain.ngrok-free.app
```

### 3. Start Your Application

Open a terminal and start your Node.js server:

```bash
npm start
```

Or for development with auto-reload:

```bash
npm run dev
```

You should see:
```
Server is running on port 3000
Environment: production
```

### 4. Start ngrok

Open a **separate terminal** and run:

```bash
ngrok http 3000
```

You'll see output like:

```
ngrok                                                                    

Session Status                online
Account                       Your Name (Plan: Free)
Version                       3.x.x
Region                        United States (us)
Latency                       -
Web Interface                 http://127.0.0.1:4040
Forwarding                    https://abcd1234.ngrok-free.app -> http://localhost:3000

Connections                   ttl     opn     rt1     rt5     p50     p90
                              0       0       0.00    0.00    0.00    0.00
```

**Copy the HTTPS forwarding URL** (e.g., `https://abcd1234.ngrok-free.app`)

#### Using a Custom Subdomain (Paid Plans)

If you have a paid ngrok plan, you can use a static subdomain:

```bash
ngrok http 3000 --domain=your-custom-subdomain.ngrok-free.app
```

### 5. Update Your .env File

Update the ngrok URLs in your `.env` file with the URL from step 4:

```env
USE_HTTPS=true
NGROK_URL=https://abcd1234.ngrok-free.app
BASE_URL=https://abcd1234.ngrok-free.app
```

### 6. Restart Your Application

Stop your Node.js server (Ctrl+C) and start it again:

```bash
npm start
```

Now you should see:

```
Server is running on port 3000
ngrok URL: https://abcd1234.ngrok-free.app
Environment: production
```

### 7. Access Your Application

Open your browser and navigate to the ngrok URL:

```
https://abcd1234.ngrok-free.app
```

**Note:** With the free ngrok plan, you may see a warning page before accessing your app. Click "Visit Site" to continue.

## Testing Webhooks

With ngrok, you can now test webhooks from external services:

1. Go to the Webhooks section in your application
2. Create a new webhook
3. Copy the webhook URL (it will automatically include your ngrok domain)
4. Use this URL in external services like Zapier, IFTTT, or custom integrations

Example webhook URL:
```
https://abcd1234.ngrok-free.app/api/webhook/your-webhook-id
```

## Monitoring Traffic

ngrok provides a web interface to inspect HTTP traffic:

1. Open `http://127.0.0.1:4040` in your browser
2. View all requests and responses
3. Replay requests for testing
4. Inspect headers, body, and timing

## Troubleshooting

### Issue: Session/Login Not Working

**Solution:** Make sure `USE_HTTPS=true` is set in your `.env` file. The application needs to know it's running behind HTTPS to configure cookies correctly.

### Issue: "Invalid Host Header" Error

**Solution:** This application is already configured to work with ngrok. Ensure you're using the HTTPS URL (not HTTP).

### Issue: ngrok URL Changes Every Time

**Solution:** 
- Free ngrok accounts get a new random URL each time you restart ngrok
- To get a static subdomain, upgrade to a paid ngrok plan
- Alternatively, use the ngrok agent's `--domain` flag (requires paid plan)

### Issue: Webhook URLs Not Showing Correct Domain

**Solution:** 
1. Ensure `BASE_URL` or `NGROK_URL` is set in your `.env` file
2. Restart your application after updating the `.env` file
3. The application will automatically use this URL for webhook endpoints

### Issue: Connection Timeout

**Solution:**
- Check that your application is running on port 3000
- Verify ngrok is forwarding to the correct port
- Check your firewall settings

### Issue: Database Connection Errors

**Solution:**
- Ensure MySQL is running
- Verify database credentials in `.env` file
- Check that the database exists and tables are created

## Security Considerations

1. **Don't share your ngrok URL publicly** if it contains sensitive data
2. **Change your SESSION_SECRET** to a strong random string
3. **Use authentication** - the app has built-in login, make sure to use it
4. **Free ngrok URLs are temporary** - they expire when you close ngrok
5. **Monitor the ngrok web interface** (http://127.0.0.1:4040) to see who's accessing your app

## Best Practices

1. **Use HTTPS URLs only** - ngrok provides both HTTP and HTTPS, always use HTTPS
2. **Keep ngrok running** - closing the terminal will close the tunnel
3. **Restart app after .env changes** - environment variables are loaded on startup
4. **Use a paid plan for production** - free plan has limitations and temporary URLs
5. **Test webhooks thoroughly** - use the ngrok inspector to debug webhook payloads

## Alternative: Using a Static Domain (Paid)

With a paid ngrok plan, you can reserve a static domain:

1. Go to [https://dashboard.ngrok.com/cloud-edge/domains](https://dashboard.ngrok.com/cloud-edge/domains)
2. Reserve a domain (e.g., `myapp.ngrok-free.app`)
3. Start ngrok with your reserved domain:
   ```bash
   ngrok http 3000 --domain=myapp.ngrok-free.app
   ```
4. Update your `.env`:
   ```env
   NGROK_URL=https://myapp.ngrok-free.app
   BASE_URL=https://myapp.ngrok-free.app
   ```

## Quick Reference

### Start Application with ngrok

**Terminal 1:**
```bash
npm start
```

**Terminal 2:**
```bash
ngrok http 3000
```

### Stop Everything

1. Press `Ctrl+C` in the ngrok terminal
2. Press `Ctrl+C` in the application terminal

### Common Commands

```bash
# View ngrok version
ngrok version

# View ngrok help
ngrok http --help

# Start with specific region
ngrok http 3000 --region us

# Start with basic auth
ngrok http 3000 --basic-auth="username:password"
```

## Additional Resources

- [ngrok Documentation](https://ngrok.com/docs)
- [ngrok Dashboard](https://dashboard.ngrok.com/)
- [ngrok Pricing](https://ngrok.com/pricing)
- [Webhook Testing Guide](WEBHOOKS_DOCUMENTATION.md)

## Support

If you encounter issues:

1. Check the ngrok web interface at http://127.0.0.1:4040
2. Check application logs in your terminal
3. Verify your `.env` configuration
4. Ensure all dependencies are installed (`npm install`)
5. Check that MySQL is running and accessible

---

**Happy tunneling! 🚀**

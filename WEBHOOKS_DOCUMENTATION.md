# API Connections & Webhooks Documentation

## Overview
The API Connections page allows you to create and manage webhooks that can receive contact data from external sources automatically.

## Features
- ✅ Generate unique webhook URLs
- ✅ Manage multiple webhooks for different sources
- ✅ Enable/disable webhooks on demand
- ✅ Track webhook usage and statistics
- ✅ Automatic contact creation from webhook data
- ✅ Support for tags and custom fields
- ✅ No authentication required for webhook endpoints (public access)

## How to Use

### 1. Create a Webhook
1. Navigate to **API Connections** page
2. Click **"Create New Webhook"** button
3. Fill in the details:
   - **Name**: A descriptive name (e.g., "Website Contact Form")
   - **Description**: Optional description of the webhook's purpose
   - **Default Source**: Default source for contacts (e.g., "Website", "Facebook")
4. Click **"Create Webhook"**
5. Copy the generated webhook URL

### 2. Configure External System
Use the webhook URL in your external application to send contact data:

**Webhook URL Format:**
```
http://your-domain:3000/api/webhook/{WEBHOOK_ID}
```

### 3. Send Data to Webhook

#### Required Fields:
- `name` (string) - Contact name

#### Optional Fields:
- `email` (string) - Email address
- `phone` (string) - Phone number
- `company` (string) - Company name
- `source` (string) - Data source (overrides webhook default)
- `status` (string) - Contact status (default: "New")
- `tags` (array) - Array of tag names

#### Example JSON Payload:
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "1234567890",
  "company": "Example Corp",
  "source": "Website Form",
  "status": "New",
  "tags": ["Lead", "Website"]
}
```

## Integration Examples

### JavaScript/Node.js
```javascript
const WEBHOOK_URL = 'http://localhost:3000/api/webhook/YOUR_WEBHOOK_ID';

const contactData = {
    name: 'John Doe',
    email: 'john.doe@example.com',
    phone: '1234567890',
    company: 'Example Corporation',
    tags: ['Lead', 'Website']
};

fetch(WEBHOOK_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(contactData)
})
.then(response => response.json())
.then(data => console.log('Success:', data))
.catch(error => console.error('Error:', error));
```

### cURL
```bash
curl -X POST "http://localhost:3000/api/webhook/YOUR_WEBHOOK_ID" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "1234567890",
    "company": "Example Corp",
    "tags": ["Lead", "Website"]
  }'
```

### PowerShell
```powershell
$webhookUrl = "http://localhost:3000/api/webhook/YOUR_WEBHOOK_ID"

$contactData = @{
    name = "Jane Smith"
    email = "jane.smith@example.com"
    phone = "9876543210"
    company = "Tech Solutions"
    tags = @("Lead", "LinkedIn")
} | ConvertTo-Json

Invoke-RestMethod -Uri $webhookUrl -Method Post -Body $contactData -ContentType "application/json"
```

### Python
```python
import requests
import json

webhook_url = "http://localhost:3000/api/webhook/YOUR_WEBHOOK_ID"

contact_data = {
    "name": "Alice Johnson",
    "email": "alice@example.com",
    "phone": "5551234567",
    "company": "Innovation Labs",
    "tags": ["Lead", "Referral"]
}

response = requests.post(
    webhook_url,
    headers={"Content-Type": "application/json"},
    data=json.dumps(contact_data)
)

print(response.json())
```

### PHP
```php
<?php
$webhookUrl = "http://localhost:3000/api/webhook/YOUR_WEBHOOK_ID";

$contactData = array(
    "name" => "Bob Wilson",
    "email" => "bob@example.com",
    "phone" => "5559876543",
    "company" => "Digital Agency",
    "tags" => array("Lead", "Email Campaign")
);

$options = array(
    'http' => array(
        'header'  => "Content-Type: application/json\r\n",
        'method'  => 'POST',
        'content' => json_encode($contactData)
    )
);

$context  = stream_context_create($options);
$result = file_get_contents($webhookUrl, false, $context);

echo $result;
?>
```

## Response Format

### Success Response (200 OK):
```json
{
  "success": true,
  "message": "Contact created successfully via webhook",
  "contactId": 123
}
```

### Error Responses:

**Missing Required Field (400 Bad Request):**
```json
{
  "success": false,
  "message": "Contact name is required"
}
```

**Invalid/Inactive Webhook (404 Not Found):**
```json
{
  "success": false,
  "message": "Webhook not found or inactive"
}
```

**Server Error (500 Internal Server Error):**
```json
{
  "success": false,
  "message": "Error processing webhook data",
  "error": "Error details"
}
```

## Webhook Management

### View Webhooks
- See all webhooks on the API Connections page
- View statistics: Total webhooks, Active webhooks, Total requests
- Each webhook shows: Name, Status, URL, Creation date, Request count, Last used

### Enable/Disable Webhooks
- Click the **Play/Pause** button to activate or deactivate a webhook
- Inactive webhooks will reject incoming requests

### Delete Webhooks
- Click the **Trash** button to permanently delete a webhook
- This action cannot be undone
- The webhook URL will no longer accept requests

### Copy Webhook URL
- Click the **Copy** button in the webhook card
- The URL is automatically copied to your clipboard

## Use Cases

1. **Website Contact Forms**: Capture form submissions automatically
2. **CRM Integration**: Sync contacts from external CRM systems
3. **Social Media Leads**: Import leads from Facebook, LinkedIn ads
4. **Email Marketing**: Import subscribers from email campaigns
5. **Event Registrations**: Capture event sign-ups
6. **Mobile Apps**: Submit contacts from mobile applications
7. **Third-party Integrations**: Connect with Zapier, Make, or other automation tools

## Security Notes

- Webhook URLs are public and do not require authentication
- Keep webhook URLs confidential to prevent unauthorized access
- Consider implementing IP whitelisting for production use
- Monitor webhook activity regularly
- Disable webhooks that are no longer in use

## Testing

Use the provided test scripts:
- `test-webhook.ps1` - PowerShell test script
- `test-webhook-example.js` - JavaScript test example

1. Create a webhook in the UI
2. Copy the webhook ID
3. Replace `WEBHOOK_ID` in the test script
4. Run the script to test the webhook

## Troubleshooting

**Webhook not receiving data:**
- Verify the webhook is active (green badge)
- Check the webhook URL is correct
- Ensure Content-Type header is set to "application/json"
- Verify the request body includes the "name" field

**Data not appearing in contacts:**
- Check server logs for errors
- Verify database connection
- Ensure the webhook ID is valid

**Tags not being created:**
- Tags are automatically created if they don't exist
- Verify tags array is properly formatted

## API Reference

### Create Webhook
```
POST /api/webhooks
Content-Type: application/json

{
  "name": "Webhook Name",
  "description": "Description",
  "source": "Default Source"
}
```

### Get All Webhooks
```
GET /api/webhooks
```

### Update Webhook
```
PUT /api/webhooks/:webhookId
Content-Type: application/json

{
  "name": "Updated Name",
  "is_active": true
}
```

### Delete Webhook
```
DELETE /api/webhooks/:webhookId
```

### Receive Webhook Data (Public)
```
POST /api/webhook/:webhookId
Content-Type: application/json

{
  "name": "Contact Name",
  "email": "email@example.com",
  ...
}
```

## Support

For issues or questions:
1. Check the server console logs
2. Verify database connectivity
3. Review the API documentation
4. Test with the provided example scripts

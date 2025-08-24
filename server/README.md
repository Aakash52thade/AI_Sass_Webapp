# AI SaaS Backend Server

## Setup Instructions

### 1. Environment Variables
Create a `.env` file in the server directory with the following variables:

```env
# Database Configuration
DATABASE_URL=your_neon_database_connection_string_here

# AI API Configuration
GEMINI_API_KEY=your_gemini_api_key_here
FAL_KEY=your_fal_api_key_here

# Clerk Configuration
CLERK_SECRET_KEY=your_clerk_secret_key_here
CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key_here

# Server Configuration
PORT=4000
```

### 2. Database Setup
1. Create a Neon database account at https://neon.tech
2. Get your connection string
3. Run the SQL script in `setup-database.sql` to create the necessary tables

### 3. Install Dependencies
```bash
npm install
```

### 4. Start the Server
```bash
npm run server
```

## API Endpoints

### POST /api/ai/generate-article
Generates an article using AI based on the provided prompt.

**Headers:**
- `Authorization: Bearer <your_clerk_token>`

**Body:**
```json
{
    "prompt": "impact of ai on jobs",
    "length": 4000
}
```

**Response:**
```json
{
    "success": true,
    "content": "Generated article content..."
}
```

## Troubleshooting

### Common Issues:

1. **Database Connection Error**
   - Check your `DATABASE_URL` in `.env`
   - Ensure your Neon database is running
   - Verify the database table exists

2. **Authentication Error**
   - Check your Clerk configuration
   - Ensure you're sending the correct Bearer token
   - Verify the token hasn't expired

3. **AI API Error**
   - Check your `GEMINI_API_KEY` in `.env`
   - Ensure you have sufficient API credits
   - Verify the API endpoint is correct

4. **CORS Error**
   - The server includes CORS middleware
   - Ensure your frontend is making requests from an allowed origin

### Testing with Postman:

1. Set the request method to `POST`
2. Set the URL to `http://localhost:4000/api/ai/generate-article`
3. Add headers:
   - `Content-Type: application/json`
   - `Authorization: Bearer <your_clerk_token>`
4. Set the body to raw JSON with your prompt and length
5. Send the request

## File Structure

- `server.js` - Main server file
- `routes/aiRoutes.js` - AI-related routes
- `controllers/aiController.js` - AI generation logic
- `middlewares/auth.js` - Authentication middleware
- `config/db.js` - Database configuration
- `setup-database.sql` - Database setup script

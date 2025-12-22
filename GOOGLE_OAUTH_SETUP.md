# Google OAuth Setup Guide

## Prerequisites

1. Google Cloud Console account
2. OAuth 2.0 credentials (Client ID and Client Secret)

## Setup Steps

### 1. Create Google OAuth Credentials

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable Google+ API
4. Go to "Credentials" → "Create Credentials" → "OAuth client ID"
5. Choose "Web application"
6. Add authorized redirect URIs:
   - `http://localhost:3007/auth/google/callback` (for development)
   - `https://yourdomain.com/auth/google/callback` (for production)
7. Copy the Client ID and Client Secret

### 2. Configure Environment Variables

Add the following to your `.env` file:

```env
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
GOOGLE_CALLBACK_URL=http://localhost:3007/auth/google/callback
FRONTEND_URL=http://localhost:3002
```

### 3. Backend Endpoints

- **GET `/auth/google`** - Initiates Google OAuth flow
- **GET `/auth/google/callback`** - Handles Google OAuth callback

### 4. Frontend Integration

The Google authentication component is located at:
- `frontend/src/components/auth/GoogleAuth.tsx`

It's automatically integrated into the login/registration flow.

## How It Works

1. User clicks "CONTINUE WITH GOOGLE"
2. Redirects to Google OAuth consent screen
3. User authorizes the application
4. Google redirects back to `/auth/google/callback`
5. Backend creates/finds user and generates JWT token
6. Redirects to frontend with token and user data
7. Frontend stores token and redirects based on user role

## Notes

- Users are automatically created if they don't exist
- Email is automatically verified for Google users
- Auth method is set to `GOOGLE` in the database


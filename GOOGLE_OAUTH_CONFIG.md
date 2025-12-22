# Google OAuth Configuration

## Your Google OAuth Client Details

**Client ID:** `508116658258-1k7uhbfvgbrpg1oap3v7rtoun5narsvj.apps.googleusercontent.com`

## Required Configuration

### 1. Google Cloud Console Setup

In your Google Cloud Console OAuth client settings, you need to add:

**Authorized redirect URIs:**
```
http://localhost:3007/auth/google/callback
```

**Authorized JavaScript origins (already configured):**
```
http://localhost:3002
```

### 2. Backend Environment Variables

Add these to your `backend/.env` file:

```env
# Google OAuth Configuration
GOOGLE_CLIENT_ID=508116658258-1k7uhbfvgbrpg1oap3v7rtoun5narsvj.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-client-secret-here
GOOGLE_CALLBACK_URL=http://localhost:3007/auth/google/callback
FRONTEND_URL=http://localhost:3002
```

**Important:** Replace `your-client-secret-here` with your actual Client Secret from Google Cloud Console.

### 3. How to Get Your Client Secret

1. Go to Google Cloud Console
2. Navigate to your OAuth client
3. In the "Client secrets" section, you'll see your secret (partially masked)
4. Click the copy icon or download icon to get the full secret
5. Add it to your `.env` file

### 4. Testing

After adding the environment variables:
1. Restart your backend server
2. Go to the login page
3. Click "CONTINUE WITH GOOGLE"
4. You should be redirected to Google's consent screen
5. After authorization, you'll be redirected back and logged in

## Production Setup

For production, update:
- `GOOGLE_CALLBACK_URL` to your production backend URL
- `FRONTEND_URL` to your production frontend URL
- Add production URLs to Google Cloud Console authorized redirect URIs


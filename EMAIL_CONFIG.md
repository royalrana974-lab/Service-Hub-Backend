# Email Configuration with Nodemailer

This application uses nodemailer to send emails. Configure the following environment variables in your `.env` file:

## SMTP Configuration

```env
# SMTP Server Settings
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
SMTP_FROM=noreply@servicehub.com
```

## Gmail Setup (Recommended for Development)

1. **Enable 2-Step Verification** on your Google account
2. **Generate App Password**:
   - Go to Google Account Settings
   - Security → 2-Step Verification → App passwords
   - Generate a new app password for "Mail"
   - Use this password in `SMTP_PASS`

## Other Email Providers

### Outlook/Hotmail
```env
SMTP_HOST=smtp-mail.outlook.com
SMTP_PORT=587
SMTP_SECURE=false
```

### Yahoo
```env
SMTP_HOST=smtp.mail.yahoo.com
SMTP_PORT=587
SMTP_SECURE=false
```

### Custom SMTP
```env
SMTP_HOST=your-smtp-server.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-username
SMTP_PASS=your-password
```

## Email Features

The email service supports:
- Email verification OTP
- Password reset emails
- Booking confirmation emails
- Booking status update emails

## API Endpoints

- `POST /auth/email/send-verification` - Send email verification OTP
- `POST /auth/email/verify` - Verify email with OTP

## Testing

In development mode, the OTP will be returned in the API response for testing purposes.

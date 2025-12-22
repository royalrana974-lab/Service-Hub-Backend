/**
 * Simple email test script
 * Run with: node test-email.js
 */
require('dotenv').config();
const nodemailer = require('nodemailer');

const smtpHost = process.env.SMTP_HOST || 'smtp.gmail.com';
const smtpPort = parseInt(process.env.SMTP_PORT || '587');
const smtpSecure = process.env.SMTP_SECURE === 'true';
const smtpUser = process.env.SMTP_USER;
const smtpPass = process.env.SMTP_PASS;

console.log('Email Configuration:');
console.log(`Host: ${smtpHost}`);
console.log(`Port: ${smtpPort}`);
console.log(`Secure: ${smtpSecure}`);
console.log(`User: ${smtpUser ? '***configured***' : '❌ NOT CONFIGURED'}`);
console.log(`Pass: ${smtpPass ? '***configured***' : '❌ NOT CONFIGURED'}`);
console.log('');

if (!smtpUser || !smtpPass) {
  console.error('❌ SMTP credentials not configured!');
  process.exit(1);
}

const transporter = nodemailer.createTransport({
  host: smtpHost,
  port: smtpPort,
  secure: smtpSecure,
  auth: {
    user: smtpUser,
    pass: smtpPass,
  },
});

async function testEmail() {
  try {
    console.log('Verifying SMTP connection...');
    await transporter.verify();
    console.log('✅ SMTP connection verified!');
    
    console.log('Sending test email...');
    const info = await transporter.sendMail({
      from: `SERVICEHUB <${smtpUser}>`,
      to: smtpUser, // Send to yourself for testing
      subject: 'Test Email from SERVICEHUB',
      html: `
        <h1>Test Email</h1>
        <p>This is a test email from SERVICEHUB.</p>
        <p>If you receive this, your email configuration is working correctly!</p>
      `,
    });
    
    console.log('✅ Test email sent successfully!');
    console.log(`Message ID: ${info.messageId}`);
    console.log(`Response: ${info.response}`);
  } catch (error) {
    console.error('❌ Error sending email:');
    console.error(`Error code: ${error.code}`);
    console.error(`Error message: ${error.message}`);
    if (error.response) {
      console.error(`SMTP Response: ${error.response}`);
    }
    process.exit(1);
  }
}

testEmail();

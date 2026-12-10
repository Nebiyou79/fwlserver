const path = require('path');

require('dotenv').config({
  path: path.join(__dirname, '../.env'),
  override: true
});

const nodemailer = require('nodemailer');

async function testEmail() {
  try {
    console.log('====================================');
    console.log('FINANCE WORLD SMTP TEST');
    console.log('====================================');

    const host = process.env.SMTP_HOST;
    const port = Number(process.env.SMTP_PORT || 465);
    const user = process.env.SMTP_USER;
    const password = process.env.SMTP_PASSWORD;

    if (!host || !user || !password) {
      throw new Error('Missing SMTP configuration in .env');
    }

    console.log('SMTP Host:', host);
    console.log('SMTP Port:', port);
    console.log('SMTP Username:', user);
    console.log('SSL Enabled:', port === 465);
    console.log('Password Configured:', Boolean(password));
    console.log('Password Length:', password.length);

    const transporter = nodemailer.createTransport({
      host: host,
      port: port,
      secure: port === 465,

      auth: {
        user: user,
        pass: password
      },

      connectionTimeout: 15000,
      greetingTimeout: 15000,
      socketTimeout: 30000
    });

    console.log('Testing SMTP authentication...');

    await transporter.verify();

    console.log('====================================');
    console.log('SMTP CONNECTION: PASSED');
    console.log('SMTP AUTHENTICATION: PASSED');
    console.log('No email sent.');
    console.log('====================================');

  } catch (error) {
    console.error('====================================');
    console.error('SMTP TEST FAILED');
    console.error('Error:', error.message);
    console.error('Error Code:', error.code);
    console.error('Response Code:', error.responseCode);
    console.error('Command:', error.command);

    if (error.responseCode === 535) {
      console.error('The SMTP server rejected your credentials.');
      console.error('Verify your mailbox username and password.');
    }

    console.error('====================================');

    process.exitCode = 1;
  }
}

testEmail();
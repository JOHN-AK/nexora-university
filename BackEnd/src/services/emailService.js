import { Resend } from 'resend';
import config from '../config/env.js';

/**
 * Resend Email Service for Nexora University CCMS
 */
const resendApiKey = process.env.RESEND_API_KEY;
const resend = resendApiKey ? new Resend(resendApiKey) : null;

const emailFrom = process.env.EMAIL_FROM || 'Nexora University <onboarding@resend.dev>';
const frontendUrl = process.env.FRONTEND_URL || config.clientOrigin || 'http://localhost:3000';

/**
 * Send Account Activation Email
 * @param {Object} recipient - { email, fullName, role }
 * @param {string} rawToken - Single-use plain-text activation token
 */
export const sendActivationEmail = async (recipient, rawToken) => {
  try {
    if (!resend) {
      console.warn('⚠️ RESEND_API_KEY is not configured. Skipping live email send.');
      return { success: false, reason: 'RESEND_API_KEY not configured' };
    }

    const activationLink = `${frontendUrl}/activate?token=${rawToken}`;
    const roleTitle = recipient.role === 'faculty' ? 'Faculty Member' : 'Student Scholar';

    const htmlContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: 'Inter', Arial, sans-serif; background-color: #05060a; color: #ffffff; margin: 0; padding: 0; }
            .container { max-width: 600px; margin: 40px auto; background: #0f172a; border-radius: 24px; border: 1px solid #1e293b; overflow: hidden; box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.5); }
            .header { background: linear-gradient(135deg, #2563eb, #4f46e5); padding: 32px; text-align: center; }
            .content { padding: 32px; }
            .button { display: inline-block; background: #2563eb; color: #ffffff !important; font-weight: 600; text-decoration: none; padding: 14px 28px; border-radius: 12px; margin: 24px 0; box-shadow: 0 10px 15px -3px rgba(37, 99, 235, 0.4); }
            .footer { padding: 24px; text-align: center; font-size: 12px; color: #64748b; border-top: 1px solid #1e293b; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1 style="margin: 0; font-size: 24px; font-weight: 800; color: #ffffff;">Nexora University</h1>
              <p style="margin: 8px 0 0 0; font-size: 12px; color: #93c5fd; letter-spacing: 1px; text-transform: uppercase;">Learn. Innovate. Lead.</p>
            </div>
            <div class="content">
              <h2 style="margin-top: 0; font-size: 20px; color: #ffffff;">Welcome to Nexora, ${recipient.fullName}!</h2>
              <p style="color: #cbd5e1; font-size: 14px; line-height: 1.6;">
                An institutional account has been successfully provisioned for you as a <strong>${roleTitle}</strong> at Nexora University.
              </p>
              <p style="color: #cbd5e1; font-size: 14px; line-height: 1.6;">
                To activate your account and securely create your password, please click the button below:
              </p>
              <div style="text-align: center;">
                <a href="${activationLink}" class="button">Activate My Account</a>
              </div>
              <p style="color: #94a3b8; font-size: 12px; line-height: 1.5; margin-top: 24px;">
                This invitation link is valid for <strong>24 hours</strong> and can only be used once. If you did not expect this invitation, please report it immediately to security@nexora.edu.
              </p>
            </div>
            <div class="footer">
              <p>© ${new Date().getFullYear()} Nexora University CCMS. All rights reserved.</p>
            </div>
          </div>
        </body>
      </html>
    `;

    const textContent = `
      Nexora University — Learn. Innovate. Lead.

      Welcome, ${recipient.fullName}!

      An institutional account has been successfully provisioned for you as a ${roleTitle} at Nexora University.

      Please activate your account and create your password using the following link:
      ${activationLink}

      This invitation link is valid for 24 hours.
    `;

    const data = await resend.emails.send({
      from: emailFrom,
      to: [recipient.email],
      subject: `Activate Your Nexora University ${roleTitle} Account`,
      html: htmlContent,
      text: textContent,
    });

    return { success: true, data };
  } catch (error) {
    console.error('Failed to send activation email via Resend:', error.message);
    return { success: false, reason: error.message };
  }
};

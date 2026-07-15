import nodemailer from "nodemailer";
import { logger } from "./logger.js";

let transporter;

const getTransporter = () => {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT) || 587,
      secure: Number(process.env.SMTP_PORT) === 465,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }
  return transporter;
};

/**
 * Sends an email. In development, if SMTP isn't configured, logs the
 * email to the console instead of throwing — keeps local dev unblocked.
 */
export const sendEmail = async ({ to, subject, html }) => {
  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
    logger.warn(`SMTP not configured. Would have sent email to ${to}: ${subject}`);
    logger.warn(html);
    return;
  }

  await getTransporter().sendMail({
    from: process.env.EMAIL_FROM,
    to,
    subject,
    html,
  });
};

export const buildVerificationEmail = (name, link) => `
  <div style="font-family: sans-serif; max-width: 480px; margin: auto;">
    <h2>Welcome, ${name}!</h2>
    <p>Please verify your email address to activate your account.</p>
    <a href="${link}" style="display:inline-block;padding:12px 20px;background:#4F46E5;color:#fff;border-radius:8px;text-decoration:none;">Verify Email</a>
    <p>This link expires in ${process.env.EMAIL_VERIFICATION_TOKEN_EXPIRY_MIN || 60} minutes.</p>
  </div>
`;

export const buildResetPasswordEmail = (name, link) => `
  <div style="font-family: sans-serif; max-width: 480px; margin: auto;">
    <h2>Hi ${name},</h2>
    <p>We received a request to reset your password. Click below to set a new one.</p>
    <a href="${link}" style="display:inline-block;padding:12px 20px;background:#4F46E5;color:#fff;border-radius:8px;text-decoration:none;">Reset Password</a>
    <p>If you didn't request this, you can safely ignore this email.</p>
    <p>This link expires in ${process.env.PASSWORD_RESET_TOKEN_EXPIRY_MIN || 30} minutes.</p>
  </div>
`;

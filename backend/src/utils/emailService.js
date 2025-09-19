import nodemailer from 'nodemailer';
import { logger } from './logger.js';
import dotenv from "dotenv";
dotenv.config();

class EmailService {
  constructor() {
    this.transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: process.env.SMTP_PORT,
      secure: false, // true for 465, false for other ports
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }

  async sendPasswordResetEmail(email, resetToken) {
    try {
      const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}`;
      
      const mailOptions = {
        from: process.env.SMTP_USER,
        to: email,
        subject: 'Password Reset - Grip Investment Platform',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #2563eb;">Password Reset Request</h2>
            <p>You requested a password reset for your Grip Investment Platform account.</p>
            <p>Click the button below to reset your password:</p>
            <a href="${resetUrl}" style="background-color: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; display: inline-block; margin: 20px 0;">
              Reset Password
            </a>
            <p>This link will expire in 1 hour.</p>
            <p>If you didn't request this reset, please ignore this email.</p>
            <hr style="margin: 30px 0; border: none; border-top: 1px solid #e5e7eb;">
            <p style="color: #6b7280; font-size: 14px;">
              Grip Investment Platform<br>
              This is an automated message, please do not reply.
            </p>
          </div>
        `
      };

      await this.transporter.sendMail(mailOptions);
      logger.info(`Password reset email sent to ${email}`);
      return true;
    } catch (error) {
      logger.error('Failed to send password reset email:', error);
      throw new Error('Failed to send password reset email');
    }
  }

  async sendWelcomeEmail(email, firstName) {
    try {
      const mailOptions = {
        from: process.env.SMTP_USER,
        to: email,
        subject: 'Welcome to Grip Investment Platform!',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #2563eb;">Welcome to Grip Investment Platform!</h2>
            <p>Hi ${firstName},</p>
            <p>Thank you for joining our investment platform. You can now:</p>
            <ul>
              <li>Browse our investment products</li>
              <li>Make investments with competitive returns</li>
              <li>Track your portfolio performance</li>
              <li>Get AI-powered investment insights</li>
            </ul>
            <p>Start your investment journey today!</p>
            <a href="${process.env.FRONTEND_URL}/dashboard" style="background-color: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; display: inline-block; margin: 20px 0;">
              Go to Dashboard
            </a>
            <hr style="margin: 30px 0; border: none; border-top: 1px solid #e5e7eb;">
            <p style="color: #6b7280; font-size: 14px;">
              Grip Investment Platform<br>
              This is an automated message, please do not reply.
            </p>
          </div>
        `
      };

      await this.transporter.sendMail(mailOptions);
      logger.info(`Welcome email sent to ${email}`);
      return true;
    } catch (error) {
      logger.error('Failed to send welcome email:', error);
      // Don't throw error for welcome email as it's not critical
      return false;
    }
  }

  async sendInvestmentConfirmation(email, investmentData) {
    try {
      const mailOptions = {
        from: process.env.SMTP_USER,
        to: email,
        subject: 'Investment Confirmation - Grip Investment Platform',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #2563eb;">Investment Confirmation</h2>
            <p>Your investment has been successfully processed!</p>
            <div style="background-color: #f9fafb; padding: 20px; border-radius: 8px; margin: 20px 0;">
              <h3>Investment Details:</h3>
              <p><strong>Product:</strong> ${investmentData.productName}</p>
              <p><strong>Amount:</strong> ₹${investmentData.amount}</p>
              <p><strong>Expected Return:</strong> ${investmentData.expectedReturn}%</p>
              <p><strong>Maturity Date:</strong> ${investmentData.maturityDate}</p>
            </div>
            <p>You can track your investment in your dashboard.</p>
            <a href="${process.env.FRONTEND_URL}/investments" style="background-color: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; display: inline-block; margin: 20px 0;">
              View Investments
            </a>
            <hr style="margin: 30px 0; border: none; border-top: 1px solid #e5e7eb;">
            <p style="color: #6b7280; font-size: 14px;">
              Grip Investment Platform<br>
              This is an automated message, please do not reply.
            </p>
          </div>
        `
      };

      await this.transporter.sendMail(mailOptions);
      logger.info(`Investment confirmation email sent to ${email}`);
      return true;
    } catch (error) {
      logger.error('Failed to send investment confirmation email:', error);
      return false;
    }
  }
}

export const emailService = new EmailService();

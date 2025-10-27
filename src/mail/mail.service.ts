import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';
import { Transporter } from 'nodemailer';

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private transporter: Transporter;

  constructor(private configService: ConfigService) {
    const mailUser = this.configService.get('MAIL_USER');
    const mailPassword = this.configService.get('MAIL_PASSWORD');

    // Configure nodemailer with optional authentication
    // For Mailpit (dev), no auth is needed. For production SMTP, auth is required.
    const transportConfig: any = {
      host: this.configService.get('MAIL_HOST'),
      port: this.configService.get('MAIL_PORT'),
    };

    // Only add auth if credentials are provided
    if (mailUser && mailPassword) {
      transportConfig.auth = {
        user: mailUser,
        pass: mailPassword,
      };
    }

    this.transporter = nodemailer.createTransport(transportConfig);
  }

  async sendPatientConfirmation(email: string, name: string): Promise<void> {
    try {
      const mailOptions = {
        from: this.configService.get('MAIL_FROM'),
        to: email,
        subject: 'Patient Registration Confirmation',
        html: `
          <div style="font-family: Arial, sans-serif; padding: 20px;">
            <h2>Welcome to Our Healthcare System!</h2>
            <p>Dear ${name},</p>
            <p>Thank you for registering with us. Your registration has been successfully completed.</p>
            <p>We have received your information and will contact you shortly if needed.</p>
            <br>
            <p>Best regards,</p>
            <p><strong>Healthcare Team</strong></p>
          </div>
        `,
      };

      await this.transporter.sendMail(mailOptions);
      this.logger.log(`Confirmation email sent to ${email}`);
    } catch (error) {
      this.logger.error(
        `Error sending email to ${email}: ${error.message}`,
        error.stack,
      );
      // Don't throw error to prevent blocking the registration process
    }
  }
}

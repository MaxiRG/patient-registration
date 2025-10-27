import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';
import { Transporter } from 'nodemailer';

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private transporter: Transporter;

  constructor(private configService: ConfigService) {
    // Configure nodemailer with Mailtrap (or any SMTP service)
    this.transporter = nodemailer.createTransport({
      host: this.configService.get('MAIL_HOST'),
      port: this.configService.get('MAIL_PORT'),
      auth: {
        user: this.configService.get('MAIL_USER'),
        pass: this.configService.get('MAIL_PASSWORD'),
      },
    });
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

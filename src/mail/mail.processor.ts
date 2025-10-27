import { Process, Processor } from '@nestjs/bull';
import { Logger } from '@nestjs/common';
import { Job } from 'bull';
import { MailService } from './mail.service';

export interface EmailJobData {
  email: string;
  name: string;
}

@Processor('email')
export class MailProcessor {
  private readonly logger = new Logger(MailProcessor.name);

  constructor(private mailService: MailService) {}

  @Process('patient-confirmation')
  async handlePatientConfirmation(job: Job<EmailJobData>) {
    this.logger.log(
      `Processing patient confirmation email for: ${job.data.email}`,
    );
    await this.mailService.sendPatientConfirmation(
      job.data.email,
      job.data.name,
    );
  }
}

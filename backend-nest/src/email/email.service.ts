import { Injectable, Logger } from '@nestjs/common';
import * as nodemailer from 'nodemailer';

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);

  private transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASSWORD,
    },
  });

  async sendTaskCreatedEmail(
    email: string,
    taskTitle: string,
  ): Promise<void> {
    try {
      await this.transporter.sendMail({
        from: `"Task Management App" <${process.env.EMAIL_USER}>`,
        to: email,
        subject: 'Task Created Successfully',
        html: `
          <h2>Task Created Successfully</h2>
          <p>Your task has been created successfully.</p>
          <p><strong>Task:</strong> ${taskTitle}</p>
          <p>Thank you for using Task Management App.</p>
        `,
      });

      this.logger.log(`Task creation email sent to ${email}`);
    } catch (error) {
      this.logger.error(
        `Failed to send task creation email: ${error.message}`,
      );
    }
  }

  async sendTaskCompletedEmail(
    email: string,
    taskTitle: string,
  ): Promise<void> {
    try {
      await this.transporter.sendMail({
        from: `"Task Management App" <${process.env.EMAIL_USER}>`,
        to: email,
        subject: 'Task Completed Successfully',
        html: `
          <h2>Task Completed 🎉</h2>
          <p>Your task has been marked as completed.</p>
          <p><strong>Task:</strong> ${taskTitle}</p>
          <p>Great job!</p>
        `,
      });

      this.logger.log(`Task completion email sent to ${email}`);
    } catch (error) {
      this.logger.error(
        `Failed to send task completion email: ${error.message}`,
      );
    }
  }
}

// src/mail/mail.service.ts
import { Injectable } from '@nestjs/common';
import { MailerService } from '@nestjs-modules/mailer';

@Injectable()
export class MailService {
  constructor(private mailerService: MailerService) {}

  async sendStudentCredentials(
    studentName: string,
    studentEmail: string,
    password: string,
    teacherName: string,
  ): Promise<void> {
    await this.mailerService.sendMail({
      to: studentEmail,
      subject: 'Welcome to E-Learning Platform — Your Login Credentials',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="UTF-8">
          <style>
            body { font-family: Arial, sans-serif; background: #f4f4f4; margin: 0; padding: 0; }
            .container { max-width: 560px; margin: 40px auto; background: #ffffff; border-radius: 10px; overflow: hidden; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
            .header { background: #4F46E5; padding: 30px; text-align: center; }
            .header h1 { color: #ffffff; margin: 0; font-size: 24px; }
            .body { padding: 30px; }
            .body p { color: #333333; line-height: 1.7; font-size: 15px; }
            .creds { background: #F0F0FF; border-left: 4px solid #4F46E5; padding: 16px 20px; border-radius: 6px; margin: 20px 0; }
            .creds p { margin: 6px 0; font-size: 15px; color: #333; }
            .creds strong { color: #4F46E5; }
            .footer { background: #f4f4f4; text-align: center; padding: 16px; font-size: 12px; color: #999; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Welcome to E-Learning Platform</h1>
            </div>
            <div class="body">
              <p>Hello <strong>${studentName}</strong>,</p>
              <p>
                Your teacher <strong>${teacherName}</strong> has created an account for you
                on the E-Learning Platform. Here are your login credentials:
              </p>
              <div class="creds">
                <p>Email: <strong>${studentEmail}</strong></p>
                <p>Password: <strong>${password}</strong></p>
              </div>
              <p>Please login and change your password as soon as possible.</p>
              <p>You will be able to see all your assigned courses after login.</p>
              <p>Best regards,<br>E-Learning Platform Team</p>
            </div>
            <div class="footer">
              This is an automated email. Please do not reply.
            </div>
          </div>
        </body>
        </html>
      `,
    });
  }

  async sendCourseAssignmentEmail(
    studentName: string,
    studentEmail: string,
    courseTitle: string,
    teacherName: string,
  ): Promise<void> {
    await this.mailerService.sendMail({
      to: studentEmail,
      subject: `New Course Assigned — ${courseTitle}`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="UTF-8">
          <style>
            body { font-family: Arial, sans-serif; background: #f4f4f4; margin: 0; padding: 0; }
            .container { max-width: 560px; margin: 40px auto; background: #ffffff; border-radius: 10px; overflow: hidden; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
            .header { background: #059669; padding: 30px; text-align: center; }
            .header h1 { color: #ffffff; margin: 0; font-size: 22px; }
            .body { padding: 30px; }
            .body p { color: #333333; line-height: 1.7; font-size: 15px; }
            .course-box { background: #ECFDF5; border-left: 4px solid #059669; padding: 16px 20px; border-radius: 6px; margin: 20px 0; }
            .footer { background: #f4f4f4; text-align: center; padding: 16px; font-size: 12px; color: #999; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>New Course Assigned!</h1>
            </div>
            <div class="body">
              <p>Hello <strong>${studentName}</strong>,</p>
              <p>
                Your teacher <strong>${teacherName}</strong> has assigned you 
                a new course on the E-Learning Platform:
              </p>
              <div class="course-box">
                <p style="margin:0; font-size: 18px; font-weight: bold; color: #059669;">${courseTitle}</p>
              </div>
              <p>Login to your account to start learning!</p>
              <p>Best regards,<br>E-Learning Platform Team</p>
            </div>
            <div class="footer">
              This is an automated email. Please do not reply.
            </div>
          </div>
        </body>
        </html>
      `,
    });
  }
}
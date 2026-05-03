// src/teacher/teacher.module.ts
import { Module } from '@nestjs/common';
import { TeacherService } from './teacher.service';
import { UsersModule } from '../users/users.module';
import { MailModule } from '../mail/mail.module';
import { CoursesModule } from '../courses/courses.module';
import { TeacherController } from './teacher.controller';

@Module({
  imports: [UsersModule, MailModule, CoursesModule],
  controllers: [TeacherController],
  providers: [TeacherService],
})
export class TeacherModule {}
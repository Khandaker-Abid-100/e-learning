import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { AdminModule } from './admin/admin.module';
import { VideosModule } from './videos/videos.module';
import { GoogleDriveModule } from './google-drive/google-drive.module';
import { AppController } from './app.controller';
import { CoursesModule } from './courses/courses.module';
import { ModulesModule } from './modules/modules.module';
import { CloudinaryModule } from './cloudinary/cloudinary.module';
import { AppService } from './app.service';
import { AdminService } from './admin/admin.service';
import { AdminController } from './admin/admin.controller';
import { UploadModule } from './upload/upload.module';
import { MailModule } from './mail/mail.module';
import { TeacherModule } from './teacher/teacher.module';
import { StudentModule } from './student/student.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),

   MongooseModule.forRootAsync({
  imports: [ConfigModule],
  useFactory: (config: ConfigService) => ({
    uri: config.get<string>('MONGODB_URI'),
    family: 4,  // ← force IPv4
    serverSelectionTimeoutMS: 10000,
  }),
  inject: [ConfigService],
}),

    AuthModule,
    UsersModule,
    AdminModule,
    VideosModule,
    GoogleDriveModule,
    CoursesModule,
    ModulesModule,
    UploadModule,
    CloudinaryModule,
    MailModule,
    TeacherModule,
    StudentModule,
  ],
})
export class AppModule {}

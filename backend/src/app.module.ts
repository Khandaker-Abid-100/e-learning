import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { GoogleDriveModule } from './google-drive/google-drive.module';
import { UsersModule } from './users/users.module';
import { AdminModule } from './admin/admin.module';
import { VideosModule } from './videos/videos.module';
import { AdminService } from './admin/admin.service';
import { AdminController } from './admin/admin.controller';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),

    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (config: ConfigService) => ({
        uri: config.get<string>('MONGODB_URI'),
      }),
      inject: [ConfigService],
    }),

    AuthModule,
    UsersModule,
    AdminModule,
    VideosModule,
    GoogleDriveModule,
  ],
})
export class AppModule {}

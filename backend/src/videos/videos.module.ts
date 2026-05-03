// src/videos/videos.module.ts
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { VideosService } from './videos.service';
import { VideosController } from './videos.controller';
import { Video, VideoSchema } from './video.schema';
import { GoogleDriveModule } from '../google-drive/google-drive.module';
import { ModulesModule } from '../modules/modules.module';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Video.name, schema: VideoSchema }]),
    GoogleDriveModule,
    ModulesModule,
  ],
  controllers: [VideosController],
  providers: [VideosService],
})
export class VideosModule {}
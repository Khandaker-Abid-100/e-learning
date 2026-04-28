// src/videos/videos.controller.ts
import {
  Controller, Post, Get, Delete,
  Param, Body, UploadedFile,
  UseInterceptors, UseGuards, Request,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { VideosService } from './videos.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { memoryStorage } from 'multer';

@Controller('videos')
@UseGuards(JwtAuthGuard)
export class VideosController {
  constructor(private videosService: VideosService) {}

  @Post('upload')
  @UseInterceptors(FileInterceptor('video', {
    storage: memoryStorage(),
    limits: { fileSize: 500 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
      if (!file.mimetype.includes('video')) {
        return cb(new Error('Only video files allowed'), false);
      }
      cb(null, true);
    },
  }))
  uploadVideo(
    @UploadedFile() file: { buffer: Buffer; mimetype: string; originalname: string }, // ← fix
    @Body('title') title: string,
    @Body('description') description: string,
    @Request() req,
  ) {
    return this.videosService.uploadVideo(
      file, title, description, req.user.name,
    );
  }

  @Get()
  getAllVideos() {
    return this.videosService.getAllVideos();
  }

  @Get(':id')
  getVideo(@Param('id') id: string) {
    return this.videosService.getVideoById(id);
  }

  @Delete(':id')
  deleteVideo(@Param('id') id: string) {
    return this.videosService.deleteVideo(id);
  }
}
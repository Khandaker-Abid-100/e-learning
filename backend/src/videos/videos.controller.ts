// src/videos/videos.controller.ts
import {
  Controller, Post, Get, Delete,
  Param, Body, UploadedFile,
  UseInterceptors, UseGuards, Request,
} from '@nestjs/common';
import {
  ApiTags, ApiOperation, ApiResponse,
  ApiBearerAuth, ApiConsumes, ApiBody,
} from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { VideosService } from './videos.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@ApiTags('Videos')
@ApiBearerAuth('JWT-auth')
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('videos')
export class VideosController {
  constructor(private videosService: VideosService) {}

  // Only admin and teacher can upload
  @Post('upload')
  @Roles('admin', 'teacher')
  @ApiOperation({ summary: 'Upload video (admin or teacher only)' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        video: { type: 'string', format: 'binary' },
        title: { type: 'string', example: 'Lecture 1' },
        description: { type: 'string', example: 'Introduction' },
        courseId: { type: 'string' },
        moduleId: { type: 'string' },
        order: { type: 'number', example: 1 },
      },
    },
  })
  @ApiResponse({ status: 403, description: 'Students cannot upload videos' })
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
    @UploadedFile() file: { buffer: Buffer; mimetype: string; originalname: string },
    @Body('title') title: string,
    @Body('description') description: string,
    @Body('courseId') courseId: string,
    @Body('moduleId') moduleId: string,
    @Body('order') order: string,
    @Request() req,
  ) {
    return this.videosService.uploadVideo(
      file, title, description,
      courseId, moduleId,
      parseInt(order) || 0,
      req.user.name,
    );
  }

  // All logged in users can watch videos
  @Get('module/:moduleId')
  @ApiOperation({ summary: 'Get videos in a module (login required)' })
  getVideosByModule(@Param('moduleId') moduleId: string) {
    return this.videosService.getVideosByModule(moduleId);
  }

  @Get('course/:courseId')
  @ApiOperation({ summary: 'Get videos in a course (login required)' })
  getVideosByCourse(@Param('courseId') courseId: string) {
    return this.videosService.getVideosByCourse(courseId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get single video (login required)' })
  getVideo(@Param('id') id: string) {
    return this.videosService.getVideoById(id);
  }

  // Only admin can delete videos
  @Delete(':id')
  @Roles('admin', 'teacher')
  @ApiOperation({ summary: 'Delete video (admin or teacher only)' })
  deleteVideo(@Param('id') id: string) {
    return this.videosService.deleteVideo(id);
  }
}
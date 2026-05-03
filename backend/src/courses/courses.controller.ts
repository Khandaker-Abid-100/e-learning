// src/courses/courses.controller.ts
import {
  Controller, Post, Get, Put, Delete,
  Param, Body, UploadedFile,
  UseInterceptors, UseGuards, Request,
} from '@nestjs/common';
import {
  ApiTags, ApiOperation, ApiResponse,
  ApiBearerAuth, ApiConsumes, ApiBody,
} from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { CoursesService } from './courses.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@ApiTags('Courses')
@ApiBearerAuth('JWT-auth')
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('courses')
export class CoursesController {
  constructor(private coursesService: CoursesService) {}

  // Admin and Teacher can create courses
  @Post()
  @Roles('admin', 'teacher')
  @ApiOperation({ summary: 'Create course (admin or teacher)' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        thumbnail: { type: 'string', format: 'binary' },
        title: { type: 'string', example: 'Complete NestJS Course' },
        description: { type: 'string', example: 'Learn NestJS from scratch' },
      },
    },
  })
  @UseInterceptors(FileInterceptor('thumbnail', {
    storage: memoryStorage(),
    limits: { fileSize: 10 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
      if (!file.mimetype.includes('image')) {
        return cb(new Error('Only image files allowed'), false);
      }
      cb(null, true);
    },
  }))
  createCourse(
    @UploadedFile() thumbnail: { buffer: Buffer; mimetype: string; originalname: string } | undefined,
    @Body('title') title: string,
    @Body('description') description: string,
    @Request() req,
  ) {
    return this.coursesService.createCourse(
      title, description, thumbnail, req.user.name,
    );
  }

  // Everyone logged in can view courses
  @Get()
  @ApiOperation({ summary: 'Get all courses (any logged in user)' })
  getAllCourses() {
    return this.coursesService.getAllCourses();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get course details' })
  getCourse(@Param('id') id: string) {
    return this.coursesService.getCourseById(id);
  }

  // Only admin and teacher can update
  @Put(':id')
  @Roles('admin', 'teacher')
  @ApiOperation({ summary: 'Update course (admin or teacher)' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        thumbnail: { type: 'string', format: 'binary' },
        title: { type: 'string' },
        description: { type: 'string' },
        isPublished: { type: 'boolean' },
      },
    },
  })
  @UseInterceptors(FileInterceptor('thumbnail', {
    storage: memoryStorage(),
    limits: { fileSize: 10 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
      if (!file.mimetype.includes('image')) {
        return cb(new Error('Only image files allowed'), false);
      }
      cb(null, true);
    },
  }))
  updateCourse(
    @Param('id') id: string,
    @UploadedFile() thumbnail: { buffer: Buffer; mimetype: string; originalname: string } | undefined,
    @Body('title') title: string,
    @Body('description') description: string,
    @Body('isPublished') isPublished: string,
  ) {
    return this.coursesService.updateCourse(
      id, title, description, isPublished === 'true', thumbnail,
    );
  }

  // Only admin can delete courses
  @Delete(':id')
  @Roles('admin')
  @ApiOperation({ summary: 'Delete course (admin only)' })
  deleteCourse(@Param('id') id: string) {
    return this.coursesService.deleteCourse(id);
  }
}
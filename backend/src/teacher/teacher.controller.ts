// src/teacher/teacher.controller.ts
import {
  Controller, Post, Get,
  Delete, Param, Body, UseGuards, Request,
} from '@nestjs/common';
import {
  ApiTags, ApiOperation,
  ApiResponse, ApiBearerAuth, ApiBody,
} from '@nestjs/swagger';
import { TeacherService } from './teacher.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@ApiTags('Teacher')
@ApiBearerAuth('JWT-auth')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin', 'teacher')   // ← admin and teacher only
@Controller('teacher')
export class TeacherController {
  constructor(private teacherService: TeacherService) {}

  @Post('students')
  @ApiOperation({ summary: 'Create a student account' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        name: { type: 'string', example: 'John Doe' },
        email: { type: 'string', example: 'john@example.com' },
      },
    },
  })
  createStudent(
    @Body() body: { name: string; email: string },
    @Request() req,
  ) {
    return this.teacherService.createStudent(
      req.user._id.toString(),
      req.user.name,
      body.name,
      body.email,
    );
  }

  @Get('students')
  @ApiOperation({ summary: 'Get my students' })
  getMyStudents(@Request() req) {
    return this.teacherService.getMyStudents(req.user._id.toString());
  }

  @Get('students/:studentId')
  @ApiOperation({ summary: 'Get single student' })
  getStudent(
    @Param('studentId') studentId: string,
    @Request() req,
  ) {
    return this.teacherService.getStudentById(
      req.user._id.toString(), studentId,
    );
  }

  @Post('students/:studentId/assign-course')
  @ApiOperation({ summary: 'Assign one course to student' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        courseId: { type: 'string' },
      },
    },
  })
  assignCourse(
    @Param('studentId') studentId: string,
    @Body('courseId') courseId: string,
    @Request() req,
  ) {
    return this.teacherService.assignCourse(
      req.user._id.toString(),
      req.user.name,
      studentId,
      courseId,
    );
  }

  @Post('students/:studentId/assign-courses')
  @ApiOperation({ summary: 'Assign multiple courses to student' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        courseIds: {
          type: 'array',
          items: { type: 'string' },
        },
      },
    },
  })
  assignMultipleCourses(
    @Param('studentId') studentId: string,
    @Body('courseIds') courseIds: string[],
    @Request() req,
  ) {
    return this.teacherService.assignMultipleCourses(
      req.user._id.toString(),
      req.user.name,
      studentId,
      courseIds,
    );
  }

  @Delete('students/:studentId/remove-course/:courseId')
  @ApiOperation({ summary: 'Remove course from student' })
  removeCourse(
    @Param('studentId') studentId: string,
    @Param('courseId') courseId: string,
    @Request() req,
  ) {
    return this.teacherService.removeCourse(
      req.user._id.toString(),
      studentId,
      courseId,
    );
  }
}
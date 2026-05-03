// src/student/student.controller.ts
import {
  Controller, Get,
  Param, UseGuards, Request,
  ForbiddenException,
} from '@nestjs/common';
import {
  ApiTags, ApiOperation,
  ApiResponse, ApiBearerAuth,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { UsersService } from '../users/users.service';

@ApiTags('Student')
@ApiBearerAuth('JWT-auth')
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('student')
export class StudentController {
  constructor(private usersService: UsersService) {}

  // GET /api/student/my-courses
  @Get('my-courses')
  @Roles('student', 'admin')  // ← admin + student only
  @ApiOperation({ summary: 'View assigned courses with modules and videos' })
  @ApiResponse({ status: 200, description: 'Returns assigned courses' })
  @ApiResponse({ status: 403, description: 'Teachers cannot access this' })
  async getMyCourses(@Request() req) {
    // Admin can check any student — pass their own ID
    // Student sees only their own courses
    return this.usersService.getStudentCourses(req.user._id.toString());
  }

  // GET /api/student/my-courses/:courseId
  @Get('my-courses/:courseId')
  @Roles('student', 'admin')  // ← admin + student only
  @ApiOperation({ summary: 'View a specific assigned course' })
  @ApiResponse({ status: 200, description: 'Returns course details' })
  @ApiResponse({ status: 403, description: 'Not enrolled in this course' })
  async getCourse(
    @Param('courseId') courseId: string,
    @Request() req,
  ) {
    const studentData = await this.usersService.getStudentCourses(
      req.user._id.toString(),
    );

    // Admin can see everything — skip enrollment check
    if (req.user.role === 'admin') {
      return studentData;
    }

    // Student — check if enrolled in this specific course
    const course = (studentData?.assignedCourses as any[])?.find(
      (c: any) => c._id.toString() === courseId,
    );

    if (!course) {
      throw new ForbiddenException('You are not enrolled in this course');
    }

    return course;
  }
}
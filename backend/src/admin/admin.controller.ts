// src/admin/admin.controller.ts
import {
  Controller, Get, Post,
  Body, UseGuards, Request,
  Param,
} from '@nestjs/common';
import {
  ApiTags, ApiOperation,
  ApiResponse, ApiBearerAuth, ApiBody,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { UsersService } from '../users/users.service';
import { MailService } from '../mail/mail.service';
import * as bcrypt from 'bcryptjs';

@ApiTags('Admin')
@ApiBearerAuth('JWT-auth')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin')   // ← ONLY admin can access everything here
@Controller('admin')
export class AdminController {
  constructor(
    private usersService: UsersService,
    private mailService: MailService,
  ) {}

  // Add inside AdminController class in src/admin/admin.controller.ts

@Get('students/:studentId/courses')
@ApiOperation({ summary: 'Admin views any student assigned courses' })
@ApiResponse({ status: 200, description: 'Returns student courses' })
async getStudentCourses(
  @Param('studentId') studentId: string,
) {
  return this.usersService.getStudentCourses(studentId);
}
  @Get('me')
  @ApiOperation({ summary: 'Get admin profile' })
  getProfile(@Request() req) {
    return {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role,
    };
  }

  // Admin sees ALL users
  @Get('users')
  @ApiOperation({ summary: 'Admin gets all users' })
  async getAllUsers() {
    return this.usersService.findAll();
  }

  // Admin creates teacher
  @Post('create-teacher')
  @ApiOperation({ summary: 'Admin creates a teacher account' })
  @ApiBody({
    schema: {
      type: 'object',
      required: ['name', 'email'],
      properties: {
        name: { type: 'string', example: 'Teacher Name' },
        email: { type: 'string', example: 'teacher@example.com' },
      },
    },
  })
  @ApiResponse({ status: 201, description: 'Teacher created successfully' })
  async createTeacher(
    @Body() body: { name: string; email: string },
    @Request() req,
  ) {
    const existing = await this.usersService.findByEmail(body.email);
    if (existing) return { message: 'Email already registered' };

    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789@#$!';
    let rawPassword = '';
    for (let i = 0; i < 10; i++) {
      rawPassword += chars.charAt(Math.floor(Math.random() * chars.length));
    }
console.log(`Generated password for ${body.email}: ${rawPassword}`);
    const hashedPassword = await bcrypt.hash(rawPassword, 12);
    const teacher = await this.usersService.create({
      name: body.name,
      email: body.email,
      password: hashedPassword,
      role: 'teacher',
    });

     try {
      await this.mailService.sendStudentCredentials(
        body.name,
        body.email,
        rawPassword,
        req.user.name,
      );
      console.log(`Email sent successfully to ${body.email}`);
    } catch (error: unknown) {
      // Email failed but teacher is already created
      // Return password in response so admin can share manually
      console.error('Email sending failed:', error);
      return {
        message: `Teacher created but email failed. Share these credentials manually!`,
        teacher: {
          id: teacher._id,
          name: teacher.name,
          email: teacher.email,
          role: teacher.role,
        },
        credentials: {
          email: body.email,
          password: rawPassword,  // ← shown in response if email fails
          warning: 'Email failed — please share this password manually with the teacher',
        },
      };
    }
    return {
      message: `Teacher created. Credentials sent to ${body.email}`,
      teacher: {
        id: teacher._id,
        name: teacher.name,
        email: teacher.email,
        role: teacher.role,
      },
    };
  }
}
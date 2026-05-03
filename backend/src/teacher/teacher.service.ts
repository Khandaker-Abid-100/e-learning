// src/teacher/teacher.service.ts
import {
  Injectable,
  ConflictException,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { MailService } from '../mail/mail.service';
import { CoursesService } from '../courses/courses.service';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class TeacherService {
  constructor(
    private usersService: UsersService,
    private mailService: MailService,
    private coursesService: CoursesService,
  ) {}

  // ─── GENERATE RANDOM PASSWORD ─────────────────────────────
  private generatePassword(): string {
    const chars =
      'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789@#$!';
    let password = '';
    for (let i = 0; i < 10; i++) {
      password += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return password;
  }

  // ─── CREATE STUDENT ───────────────────────────────────────
  async createStudent(
    teacherId: string,
    teacherName: string,
    name: string,
    email: string,
  ) {
    // Check if email already exists
    const existing = await this.usersService.findByEmail(email);
    if (existing) {
      throw new ConflictException('Email already registered');
    }

    // Generate random password
    const rawPassword = this.generatePassword();
    const hashedPassword = await bcrypt.hash(rawPassword, 12);

    // Create student
    const student = await this.usersService.create({
      name,
      email,
      password: hashedPassword,
      role: 'student',
      createdBy: teacherId as any,
    });

    // Send email with credentials
    // await this.mailService.sendStudentCredentials(
    //   name,
    //   email,
    //   rawPassword,
    //   teacherName,
    // );
    try {
    await this.mailService.sendStudentCredentials(
      name, email, rawPassword, teacherName,
    );
    console.log(`Email sent to student: ${email}`);
  } catch (error: unknown) {
    console.error('Student email failed:', error);

    return {
      message: `Student created but email failed. Share credentials manually!`,
      student: {
        id: student._id,
        name: student.name,
        email: student.email,
        role: student.role,
      },
      credentials: {
        email,
        password: rawPassword,  // ← shown in response if email fails
        warning: 'Email failed — share this password manually',
      },
    };
  }
return {
    message: `Student created. Credentials sent to ${email}`,
    student: {
      id: student._id,
      name: student.name,
      email: student.email,
      role: student.role,
    },
  };
}

  // ─── GET ALL STUDENTS OF TEACHER ─────────────────────────
  async getMyStudents(teacherId: string) {
    const students = await this.usersService.findStudentsByTeacher(teacherId);
    return {
      total: students.length,
      students,
    };
  }

  // ─── GET SINGLE STUDENT ───────────────────────────────────
  async getStudentById(teacherId: string, studentId: string) {
    const student = await this.usersService.findStudentById(studentId);
    if (!student) throw new NotFoundException('Student not found');

    // Make sure this student belongs to this teacher
    if (student.createdBy?.toString() !== teacherId) {
      throw new ForbiddenException('You can only view your own students');
    }

    return student;
  }

  // ─── ASSIGN COURSE TO STUDENT ─────────────────────────────
  async assignCourse(
    teacherId: string,
    teacherName: string,
    studentId: string,
    courseId: string,
  ) {
    const student = await this.usersService.findStudentById(studentId);
    if (!student) throw new NotFoundException('Student not found');

    // Make sure this student belongs to this teacher
    if (student.createdBy?.toString() !== teacherId) {
      throw new ForbiddenException('You can only assign courses to your own students');
    }

    // Make sure course exists
    const course = await this.coursesService.getCourseById(courseId);
    if (!course) throw new NotFoundException('Course not found');

    // Assign course
    const updated = await this.usersService.assignCourseToStudent(
      studentId,
      courseId,
    );

    // Send email notification to student
    await this.mailService.sendCourseAssignmentEmail(
      student.name,
      student.email,
      course.title,
      teacherName,
    );

    return {
      message: `Course "${course.title}" assigned to ${student.name} successfully`,
      student: updated,
    };
  }

  // ─── ASSIGN MULTIPLE COURSES TO STUDENT ──────────────────
  async assignMultipleCourses(
    teacherId: string,
    teacherName: string,
    studentId: string,
    courseIds: string[],
  ) {
    const student = await this.usersService.findStudentById(studentId);
    if (!student) throw new NotFoundException('Student not found');

    if (student.createdBy?.toString() !== teacherId) {
      throw new ForbiddenException('You can only assign courses to your own students');
    }

    const results: string[] = [];

    for (const courseId of courseIds) {
      try {
        const course = await this.coursesService.getCourseById(courseId);
        await this.usersService.assignCourseToStudent(studentId, courseId);

        await this.mailService.sendCourseAssignmentEmail(
          student.name,
          student.email,
          course.title,
          teacherName,
        );

        results.push(`"${course.title}" assigned successfully`);
      } catch {
        results.push(`Course ${courseId} failed`);
      }
    }

    const updatedStudent = await this.usersService.findStudentById(studentId);

    return {
      message: 'Bulk assignment completed',
      results,
      student: updatedStudent,
    };
  }

  // ─── REMOVE COURSE FROM STUDENT ───────────────────────────
  async removeCourse(
    teacherId: string,
    studentId: string,
    courseId: string,
  ) {
    const student = await this.usersService.findStudentById(studentId);
    if (!student) throw new NotFoundException('Student not found');

    if (student.createdBy?.toString() !== teacherId) {
      throw new ForbiddenException('You can only manage your own students');
    }

    const updated = await this.usersService.removeCourseFromStudent(
      studentId,
      courseId,
    );

    return {
      message: 'Course removed from student successfully',
      student: updated,
    };
  }
}
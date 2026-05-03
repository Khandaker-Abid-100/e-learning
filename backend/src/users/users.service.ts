// src/users/users.service.ts
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { User, UserDocument } from './user.schema';

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
  ) {}

  async create(data: Partial<User>): Promise<UserDocument> {
    return this.userModel.create(data);
  }
  async findAll() {
  return this.userModel
    .find()
    .select('-password')
    .sort({ createdAt: -1 })
    .exec();
}
  async findByEmail(email: string): Promise<UserDocument | null> {
    return this.userModel.findOne({ email }).exec();
  }

  async findById(id: string): Promise<UserDocument | null> {
    return this.userModel.findById(id).exec();
  }

  async findStudentsByTeacher(teacherId: string): Promise<UserDocument[]> {
    return this.userModel
      .find({ createdBy: teacherId, role: 'student' })
      .select('-password')
      .populate('assignedCourses', 'title thumbnailUrl')
      .exec();
  }

  async findStudentById(
    studentId: string,
  ): Promise<UserDocument | null> {
    return this.userModel
      .findById(studentId)
      .select('-password')
      .populate('assignedCourses', 'title thumbnailUrl description')
      .exec();
  }

  async assignCourseToStudent(
    studentId: string,
    courseId: string,
  ): Promise<UserDocument | null> {
    const student = await this.userModel.findById(studentId);
    if (!student) throw new NotFoundException('Student not found');

    // Check if already assigned
    const alreadyAssigned = student.assignedCourses
      .map((c) => c.toString())
      .includes(courseId);

    if (alreadyAssigned) {
      return this.userModel
        .findById(studentId)
        .populate('assignedCourses', 'title thumbnailUrl')
        .exec();
    }

    return this.userModel
      .findByIdAndUpdate(
        studentId,
        { $push: { assignedCourses: new Types.ObjectId(courseId) } },
        { new: true },
      )
      .populate('assignedCourses', 'title thumbnailUrl')
      .exec();
  }

  async removeCourseFromStudent(
    studentId: string,
    courseId: string,
  ): Promise<UserDocument | null> {
    return this.userModel
      .findByIdAndUpdate(
        studentId,
        { $pull: { assignedCourses: new Types.ObjectId(courseId) } },
        { new: true },
      )
      .populate('assignedCourses', 'title thumbnailUrl')
      .exec();
  }

  async getStudentCourses(studentId: string) {
    return this.userModel
      .findById(studentId)
      .select('name email assignedCourses')
      .populate({
        path: 'assignedCourses',
        populate: {
          path: 'modules',
          populate: { path: 'videos' },
        },
      })
      .exec();
  }
}
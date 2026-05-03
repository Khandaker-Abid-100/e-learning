// src/courses/courses.service.ts
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Course, CourseDocument } from './course.schema';
import { CloudinaryService } from '../cloudinary/cloudinary.service';  // ← changed

type UploadedFile = {
  buffer: Buffer;
  mimetype: string;
  originalname: string;
};

@Injectable()
export class CoursesService {
  constructor(
    @InjectModel(Course.name) private courseModel: Model<CourseDocument>,
    private cloudinaryService: CloudinaryService,  // ← changed
  ) {}

  // ─── CREATE COURSE ────────────────────────────────────────
  async createCourse(
    title: string,
    description: string,
    thumbnail: UploadedFile | undefined,
    createdBy: string,
  ) {
    let thumbnailUrl = '';
    let thumbnailPublicId = '';

    if (thumbnail) {
      const { url, publicId } = await this.cloudinaryService.uploadThumbnail(
        thumbnail,
        title,
      );
      thumbnailUrl = url;
      thumbnailPublicId = publicId;
    }

    const course = await this.courseModel.create({
      title,
      description,
      thumbnailUrl,
      thumbnailPublicId,
      createdBy,
    });

    return { message: 'Course created successfully', course };
  }

  // ─── GET ALL COURSES ──────────────────────────────────────
  async getAllCourses() {
    return this.courseModel
      .find()
      .populate('modules')
      .sort({ createdAt: -1 })
      .exec();
  }

  // ─── GET SINGLE COURSE ────────────────────────────────────
  async getCourseById(id: string) {
    const course = await this.courseModel
      .findById(id)
      .populate({
        path: 'modules',
        populate: { path: 'videos' },
      })
      .exec();
    if (!course) throw new NotFoundException('Course not found');
    return course;
  }

  // ─── UPDATE COURSE ────────────────────────────────────────
  async updateCourse(
    id: string,
    title: string,
    description: string,
    isPublished: boolean,
    thumbnail?: UploadedFile,
  ) {
    const course = await this.courseModel.findById(id);
    if (!course) throw new NotFoundException('Course not found');

    let thumbnailUrl = course.thumbnailUrl;
    let thumbnailPublicId = course.thumbnailPublicId;

    if (thumbnail) {
      // Delete old thumbnail from Cloudinary
      if (thumbnailPublicId) {
        await this.cloudinaryService.deleteThumbnail(thumbnailPublicId);
      }
      // Upload new thumbnail to Cloudinary
      const { url, publicId } = await this.cloudinaryService.uploadThumbnail(
        thumbnail,
        title,
      );
      thumbnailUrl = url;
      thumbnailPublicId = publicId;
    }

    const updated = await this.courseModel.findByIdAndUpdate(
      id,
      { title, description, thumbnailUrl, thumbnailPublicId, isPublished },
      { new: true },
    );

    return { message: 'Course updated successfully', course: updated };
  }

  // ─── DELETE COURSE ────────────────────────────────────────
  async deleteCourse(id: string) {
    const course = await this.courseModel.findById(id);
    if (!course) throw new NotFoundException('Course not found');

    // Delete thumbnail from Cloudinary
    if (course.thumbnailPublicId) {
      await this.cloudinaryService.deleteThumbnail(course.thumbnailPublicId);
    }

    await this.courseModel.findByIdAndDelete(id);
    return { message: 'Course deleted successfully' };
  }

  // ─── ADD MODULE TO COURSE ─────────────────────────────────
  async addModuleToCourse(courseId: string, moduleId: string) {
    await this.courseModel.findByIdAndUpdate(courseId, {
      $push: { modules: moduleId },
    });
  }
}
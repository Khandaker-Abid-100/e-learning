// src/modules/modules.service.ts
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { CourseModule, CourseModuleDocument } from './module.schema';
import { CoursesService } from '../courses/courses.service';

@Injectable()
export class ModulesService {
  constructor(
    @InjectModel(CourseModule.name)
    private moduleModel: Model<CourseModuleDocument>,
    private coursesService: CoursesService,
  ) {}

  // ─── CREATE MODULE ────────────────────────────────────────
  async createModule(
    courseId: string,
    title: string,
    description: string,
    order: number,
  ) {
    const module = await this.moduleModel.create({
      courseId,
      title,
      description,
      order,
    });

    // Add module reference to course
    await this.coursesService.addModuleToCourse(courseId, module._id.toString());

    return {
      message: 'Module created successfully',
      module,
    };
  }

  // ─── GET MODULES BY COURSE ────────────────────────────────
  async getModulesByCourse(courseId: string) {
    return this.moduleModel
      .find({ courseId })
      .populate('videos')
      .sort({ order: 1 })
      .exec();
  }

  // ─── GET SINGLE MODULE ────────────────────────────────────
  async getModuleById(id: string) {
    const module = await this.moduleModel
      .findById(id)
      .populate('videos')
      .exec();
    if (!module) throw new NotFoundException('Module not found');
    return module;
  }

  // ─── UPDATE MODULE ────────────────────────────────────────
  async updateModule(
    id: string,
    title: string,
    description: string,
    order: number,
  ) {
    const module = await this.moduleModel.findByIdAndUpdate(
      id,
      { title, description, order },
      { new: true },
    );
    if (!module) throw new NotFoundException('Module not found');
    return { message: 'Module updated successfully', module };
  }

  // ─── DELETE MODULE ────────────────────────────────────────
  async deleteModule(id: string) {
    const module = await this.moduleModel.findById(id);
    if (!module) throw new NotFoundException('Module not found');
    await this.moduleModel.findByIdAndDelete(id);
    return { message: 'Module deleted successfully' };
  }

  // ─── ADD VIDEO TO MODULE ──────────────────────────────────
  async addVideoToModule(moduleId: string, videoId: string) {
    await this.moduleModel.findByIdAndUpdate(moduleId, {
      $push: { videos: videoId },
    });
  }
}
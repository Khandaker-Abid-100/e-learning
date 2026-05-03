// src/videos/videos.service.ts
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Video, VideoDocument } from './video.schema';
import { GoogleDriveService } from '../google-drive/google-drive.service';
import { ModulesService } from '../modules/modules.service';

type UploadedFile = {
  buffer: Buffer;
  mimetype: string;
  originalname: string;
};

@Injectable()
export class VideosService {
  constructor(
    @InjectModel(Video.name) private videoModel: Model<VideoDocument>,
    private googleDriveService: GoogleDriveService,
    private modulesService: ModulesService,
  ) {}

  async uploadVideo(
    file: UploadedFile,
    title: string,
    description: string,
    courseId: string,
    moduleId: string,
    order: number,
    uploadedBy: string,
  ) {
    const { fileId, viewLink } = await this.googleDriveService.uploadVideo(file, title);

    const video = await this.videoModel.create({
      title,
      description,
      driveFileId: fileId,
      driveViewLink: viewLink,
      courseId,
      moduleId,
      order,
      uploadedBy,
    });

    // Add video reference to module
    await this.modulesService.addVideoToModule(moduleId, video._id.toString());

    return { message: 'Video uploaded successfully', video };
  }

  async getVideoById(id: string) {
    const video = await this.videoModel.findById(id).exec();
    if (!video) throw new NotFoundException('Video not found');
    return video;
  }

  async getVideosByModule(moduleId: string) {
    return this.videoModel
      .find({ moduleId })
      .sort({ order: 1 })
      .exec();
  }

  async getVideosByCourse(courseId: string) {
    return this.videoModel
      .find({ courseId })
      .sort({ order: 1 })
      .exec();
  }

  async deleteVideo(id: string) {
    const video = await this.videoModel.findById(id).exec();
    if (!video) throw new NotFoundException('Video not found');
    await this.googleDriveService.deleteFile(video.driveFileId);
    await this.videoModel.findByIdAndDelete(id).exec();
    return { message: 'Video deleted successfully' };
  }
}
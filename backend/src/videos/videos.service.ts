// src/videos/videos.service.ts
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Video, VideoDocument } from './video.schema';
import { GoogleDriveService } from '../google-drive/google-drive.service';

// ← define the type once here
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
  ) {}

  async uploadVideo(
    file: UploadedFile, // ← use our custom type
    title: string,
    description: string,
    uploadedBy: string,
  ) {
    const { fileId, viewLink } = await this.googleDriveService.uploadVideo(
      file,
      title,
    );

    const video = await this.videoModel.create({
      title,
      description,
      driveFileId: fileId,
      driveViewLink: viewLink,
      uploadedBy,
    });

    return {
      message: 'Video uploaded successfully',
      video,
    };
  }

  async getAllVideos() {
    return this.videoModel.find().sort({ createdAt: -1 }).exec();
  }

  async getVideoById(id: string) {
    const video = await this.videoModel.findById(id).exec();
    if (!video) throw new NotFoundException('Video not found');
    return video;
  }

  async deleteVideo(id: string) {
    const video = await this.videoModel.findById(id).exec();
    if (!video) throw new NotFoundException('Video not found');

    await this.googleDriveService.deleteVideo(video.driveFileId);
    await this.videoModel.findByIdAndDelete(id).exec();

    return { message: 'Video deleted successfully' };
  }
}
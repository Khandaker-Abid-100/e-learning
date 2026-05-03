// src/cloudinary/cloudinary.service.ts
import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { v2 as cloudinary } from 'cloudinary';
import { Readable } from 'stream';

type UploadedFile = {
  buffer: Buffer;
  mimetype: string;
  originalname: string;
};

@Injectable()
export class CloudinaryService {
  constructor(private config: ConfigService) {
    cloudinary.config({
      cloud_name: this.config.get('CLOUDINARY_CLOUD_NAME'),
      api_key: this.config.get('CLOUDINARY_API_KEY'),
      api_secret: this.config.get('CLOUDINARY_API_SECRET'),
    });
  }

  async uploadThumbnail(
    file: UploadedFile,
    title: string,
  ): Promise<{ publicId: string; url: string }> {
    return new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder: 'elearning/thumbnails',
          public_id: `thumb-${title}-${Date.now()}`,
          transformation: [
            { width: 640, height: 360, crop: 'fill' }, // 16:9 ratio
            { quality: 'auto' },
            { fetch_format: 'auto' },
          ],
        },
        (error, result) => {
          if (error || !result) {
            reject(
              new InternalServerErrorException(
                'Cloudinary upload failed: ' + error?.message,
              ),
            );
          } else {
            resolve({
              publicId: result.public_id,
              url: result.secure_url,
            });
          }
        },
      );

      // Convert buffer to stream and pipe to cloudinary
      Readable.from(file.buffer).pipe(uploadStream);
    });
  }

  async deleteThumbnail(publicId: string): Promise<void> {
    try {
      await cloudinary.uploader.destroy(publicId);
    } catch (error: unknown) {
      if (error instanceof Error) {
        throw new InternalServerErrorException(
          'Cloudinary delete failed: ' + error.message,
        );
      }
    }
  }
}
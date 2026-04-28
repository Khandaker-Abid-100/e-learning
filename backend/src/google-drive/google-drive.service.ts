import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { google } from 'googleapis';
import { Readable } from 'stream';

@Injectable()
export class GoogleDriveService {
  private drive;

  constructor(private config: ConfigService) {
    const auth = new google.auth.OAuth2(
      config.get('GOOGLE_CLIENT_ID'),
      config.get('GOOGLE_CLIENT_SECRET'),
    );
    auth.setCredentials({
      refresh_token: config.get('GOOGLE_REFRESH_TOKEN'),
    });
    this.drive = google.drive({ version: 'v3', auth });
  }

  async uploadVideo(
    file: { buffer: Buffer; mimetype: string; originalname: string }, // ← fix 1: replace Express.Multer.File
    title: string,
  ): Promise<{ fileId: string; viewLink: string }> {
    try {
      const fileStream = Readable.from(file.buffer);

      const response = await this.drive.files.create({
        requestBody: {
          name: `${title}-${Date.now()}.mp4`,
          mimeType: 'video/mp4',
          parents: [this.config.get('GOOGLE_DRIVE_FOLDER_ID')],
        },
        media: {
          mimeType: 'video/mp4',
          body: fileStream,
        },
        fields: 'id, webViewLink',
      });

      const fileId = response.data.id;

      // Make file viewable by anyone with link
      await this.drive.permissions.create({
        fileId,
        requestBody: {
          role: 'reader',
          type: 'anyone',
        },
      });

      return {
        fileId,
        viewLink: `https://drive.google.com/file/d/${fileId}/preview`,
      };
    } catch (error: unknown) { 
      if (error instanceof Error) {
        throw new InternalServerErrorException(
          'Google Drive upload failed: ' + error.message
        );
      }
      throw new InternalServerErrorException('Google Drive upload failed');
    }
  }

  async deleteVideo(fileId: string): Promise<void> {
    try {
      await this.drive.files.delete({ fileId });
    } catch (error: unknown) {
      if (error instanceof Error) {
        throw new InternalServerErrorException(
          'Google Drive delete failed: ' + error.message
        );
      }
      throw new InternalServerErrorException('Google Drive delete failed');
    }
  }
}
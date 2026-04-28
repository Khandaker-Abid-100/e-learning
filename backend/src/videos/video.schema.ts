// src/videos/video.schema.ts
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type VideoDocument = Video & Document;

@Schema({ timestamps: true })
export class Video {
  @Prop({ required: true })
  title!: string;

  @Prop()
  description!: string;

  @Prop({ required: true })
  driveFileId!: string;

  @Prop({ required: true })
  driveViewLink!: string;

  @Prop()
  thumbnail!: string;

  @Prop({ default: 'admin' })
  uploadedBy!: string;

  @Prop({ default: true })
  isPublished!: boolean;
}

export const VideoSchema = SchemaFactory.createForClass(Video);
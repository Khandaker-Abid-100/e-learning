// src/courses/course.schema.ts
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type CourseDocument = Course & Document;

@Schema({ timestamps: true })
export class Course {
  @Prop({ required: true })
  title!: string;

  @Prop({ required: true })
  description!: string;

  @Prop()
  thumbnailUrl!: string;         // ← Cloudinary secure URL

  @Prop()
  thumbnailPublicId!: string;    // ← Cloudinary public_id (for deletion)

  @Prop({ default: 'admin' })
  createdBy!: string;

  @Prop({ default: false })
  isPublished!: boolean;

  @Prop({ type: [{ type: Types.ObjectId, ref: 'CourseModule' }], default: [] })
  modules!: Types.ObjectId[];
}

export const CourseSchema = SchemaFactory.createForClass(Course);
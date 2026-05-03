// src/users/user.schema.ts
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type UserDocument = User & Document;

@Schema({ timestamps: true })
export class User {
  @Prop({ required: true })
  name!: string;

  @Prop({ required: true, unique: true, lowercase: true })
  email!: string;

  @Prop({ required: true })
  password!: string;

  @Prop({ default: 'student' })
  role!: string;

  @Prop({ default: true })
  isActive!: boolean;

  @Prop({ type: Types.ObjectId, ref: 'User', default: null })
  createdBy!: Types.ObjectId;   // ← which teacher created this student

  @Prop({ type: [{ type: Types.ObjectId, ref: 'Course' }], default: [] })
  assignedCourses!: Types.ObjectId[];  // ← courses assigned to student
}

export const UserSchema = SchemaFactory.createForClass(User);
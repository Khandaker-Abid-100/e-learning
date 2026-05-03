import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { CoursesController } from './courses.controller';
import { CoursesService } from './courses.service';
import { Course, CourseSchema } from './course.schema';
import { CloudinaryModule } from '../cloudinary/cloudinary.module'; // ← changed

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Course.name, schema: CourseSchema }]),
    CloudinaryModule,
  ],
  controllers: [CoursesController],
  providers: [CoursesService],
   exports: [CoursesService],
})
export class CoursesModule {}

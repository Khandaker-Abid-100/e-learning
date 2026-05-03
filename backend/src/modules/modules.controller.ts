// src/modules/modules.controller.ts
import {
  Controller, Post, Get, Put,
  Delete, Param, Body, UseGuards,
} from '@nestjs/common';
import {
  ApiTags, ApiOperation,
  ApiResponse, ApiBearerAuth, ApiBody,
} from '@nestjs/swagger';
import { ModulesService } from './modules.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@ApiTags('Modules')
@ApiBearerAuth('JWT-auth')
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('modules')
export class ModulesController {
  constructor(private modulesService: ModulesService) {}

  @Post()
  @Roles('admin', 'teacher')
  @ApiOperation({ summary: 'Create module (admin or teacher)' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        courseId: { type: 'string' },
        title: { type: 'string', example: 'Module 1' },
        description: { type: 'string' },
        order: { type: 'number', example: 1 },
      },
    },
  })
  createModule(@Body() body: {
    courseId: string;
    title: string;
    description: string;
    order: number;
  }) {
    return this.modulesService.createModule(
      body.courseId, body.title,
      body.description, body.order ?? 0,
    );
  }

  // All logged in users can view modules
  @Get('course/:courseId')
  @ApiOperation({ summary: 'Get all modules of a course' })
  getModulesByCourse(@Param('courseId') courseId: string) {
    return this.modulesService.getModulesByCourse(courseId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get single module' })
  getModule(@Param('id') id: string) {
    return this.modulesService.getModuleById(id);
  }

  @Put(':id')
  @Roles('admin', 'teacher')
  @ApiOperation({ summary: 'Update module (admin or teacher)' })
  updateModule(
    @Param('id') id: string,
    @Body() body: { title: string; description: string; order: number },
  ) {
    return this.modulesService.updateModule(
      id, body.title, body.description, body.order,
    );
  }

  @Delete(':id')
  @Roles('admin', 'teacher')
  @ApiOperation({ summary: 'Delete module (admin or teacher)' })
  deleteModule(@Param('id') id: string) {
    return this.modulesService.deleteModule(id);
  }
}
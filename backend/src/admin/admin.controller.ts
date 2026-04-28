// src/admin/admin.controller.ts
import { Controller, Get, UseGuards, Request } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('admin')
@UseGuards(JwtAuthGuard)
export class AdminController {

  // GET /api/admin/me
  @Get('me')
  getProfile(@Request() req) {
    const user = req.user;
    return {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    };
  }
}
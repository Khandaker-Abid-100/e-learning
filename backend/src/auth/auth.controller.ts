import { Body, Controller, Post } from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register-dto ';
import { LoginDto } from './dto/login-dto';
import { Public } from './public.decorator';
import {
  ApiTags, ApiOperation, ApiResponse,ApiProperty 
} from '@nestjs/swagger';
@Controller('auth')
export class AuthController {
    constructor(private authService: AuthService) {}

  @Public()   // ← no auth needed
  @Post('register')
  @ApiOperation({ summary: 'Register new admin' })
  @ApiResponse({ status: 201, description: 'Admin registered successfully' })
  register(@Body() body: RegisterDto) {
    return this.authService.register(body.name, body.email, body.password);
  }

  @Public()   // ← no auth needed
  @Post('login')
  @ApiOperation({ summary: 'Login and get JWT token' })
  @ApiResponse({ status: 200, description: 'Returns JWT token' })
  login(@Body() body: LoginDto) {
    return this.authService.login(body.email, body.password);
}
}
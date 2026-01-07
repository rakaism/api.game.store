import {
  Body,
  Controller,
  Get,
  Post,
  UseGuards,
  Request,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { JWTAuthGuard } from './jwt-auth.guard';

import { RegisterDto } from './dto/register';
import { LoginDto } from './dto/login';
import { AdminLoginDto } from './dto/admin-login.dto';

@Controller('/auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('/register')
  async register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
  }

  @Post('/login')
  async login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }

  @UseGuards(JWTAuthGuard)
  @Get('/profile')
  async getProfile(@Request() req) {
    return this.authService.validateUser(req.user.userId);
  }

  @Post('/admin-login')
  async adminLogin(@Body() dto: AdminLoginDto) {
    return this.authService.adminLogin(dto);
  }
}

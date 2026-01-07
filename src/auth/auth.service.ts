import {
  Injectable,
  UnauthorizedException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { JwtService } from '@nestjs/jwt';
import { RegisterDto } from './dto/register';
import { LoginDto } from './dto/login';
import * as bcrypt from 'bcrypt';
import { AdminLoginDto } from './dto/admin-login.dto';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    const ExistingUser = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });

    if (ExistingUser) {
      throw new BadRequestException('Email already taken.');
    }

    const hashPassword = await bcrypt.hash(dto.password, 10);

    const user = await this.prisma.user.create({
      data: {
        email: dto.email,
        username: dto.username,
        password: hashPassword,
      },
    });

    return this.generateToken(user);
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });

    if (!user) {
      throw new UnauthorizedException('Wrong email or password.');
    }

    const isPasswordValid = await bcrypt.compare(dto.password, user.password);

    if (!isPasswordValid) {
      throw new UnauthorizedException('Wrong email or password.');
    }

    return this.generateToken(user);
  }

  private generateToken(user: any) {
    const payload = { email: user.email, sub: user.id, type: 'user' };

    return {
      access_token: this.jwtService.sign(payload),
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
      },
    };
  }

  async validateUser(userId: number) {
    return this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        username: true,
      },
    });
  }

  async adminLogin(dto: AdminLoginDto) {
    const hashPassword = process.env.ADMIN_PASS;
    const adminUsername = process.env.ADMIN_USERNAME;

    // cek ketersediaan credential di env
    if (!adminUsername || !hashPassword) {
      throw new UnauthorizedException('Unauthorized');
    }

    if (dto.username !== adminUsername) {
      throw new UnauthorizedException('Unauthorized.');
    }

    const isPassValid = await bcrypt.compare(dto.password, hashPassword);
    if (!isPassValid) {
      throw new UnauthorizedException('Unathorized.');
    }

    return this.generateAdminToken(dto);
  }

  private generateAdminToken(dto: AdminLoginDto) {
    const payload = { username: dto.username, role: 'admin', type: 'admin' };

    return {
      access_admin_token: this.jwtService.sign(payload),
      admin: {
        username: dto.username,
        role: 'admin',
      },
    };
  }
}

import {
  Controller,
  Post,
  Get,
  Req,
  Res,
  Body,
  UseGuards,
  UnauthorizedException,
  BadRequestException, // Rule 10, 16: Import all exceptions
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { Response, Request as ExpressRequest } from 'express'; // Rule 9, 10: Import Request as ExpressRequest
import { AuthService } from '@modules/auth/auth.service';
import { LoginDto } from '@modules/auth/dto/login.dto';
import { RegisterDto } from '@modules/auth/dto/register.dto';
import { LocalAuthGuard } from '@modules/auth/guards/local-auth.guard';
import { JwtAuthGuard } from '@modules/auth/guards/jwt-auth.guard';
import { Public } from '@common/decorators/public.decorator';
import { User } from '@modules/users/entities/user.entity';
import { Role } from '@modules/users/entities/role.entity'; // Rule 10, 37: Import Role

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  async register(@Body() registerDto: RegisterDto): Promise<Omit<User, 'passwordHash'>> {
    return this.authService.register(registerDto);
  }

  @Public()
  @UseGuards(LocalAuthGuard)
  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(@Req() req: ExpressRequest, @Res({ passthrough: true }) res: Response): Promise<{ message: string }> {
    const user = req.user as Omit<User, 'passwordHash'>;
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }
    const { accessToken, refreshToken } = await this.authService.login(user);

    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: (parseInt(process.env.JWT_REFRESH_EXPIRATION?.replace('d', '') || '7', 10) * 24 * 60 * 60 * 1000), // 7 days
    });

    return { message: 'Login successful', data: { accessToken } } as any; // Cast to any to match ResponseTransformInterceptor
  }

  @Public()
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  async refresh(@Req() req: ExpressRequest, @Res({ passthrough: true }) res: Response): Promise<{ message: string }> {
    const refreshToken = req.cookies['refreshToken']; // Rule 9: Access cookies
    if (!refreshToken) {
      throw new UnauthorizedException('Refresh token not found');
    }

    try {
      const { accessToken, refreshToken: newRefreshToken } = await this.authService.refreshAccessToken(refreshToken);

      res.cookie('refreshToken', newRefreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: (parseInt(process.env.JWT_REFRESH_EXPIRATION?.replace('d', '') || '7', 10) * 24 * 60 * 60 * 1000), // 7 days
      });

      return { message: 'Token refreshed successfully', data: { accessToken } } as any;
    } catch (error: unknown) { // Rule 3: Catch block error typing
      throw new UnauthorizedException((error as Error).message);
    }
  }

  @UseGuards(JwtAuthGuard)
  @Post('logout')
  @HttpCode(HttpStatus.OK)
  async logout(@Req() req: ExpressRequest, @Res({ passthrough: true }) res: Response): Promise<{ message: string }> {
    const refreshToken = req.cookies['refreshToken'];
    if (refreshToken) {
      await this.authService.logout(refreshToken);
    }
    res.clearCookie('refreshToken', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
    });
    return { message: 'Logout successful' };
  }

  @UseGuards(JwtAuthGuard)
  @Get('profile')
  getProfile(@Req() req: ExpressRequest): Omit<User, 'passwordHash'> {
    return req.user as Omit<User, 'passwordHash'>;
  }
}

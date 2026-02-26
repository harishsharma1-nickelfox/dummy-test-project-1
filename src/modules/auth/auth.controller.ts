import { Controller, Post, Get, Req, Res, Body, UseGuards, UnauthorizedException, BadRequestException, HttpCode, HttpStatus } from '@nestjs/common'; // Rule 10, 16, 32
import { Response, Request as ExpressRequest } from 'express'; // Rule 9, 10
import { AuthService } from '@modules/auth/auth.service';
import { LocalAuthGuard } from '@modules/auth/guards/local-auth.guard'; // Rule 25
import { JwtAuthGuard } from '@modules/auth/guards/jwt-auth.guard'; // Rule 25
import { Public } from '@common/decorators/public.decorator'; // Rule 25
import { LoginDto } from '@modules/auth/dto/login.dto'; // Rule 25
import { RegisterDto } from '@modules/auth/dto/register.dto'; // Rule 25
import { User } from '@modules/users/entities/user.entity'; // Rule 25
import { Role } from '@modules/users/entities/role.entity'; // Rule 10, 37

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @UseGuards(LocalAuthGuard)
  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(@Req() req: ExpressRequest, @Res({ passthrough: true }) res: Response, @Body() loginDto: LoginDto) {
    const user = req.user as User;
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }
    const { accessToken, refreshToken, user: userData } = await this.authService.login(user);

    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    return { accessToken, user: userData };
  }

  @Public()
  @Post('register')
  async register(@Body() registerDto: RegisterDto): Promise<User> {
    return this.authService.register(registerDto);
  }

  @Public()
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  async refresh(@Req() req: ExpressRequest, @Res({ passthrough: true }) res: Response) { // Rule 9
    const refreshToken = req.cookies['refreshToken']; // Rule 9
    if (!refreshToken) {
      throw new UnauthorizedException('Refresh token not found');
    }

    const { accessToken, refreshToken: newRefreshToken } = await this.authService.refreshTokens(refreshToken);

    res.cookie('refreshToken', newRefreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    return { accessToken };
  }

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  async logout(@Req() req: ExpressRequest, @Res({ passthrough: true }) res: Response) { // Rule 9
    const refreshToken = req.cookies['refreshToken']; // Rule 9
    if (refreshToken) {
      await this.authService.logout(refreshToken);
    }
    res.clearCookie('refreshToken', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
    });
    return { message: 'Logged out successfully' };
  }

  @UseGuards(JwtAuthGuard)
  @Get('profile')
  getProfile(@Req() req: ExpressRequest) {
    const user = req.user as User;
    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      isActive: user.isActive,
      roles: user.roles.map((role: Role) => role.name), // Rule 24
    };
  }
}

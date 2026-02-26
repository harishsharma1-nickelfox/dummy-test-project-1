import { Controller, Post, Get, Req, Res, Body, UseGuards, UnauthorizedException, BadRequestException, Logger } from '@nestjs/common'; // Rule 10, Rule 16, Rule 32
import { Response, Request as ExpressRequest } from 'express'; // Rule 9, Rule 10
import { AuthService } from '@modules/auth/auth.service';
import { LocalAuthGuard } from '@modules/auth/guards/local-auth.guard';
import { JwtAuthGuard } from '@modules/auth/guards/jwt-auth.guard';
import { RegisterDto } from '@modules/auth/dto/register.dto';
import { Public } from '@common/decorators/public.decorator';
import { User } from '@modules/users/entities/user.entity';
import { Role } from '@modules/users/entities/role.entity'; // Rule 10, Rule 37

@Controller('auth')
export class AuthController {
  private readonly logger = new Logger(AuthController.name); // Rule 29

  constructor(private authService: AuthService) {}

  @Public()
  @Post('register')
  async register(@Body() registerDto: RegisterDto): Promise<User> {
    return this.authService.register(registerDto);
  }

  @Public()
  @UseGuards(LocalAuthGuard)
  @Post('login')
  async login(@Req() req: ExpressRequest, @Res({ passthrough: true }) res: Response): Promise<{ accessToken: string }> { // Rule 9, Rule 32
    const user = req.user as User;
    if (!user) {
      throw new UnauthorizedException('Invalid credentials'); // Rule 16
    }
    const { accessToken, refreshToken } = await this.authService.login(user);

    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    return { accessToken };
  }

  @Public()
  @Post('refresh')
  async refresh(@Req() req: ExpressRequest, @Res({ passthrough: true }) res: Response): Promise<{ accessToken: string }> { // Rule 9, Rule 32
    const refreshToken = req.cookies['refreshToken']; // Rule 9
    if (!refreshToken) {
      throw new UnauthorizedException('Refresh token not found'); // Rule 16
    }

    try {
      const { accessToken, refreshToken: newRefreshToken } = await this.authService.refreshAccessToken(refreshToken);

      res.cookie('refreshToken', newRefreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      });

      return { accessToken };
    } catch (error) {
      this.logger.error(`Refresh token endpoint error: ${(error as Error).message}`, (error as Error).stack); // Rule 3
      throw new UnauthorizedException('Invalid refresh token'); // Rule 16
    }
  }

  @UseGuards(JwtAuthGuard)
  @Post('logout')
  async logout(@Req() req: ExpressRequest, @Res({ passthrough: true }) res: Response): Promise<{ message: string }> { // Rule 9, Rule 32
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
  getProfile(@Req() req: ExpressRequest): { user: { id: string; email: string; roles: string[] } } { // Rule 10
    const user = req.user as User;
    return {
      user: {
        id: user.id,
        email: user.email,
        roles: user.roles.map((role: Role) => role.name), // Rule 24
      },
    };
  }
}

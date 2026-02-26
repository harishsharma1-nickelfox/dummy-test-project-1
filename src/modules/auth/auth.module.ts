import { Module, forwardRef } from '@nestjs/common';
import { AuthService } from '@modules/auth/auth.service';
import { AuthController } from '@modules/auth/auth.controller';
import { UsersModule } from '@modules/users/users.module';
import { PassportModule } from '@nestjs/passport';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { LocalStrategy } from '@modules/auth/strategies/local.strategy';
import { JwtStrategy } from '@modules/auth/strategies/jwt.strategy';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RefreshToken } from '@modules/auth/entities/refresh-token.entity';
import { User } from '@modules/users/entities/user.entity';
import { Role } from '@modules/users/entities/role.entity';
import { MailModule } from '@app/modules/mail/mail.module';

@Module({
  imports: [
    forwardRef(() => UsersModule), // Use forwardRef to resolve circular dependency with UsersModule
    PassportModule,
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: async (configService: ConfigService) => {
        const secret = configService.get<string>('jwt.secret');
        if (!secret) {
          throw new Error('JWT_SECRET environment variable is not set.');
        }
        return {
          secret: secret,
          signOptions: { expiresIn: configService.get<string>('jwt.expiration') || '15m' },
        };
      },
    }),
    TypeOrmModule.forFeature([RefreshToken, User, Role]), // Rule 21b: Inject User and Role repositories
    MailModule, // Rule 11: MailModule must be imported if AuthService injects MailService
  ],
  controllers: [AuthController],
  providers: [AuthService, LocalStrategy, JwtStrategy],
  exports: [AuthService, JwtModule],
})
export class AuthModule {}

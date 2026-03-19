import { Module } from '@nestjs/common';
import { PassportModule } from '@nestjs/passport';
import { JwtModule } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { UsersModule } from '../users/users.module';
import { AuthController } from './presentation/controllers/auth.controller';
import { JwtStrategy } from './infrastructure/jwt/jwt.strategy';
import { LoginUseCase } from './application/use-cases/login.usecase';

@Module({
  imports: [
    UsersModule,
    PassportModule,
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const expiresInRaw = config.get<string>('JWT_EXPIRES_IN');
        // Nest expects `expiresIn` as `number` (seconds) or a supported string form.
        // We normalize common env values like "3600" or "3600s" -> 3600.
        const expiresIn = expiresInRaw ? Number(String(expiresInRaw).replace(/[^0-9]/g, '')) : 3600;
        return {
          secret: config.get<string>('JWT_SECRET') ?? 'change_me',
          signOptions: {
            expiresIn: Number.isNaN(expiresIn) ? 3600 : expiresIn,
          },
        };
      },
    }),
  ],
  controllers: [AuthController],
  providers: [JwtStrategy, LoginUseCase],
})
export class AuthModule {}


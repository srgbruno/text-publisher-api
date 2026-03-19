import { Body, ConflictException, Controller, Post, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { RegisterDto } from '../dto/register.dto';
import { LoginDto } from '../dto/login.dto';
import { AuthResponseDto } from '../dto/auth-response.dto';
import { RegisterUserUseCase } from '../../../users/application/use-cases/register-user.usecase';
import { EmailAlreadyInUseError } from '../../../users/application/errors/email-already-in-use.error';
import { LoginUseCase } from '../../application/use-cases/login.usecase';
import { InvalidCredentialsError } from '../../application/errors/invalid-credentials.error';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly registerUserUseCase: RegisterUserUseCase,
    private readonly loginUseCase: LoginUseCase,
    private readonly jwtService: JwtService,
  ) {}

  @Post('register')
  async register(@Body() dto: RegisterDto): Promise<AuthResponseDto> {
    try {
      const user = await this.registerUserUseCase.execute(dto);
      const accessToken = await this.jwtService.signAsync({
        sub: user.id,
        email: user.email,
      });

      return {
        accessToken,
        user: user.toSafeObject(),
      };
    } catch (err) {
      if (err instanceof EmailAlreadyInUseError) {
        throw new ConflictException(err.message);
      }
      throw err;
    }
  }

  @Post('login')
  async login(@Body() dto: LoginDto): Promise<AuthResponseDto> {
    try {
      return await this.loginUseCase.execute(dto);
    } catch (err) {
      if (err instanceof InvalidCredentialsError) {
        throw new UnauthorizedException('Invalid email or password');
      }
      throw err;
    }
  }
}


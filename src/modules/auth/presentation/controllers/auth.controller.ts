import {
  Body,
  ConflictException,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  UnauthorizedException,
} from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { ApiOperation, ApiResponse, ApiTags } from "@nestjs/swagger";
import { RegisterDto } from "../dto/register.dto";
import { LoginDto } from "../dto/login.dto";
import { AuthResponseDto } from "../dto/auth-response.dto";
import { RegisterUserUseCase } from "../../../users/application/use-cases/register-user.usecase";
import { EmailAlreadyInUseError } from "../../../users/application/errors/email-already-in-use.error";
import { LoginUseCase } from "../../application/use-cases/login.usecase";
import { InvalidCredentialsError } from "../../application/errors/invalid-credentials.error";

@ApiTags("Auth")
@Controller("auth")
export class AuthController {
  constructor(
    private readonly registerUserUseCase: RegisterUserUseCase,
    private readonly loginUseCase: LoginUseCase,
    private readonly jwtService: JwtService,
  ) {}

  @Post("register")
  @ApiOperation({ summary: "Register a new user account" })
  @ApiResponse({
    status: 201,
    description: "User registered successfully",
    type: AuthResponseDto,
  })
  @ApiResponse({ status: 400, description: "Validation error" })
  @ApiResponse({ status: 409, description: "Email already in use" })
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

  @Post("login")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Log in with email and password" })
  @ApiResponse({
    status: 200,
    description: "Login successful",
    type: AuthResponseDto,
  })
  @ApiResponse({ status: 400, description: "Validation error" })
  @ApiResponse({ status: 401, description: "Invalid email or password" })
  async login(@Body() dto: LoginDto): Promise<AuthResponseDto> {
    try {
      return await this.loginUseCase.execute(dto);
    } catch (err) {
      if (err instanceof InvalidCredentialsError) {
        throw new UnauthorizedException("Invalid email or password");
      }
      throw err;
    }
  }
}

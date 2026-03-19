import { Inject, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { USER_REPOSITORY_TOKEN, PASSWORD_HASHER_TOKEN } from '../../../users/users.constants';
import { UserRepository } from '../../../users/domain/repositories/user-repository.interface';
import { PasswordHasher } from '../../../users/domain/crypto/password-hasher.interface';
import { InvalidCredentialsError } from '../errors/invalid-credentials.error';
import { User } from '../../../users/domain/entities/user';
import { JwtPayload } from '../../infrastructure/jwt/jwt-payload';

export type LoginInput = {
  email: string;
  password: string;
};

@Injectable()
export class LoginUseCase {
  constructor(
    @Inject(USER_REPOSITORY_TOKEN) private readonly userRepository: UserRepository,
    @Inject(PASSWORD_HASHER_TOKEN) private readonly passwordHasher: PasswordHasher,
    private readonly jwtService: JwtService,
  ) {}

  async execute(input: LoginInput): Promise<{ accessToken: string; user: ReturnType<User['toSafeObject']> }> {
    const email = input.email.trim().toLowerCase();

    const user = await this.userRepository.findByEmail(email);
    if (!user) throw new InvalidCredentialsError();

    const passwordMatches = await this.passwordHasher.compare(input.password, user.passwordHash);
    if (!passwordMatches) throw new InvalidCredentialsError();

    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
    };

    const accessToken = await this.jwtService.signAsync(payload);

    return {
      accessToken,
      user: user.toSafeObject(),
    };
  }
}


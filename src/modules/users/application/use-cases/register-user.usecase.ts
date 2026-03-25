import { Inject, Injectable } from '@nestjs/common';
import { USER_REPOSITORY_TOKEN, PASSWORD_HASHER_TOKEN } from '../../users.constants';
import { UserRepository } from '../../domain/repositories/user-repository.interface';
import { PasswordHasher } from '../../domain/crypto/password-hasher.interface';
import { User } from '../../domain/entities/user';
import { EmailAlreadyInUseError } from '../errors/email-already-in-use.error';

export type RegisterUserInput = {
  email: string;
  password: string;
  displayName?: string;
};

@Injectable()
export class RegisterUserUseCase {
  constructor(
    @Inject(USER_REPOSITORY_TOKEN) private readonly userRepository: UserRepository,
    @Inject(PASSWORD_HASHER_TOKEN) private readonly passwordHasher: PasswordHasher,
  ) {}

  async execute(input: RegisterUserInput): Promise<User> {
    const email = input.email.trim().toLowerCase();

    const existing = await this.userRepository.findByEmail(email);
    if (existing) throw new EmailAlreadyInUseError(email);

    const passwordHash = await this.passwordHasher.hash(input.password);
    return this.userRepository.create({ email, passwordHash, displayName: input.displayName });
  }
}


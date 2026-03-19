import { Module } from '@nestjs/common';
import { RegisterUserUseCase } from './application/use-cases/register-user.usecase';
import { PrismaUserRepository } from './infrastructure/persistence/prisma-user.repository';
import { BcryptPasswordHasher } from './infrastructure/crypto/bcrypt-password-hasher';
import { PASSWORD_HASHER_TOKEN, USER_REPOSITORY_TOKEN } from './users.constants';

@Module({
  providers: [
    {
      provide: USER_REPOSITORY_TOKEN,
      useClass: PrismaUserRepository,
    },
    {
      provide: PASSWORD_HASHER_TOKEN,
      useClass: BcryptPasswordHasher,
    },
    RegisterUserUseCase,
  ],
  exports: [USER_REPOSITORY_TOKEN, PASSWORD_HASHER_TOKEN, RegisterUserUseCase],
})
export class UsersModule {}


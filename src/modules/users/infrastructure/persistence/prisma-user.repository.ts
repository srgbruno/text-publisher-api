import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../database/prisma.service';
import { User } from '../../domain/entities/user';
import { UserRepository } from '../../domain/repositories/user-repository.interface';

@Injectable()
export class PrismaUserRepository implements UserRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findByEmail(email: string): Promise<User | null> {
    const row = await this.prisma.client.user.findUnique({
      where: { email },
    });

    if (!row) return null;
    return new User(row.id, row.email, row.passwordHash, row.createdAt, row.displayName);
  }

  async findById(id: string): Promise<User | null> {
    const row = await this.prisma.client.user.findUnique({
      where: { id },
    });

    if (!row) return null;
    return new User(row.id, row.email, row.passwordHash, row.createdAt, row.displayName);
  }

  async create(params: { email: string; passwordHash: string; displayName?: string }): Promise<User> {
    const row = await this.prisma.client.user.create({
      data: {
        email: params.email,
        passwordHash: params.passwordHash,
        displayName: params.displayName,
      },
    });

    return new User(row.id, row.email, row.passwordHash, row.createdAt, row.displayName);
  }
}


import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { PrismaPg } from '@prisma/adapter-pg';
import { ConfigService } from '@nestjs/config';

// Prisma v7 exports are slightly different across tooling versions.
// Using a runtime `require` here avoids IDE type-lint false positives.
// eslint-disable-next-line @typescript-eslint/no-var-requires
const { PrismaClient } = require('@prisma/client') as {
  PrismaClient: new (options: { adapter: unknown }) => any;
};

@Injectable()
export class PrismaService implements OnModuleInit, OnModuleDestroy {
  public readonly client: any;

  constructor(config: ConfigService) {
    const connectionString =
      config.get<string>('DATABASE_URL') ??
      'postgresql://postgres:postgres@localhost:5432/text_publisher?schema=public';

    const adapter = new PrismaPg({
      connectionString,
    });

    this.client = new PrismaClient({ adapter });
  }

  async onModuleInit() {
    await this.client.$connect();
  }

  async onModuleDestroy() {
    await this.client.$disconnect();
  }
}


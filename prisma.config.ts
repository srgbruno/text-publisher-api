import 'dotenv/config';
import { defineConfig } from 'prisma/config';

export default defineConfig({
  schema: 'prisma/schema.prisma',
  datasource: {
    // PrismaConfig does not auto-fallback; provide a sensible default for local dev
    // so `prisma generate` can run before you create a real `.env`.
    url:
      process.env.DATABASE_URL ??
      'postgresql://postgres:postgres@localhost:5432/text_publisher?schema=public',
  },
});


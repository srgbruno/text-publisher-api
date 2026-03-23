# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
# Development
npm run start:dev        # Start with hot reload
npm run build            # Compile TypeScript to dist/

# Testing
npm test                 # Run all tests (verbose)
npm run test:watch       # Watch mode
npx jest path/to/file.spec.ts  # Run a single test file

# Database
npm run prisma:migrate   # Run migrations (dev)
npm run prisma:generate  # Regenerate Prisma client
npm run prisma:studio    # Open Prisma Studio GUI
```

## Architecture

This project follows **Clean Architecture**. Dependencies flow inward: Presentation → Application → Domain ← Infrastructure.

**Layer responsibilities:**
- **Domain** (`domain/`): Entities and port interfaces (no framework dependencies)
- **Application** (`application/use-cases/`): Use-cases orchestrating business logic, depend only on domain interfaces
- **Infrastructure** (`infrastructure/`): Adapters implementing domain ports (Prisma, bcrypt, Passport/JWT)
- **Presentation** (`presentation/`): NestJS controllers and DTOs with class-validator decorators

**Dependency Injection for domain ports:** Symbols defined in `users.constants.ts` (e.g., `USER_REPOSITORY_TOKEN`, `PASSWORD_HASHER_TOKEN`) are used to bind interfaces to implementations in module providers.

**Module structure:** Each feature module (`users/`, `auth/`) contains all four layers. `AuthModule` depends on `UsersModule` to access the user repository for JWT validation and login.

**Global setup** (`main.ts`): API prefix `/api`, global `ValidationPipe` (whitelist + forbidNonWhitelisted + transform), optional Swagger at `/api/swagger` via `SWAGGER_ENABLED=true`.

## Key Patterns

- Use-cases receive dependencies via constructor injection using port interfaces, not concrete implementations
- Domain errors (e.g., `EmailAlreadyInUseError`, `InvalidCredentialsError`) are thrown from use-cases and should be mapped to HTTP responses in controllers
- Protected routes use `@UseGuards(JwtAuthGuard)` and `@CurrentUser()` decorator to access the authenticated user
- Prisma client is provided globally via `PrismaModule` — inject `PrismaService` directly in infrastructure adapters

## Environment Variables

See `.env.example`:
- `DATABASE_URL` — PostgreSQL connection string
- `JWT_SECRET`, `JWT_EXPIRES_IN` (default: `3600s`)
- `BCRYPT_SALT_ROUNDS` (default: `10`)
- `PORT` (default: `3000`)
- `SWAGGER_ENABLED` — set to `true` to enable Swagger UI

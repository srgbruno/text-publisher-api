# Text Publisher REST API

## Project Overview
This project is a REST API built with **NestJS** that manages authentication flows and persists user data in **PostgreSQL** using **Prisma ORM**. The initial focus is the **`users`** module (registration) and the **`auth`** module (login + JWT).

API endpoints are served under the global prefix `api` (e.g. `GET /api/health`).

## Architectural Overview
The codebase follows **Clean Architecture** assumptions using a modular structure:

- **Domain**: entities and repository/crypto ports (interfaces).
- **Application**: use-cases that contain business logic and coordinate ports.
- **Infrastructure**: adapters that implement the domain ports (Prisma repositories, bcrypt hasher, JWT strategy wiring).
- **Presentation**: Nest controllers and DTOs for incoming/outgoing HTTP traffic.

Dependencies flow inward: controllers -> use-cases -> ports -> adapters.

## Tech Stack
- **NestJS** (HTTP server, modules, DI)
- **TypeScript**
- **Prisma ORM** + **PostgreSQL**
- **JWT** authentication using **Passport** + `passport-jwt`
- **bcrypt** for password hashing
- **Swagger** (`@nestjs/swagger`) for API documentation
- **Validation** with `class-validator` + global `ValidationPipe`

## Environment Variables
See `.env.example` for the full list.

| Variable | Description |
|---|---|
| `NODE_ENV` | Runtime environment |
| `PORT` | Server port |
| `SWAGGER_ENABLED` | Enables Swagger UI (`true`/`false`) |
| `DATABASE_URL` | PostgreSQL connection string (used by Prisma) |
| `JWT_SECRET` | Secret key used to sign JWT access tokens |
| `JWT_EXPIRES_IN` | JWT expiration (e.g. `3600s`) |
| `BCRYPT_SALT_ROUNDS` | bcrypt cost factor |

## Folder Structure
High-level layout:

```text
prisma/
  migrations/
  schema.prisma
src/
  main.ts
  app.module.ts
  database/
    prisma.module.ts
    prisma.service.ts
  common/
    decorators/
      current-user.decorator.ts
    guards/
      jwt-auth.guard.ts
  modules/
    auth/
      application/
        errors/
        use-cases/
      infrastructure/
        jwt/
      presentation/
        controllers/
        dto/
      auth.module.ts
    users/
      domain/
        entities/
        repositories/
        crypto/
      application/
        errors/
        use-cases/
      infrastructure/
        crypto/
        persistence/
      users.constants.ts
      users.module.ts
```

## Services, Jobs and Models
### Services
Authentication and domain services are implemented as:
- **Use-cases**
  - `RegisterUserUseCase`: validates uniqueness and creates a new user (hashes password via `PasswordHasher`).
  - `LoginUseCase`: validates credentials and issues a JWT access token.
- **Infrastructure adapters**
  - `PrismaService`: encapsulates Prisma client + connection lifecycle.
  - `PrismaUserRepository`: Prisma implementation of `UserRepository`.
  - `BcryptPasswordHasher`: implements `PasswordHasher`.
  - `JwtStrategy`: validates JWT payloads for protected endpoints.

### Jobs
No background jobs/queues are implemented yet.

### Models
- **Domain entity**: `src/modules/users/domain/entities/user.ts` (`User`)
- **Database model (Prisma)**: `User` in `prisma/schema.prisma`:
  - `id` (UUID)
  - `email` (unique)
  - `passwordHash`
  - `createdAt`

## Design Pattern Adopted
- **Clean Architecture**
- **Ports & Adapters** (domain ports implemented by infrastructure adapters)
- Use of Nest **DI tokens** (`USER_REPOSITORY_TOKEN`, `PASSWORD_HASHER_TOKEN`) to invert dependencies.

## Pipeline CI/CD
To be defined. Suggested stages:
1. Install dependencies
2. Lint/Typecheck (`nest build`)
3. Run unit tests (to be added)
4. Integration tests (optional) using Postgres (e.g. Docker Compose)
5. Build artifact creation
6. Deploy (platform-specific; e.g. container deploy)

## Checklist Post-Implementation
- [ ] Create `.env` from `.env.example`
- [ ] Configure and start PostgreSQL
- [ ] Run `npm run prisma:generate`
- [ ] Run `npm run prisma:migrate`
- [ ] Start server: `npm run start:dev`
- [ ] Verify Swagger:
  - [ ] `SWAGGER_ENABLED=true`
  - [ ] Swagger UI at `/api/swagger`
- [ ] Verify auth flows:
  - [ ] `POST /api/auth/register` creates a user and returns JWT
  - [ ] `POST /api/auth/login` returns JWT for valid credentials
  - [ ] Invalid login returns `401 Unauthorized`
- [ ] Confirm security basics:
  - [ ] Passwords are hashed with bcrypt
  - [ ] JWT secret is not committed to git


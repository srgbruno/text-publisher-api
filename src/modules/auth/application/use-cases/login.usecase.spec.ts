import { LoginUseCase } from './login.usecase';
import { InvalidCredentialsError } from '../errors/invalid-credentials.error';
import { User } from '../../../users/domain/entities/user';

describe('LoginUseCase', () => {
  it('throws InvalidCredentialsError when user is not found', async () => {
    const userRepository = {
      findByEmail: jest.fn().mockResolvedValue(null),
      create: jest.fn(),
    };

    const passwordHasher = {
      hash: jest.fn(),
      compare: jest.fn(),
    };

    const jwtService = {
      signAsync: jest.fn(),
    };

    const useCase = new LoginUseCase(userRepository as any, passwordHasher as any, jwtService as any);

    await expect(
      useCase.execute({ email: 'john.doe@example.com', password: 'password123' }),
    ).rejects.toBeInstanceOf(InvalidCredentialsError);

    expect(userRepository.findByEmail).toHaveBeenCalledWith('john.doe@example.com');
    expect(passwordHasher.compare).not.toHaveBeenCalled();
    expect(jwtService.signAsync).not.toHaveBeenCalled();
  });

  it('throws InvalidCredentialsError when password does not match', async () => {
    const userRepository = {
      findByEmail: jest.fn().mockResolvedValue(
        new User('user-1', 'john.doe@example.com', 'stored_hash', new Date('2025-01-01T00:00:00.000Z')),
      ),
      create: jest.fn(),
    };

    const passwordHasher = {
      hash: jest.fn(),
      compare: jest.fn().mockResolvedValue(false),
    };

    const jwtService = {
      signAsync: jest.fn(),
    };

    const useCase = new LoginUseCase(userRepository as any, passwordHasher as any, jwtService as any);

    await expect(
      useCase.execute({ email: '  John.Doe@Example.com  ', password: 'wrong_password' }),
    ).rejects.toBeInstanceOf(InvalidCredentialsError);

    expect(userRepository.findByEmail).toHaveBeenCalledWith('john.doe@example.com');
    expect(passwordHasher.compare).toHaveBeenCalledWith('wrong_password', 'stored_hash');
    expect(jwtService.signAsync).not.toHaveBeenCalled();
  });

  it('returns accessToken and safe user when credentials are valid', async () => {
    const createdAt = new Date('2025-03-03T00:00:00.000Z');

    const userRepository = {
      findByEmail: jest.fn().mockResolvedValue(
        new User('user-1', 'john.doe@example.com', 'stored_hash', createdAt),
      ),
      create: jest.fn(),
    };

    const passwordHasher = {
      hash: jest.fn(),
      compare: jest.fn().mockResolvedValue(true),
    };

    const jwtService = {
      signAsync: jest.fn().mockResolvedValue('token123'),
    };

    const useCase = new LoginUseCase(userRepository as any, passwordHasher as any, jwtService as any);

    const result = await useCase.execute({ email: '  John.Doe@Example.com  ', password: 'password123' });

    expect(userRepository.findByEmail).toHaveBeenCalledWith('john.doe@example.com');
    expect(passwordHasher.compare).toHaveBeenCalledWith('password123', 'stored_hash');
    expect(jwtService.signAsync).toHaveBeenCalledWith({
      sub: 'user-1',
      email: 'john.doe@example.com',
    });

    expect(result.accessToken).toBe('token123');
    expect(result.user).toEqual({
      id: 'user-1',
      email: 'john.doe@example.com',
      createdAt,
    });
  });
});


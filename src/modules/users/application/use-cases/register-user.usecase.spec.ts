import { RegisterUserUseCase } from './register-user.usecase';
import { EmailAlreadyInUseError } from '../errors/email-already-in-use.error';
import { User } from '../../domain/entities/user';

describe('RegisterUserUseCase', () => {
  it('throws EmailAlreadyInUseError when email already exists', async () => {
    const userRepository = {
      findByEmail: jest.fn().mockResolvedValue(
        new User('user-1', 'john.doe@example.com', 'hash', new Date('2025-01-01T00:00:00.000Z')),
      ),
      create: jest.fn(),
    };

    const passwordHasher = {
      hash: jest.fn(),
      compare: jest.fn(),
    };

    const useCase = new RegisterUserUseCase(userRepository as any, passwordHasher as any);

    await expect(
      useCase.execute({ email: '  John.Doe@Example.com  ', password: 'password123' }),
    ).rejects.toBeInstanceOf(EmailAlreadyInUseError);

    expect(userRepository.findByEmail).toHaveBeenCalledWith('john.doe@example.com');
    expect(passwordHasher.hash).not.toHaveBeenCalled();
    expect(userRepository.create).not.toHaveBeenCalled();
  });

  it('normalizes email, hashes password, and creates user', async () => {
    const createdAt = new Date('2025-02-02T00:00:00.000Z');

    const userRepository = {
      findByEmail: jest.fn().mockResolvedValue(null),
      create: jest.fn().mockResolvedValue(
        new User('user-1', 'john.doe@example.com', 'hashed_pw', createdAt),
      ),
    };

    const passwordHasher = {
      hash: jest.fn().mockResolvedValue('hashed_pw'),
      compare: jest.fn(),
    };

    const useCase = new RegisterUserUseCase(userRepository as any, passwordHasher as any);

    const result = await useCase.execute({ email: '  John.Doe@Example.com  ', password: 'password123' });

    expect(userRepository.findByEmail).toHaveBeenCalledWith('john.doe@example.com');
    expect(passwordHasher.hash).toHaveBeenCalledWith('password123');
    expect(userRepository.create).toHaveBeenCalledWith({
      email: 'john.doe@example.com',
      passwordHash: 'hashed_pw',
    });

    expect(result.id).toBe('user-1');
    expect(result.email).toBe('john.doe@example.com');
    expect(result.passwordHash).toBe('hashed_pw');
    expect(result.createdAt).toEqual(createdAt);
  });
});


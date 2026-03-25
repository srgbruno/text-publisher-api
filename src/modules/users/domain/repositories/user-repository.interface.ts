import { User } from '../entities/user';

export interface UserRepository {
  findByEmail(email: string): Promise<User | null>;
  findById(id: string): Promise<User | null>;
  create(params: { email: string; passwordHash: string; displayName?: string }): Promise<User>;
}


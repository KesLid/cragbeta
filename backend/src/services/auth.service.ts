import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { signAuthToken } from '../middleware/auth';
import { CragBetaRepository } from '../repositories/repository.interface';
import { User } from '../types';
import { HttpError } from '../utils/errors';
import { LoginPayload, RegisterPayload } from '../validation/schemas';

export interface AuthResult {
  token: string;
  user: User;
}

export class AuthService {
  constructor(private readonly repo: CragBetaRepository) {}

  async register(payload: RegisterPayload): Promise<AuthResult> {
    const existing = await this.repo.findUserByUsername(payload.username);
    if (existing) {
      throw new HttpError(409, 'Użytkownik o takiej nazwie już istnieje.');
    }

    const passwordHash = await bcrypt.hash(payload.password, 10);
    const user = await this.repo.createUser({
      id: `user-${crypto.randomUUID()}`,
      username: payload.username.toLowerCase(),
      passwordHash,
      displayName: payload.displayName,
      homeCrag: payload.homeCrag,
      heightCm: payload.heightCm,
      apeIndexCm: payload.apeIndexCm,
      avatarColor: payload.avatarColor,
      bio: payload.bio,
    });

    const token = signAuthToken({ id: user.id, username: user.username });
    return { token, user };
  }

  async login(payload: LoginPayload): Promise<AuthResult> {
    const userWithPassword = await this.repo.findUserByUsername(payload.username);
    if (!userWithPassword) {
      throw new HttpError(401, 'Nieprawidłowa nazwa użytkownika lub hasło.');
    }

    const passwordMatches = await bcrypt.compare(payload.password, userWithPassword.passwordHash);
    if (!passwordMatches) {
      throw new HttpError(401, 'Nieprawidłowa nazwa użytkownika lub hasło.');
    }

    const { passwordHash: _passwordHash, ...user } = userWithPassword;
    const token = signAuthToken({ id: user.id, username: user.username });
    return { token, user };
  }

  async getCurrentUser(userId: string): Promise<User> {
    const user = await this.repo.findUserById(userId);
    if (!user) {
      throw new HttpError(404, 'Nie znaleziono profilu użytkownika.');
    }
    return user;
  }
}

import bcrypt from 'bcryptjs';
import { env } from '../config/env';
import { ApiError } from '../middleware/errorHandler';
import { userModel } from '../models/user.model';
import { signToken } from './token.service';

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export const authService = {
  async register(input: RegisterInput) {
    const existing = await userModel.findByEmail(input.email);

    if (existing) {
      throw ApiError.conflict('An account with this email already exists');
    }

    const passwordHash = await bcrypt.hash(input.password, env.BCRYPT_ROUNDS);
    const user = await userModel.create({
      name: input.name,
      email: input.email,
      passwordHash,
    });

    return {
      user,
      token: signToken({ sub: user.id, role: user.role }),
    };
  },

  async login(input: LoginInput) {
    const user = await userModel.findByEmail(input.email);

    if (!user || !(await bcrypt.compare(input.password, user.passwordHash))) {
      throw new ApiError(401, 'Invalid email or password');
    }

    const { passwordHash: _passwordHash, ...safeUser } = user;

    return {
      user: safeUser,
      token: signToken({ sub: user.id, role: user.role }),
    };
  },
};

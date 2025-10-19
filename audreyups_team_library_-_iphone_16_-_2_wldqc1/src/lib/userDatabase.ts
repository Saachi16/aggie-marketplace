import { hashPassword, verifyPassword, validatePassword } from './passwordUtils';

export interface AuthUser {
  id: string;
  username: string;
  schoolEmail: string;
  createdAt: string;
  isVerified: boolean;
  lastLoginAt?: string;
}

interface StoredUser extends AuthUser {
  passwordHash: string;
  failedLoginAttempts: number;
  lockedUntil?: string;
}

class UserDatabase {
  private users = new Map<string, StoredUser>();
  private usersByEmail = new Map<string, string>();
  private usersByUsername = new Map<string, string>();

  private generateUserId(): string {
    return 'user_' + Date.now() + '_' + Math.random().toString(36).slice(2, 9);
  }

  async createUser(userData: {
    username: string;
    schoolEmail: string;
    password: string;
  }): Promise<AuthUser> {
    const { username, schoolEmail, password } = userData;

    if (!schoolEmail.includes('@') || !schoolEmail.endsWith('.edu')) {
      throw new Error('Invalid school email format');
    }

    const { isValid, errors } = validatePassword(password);
    if (!isValid) throw new Error(errors.join('; '));

    if (this.usersByEmail.has(schoolEmail.toLowerCase())) {
      throw new Error('Email already registered');
    }
    if (this.usersByUsername.has(username.toLowerCase())) {
      throw new Error('Username already taken');
    }

    const passwordHash = await hashPassword(password);
    const userId = this.generateUserId();
    const now = new Date().toISOString();

    const user: StoredUser = {
      id: userId,
      username,
      schoolEmail: schoolEmail.toLowerCase(),
      passwordHash,
      createdAt: now,
      isVerified: false,
      failedLoginAttempts: 0,
    };

    this.users.set(userId, user);
    this.usersByEmail.set(user.schoolEmail, userId);
    this.usersByUsername.set(username.toLowerCase(), userId);

    return this.toAuthUser(user);
  }

  async findByEmail(email: string): Promise<StoredUser | null> {
    const userId = this.usersByEmail.get(email.toLowerCase());
    return userId ? this.users.get(userId) || null : null;
  }

  async verifyPassword(user: StoredUser, password: string): Promise<boolean> {
    return verifyPassword(password, user.passwordHash);
  }

  async updateUser(userId: string, updates: Partial<StoredUser>): Promise<AuthUser | null> {
    const user = this.users.get(userId);
    if (!user) return null;
    const updatedUser = { ...user, ...updates };
    this.users.set(userId, updatedUser);
    return this.toAuthUser(updatedUser);
  }

  private toAuthUser(user: StoredUser): AuthUser {
    const { passwordHash, failedLoginAttempts, lockedUntil, ...authUser } = user;
    return authUser;
  }
}

export const userDatabase = new UserDatabase();
export type { StoredUser };
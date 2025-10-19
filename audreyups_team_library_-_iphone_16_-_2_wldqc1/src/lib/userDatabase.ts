import { User, AuthUser } from '../screens/types/auth';
import { hashPassword, verifyPassword } from './passwordUtils';

// In-memory user storage (replace with actual database in production)
interface StoredUser {
  id: string;
  username: string;
  schoolEmail: string;
  passwordHash: string;
  createdAt: string;
  isVerified: boolean;
  lastLoginAt?: string;
  failedLoginAttempts: number;
  lockedUntil?: string;
}

class UserDatabase {
  private users: Map<string, StoredUser> = new Map();
  private usersByEmail: Map<string, string> = new Map(); // email -> userId
  private usersByUsername: Map<string, string> = new Map(); // username -> userId

  // Generate unique user ID
  private generateUserId(): string {
    return 'user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  }

  // Create a new user
  async createUser(userData: {
    username: string;
    schoolEmail: string;
    password: string;
  }): Promise<AuthUser> {
    const { username, schoolEmail, password } = userData;

    // Check if user already exists
    if (this.usersByEmail.has(schoolEmail.toLowerCase())) {
      throw new Error('User with this email already exists');
    }

    if (this.usersByUsername.has(username.toLowerCase())) {
      throw new Error('Username already taken');
    }

    // Hash password
    const passwordHash = await hashPassword(password);

    // Create user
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

    // Store user
    this.users.set(userId, user);
    this.usersByEmail.set(schoolEmail.toLowerCase(), userId);
    this.usersByUsername.set(username.toLowerCase(), userId);

    return this.toAuthUser(user);
  }

  // Find user by email
  async findByEmail(email: string): Promise<StoredUser | null> {
    const userId = this.usersByEmail.get(email.toLowerCase());
    if (!userId) return null;
    return this.users.get(userId) || null;
  }

  // Find user by username
  async findByUsername(username: string): Promise<StoredUser | null> {
    const userId = this.usersByUsername.get(username.toLowerCase());
    if (!userId) return null;
    return this.users.get(userId) || null;
  }

  // Find user by ID
  async findById(id: string): Promise<StoredUser | null> {
    return this.users.get(id) || null;
  }

  // Verify user password
  async verifyPassword(user: StoredUser, password: string): Promise<boolean> {
    return await verifyPassword(password, user.passwordHash);
  }

  // Update user
  async updateUser(userId: string, updates: Partial<StoredUser>): Promise<AuthUser | null> {
    const user = this.users.get(userId);
    if (!user) return null;

    const updatedUser = { ...user, ...updates };
    this.users.set(userId, updatedUser);

    return this.toAuthUser(updatedUser);
  }

  // Mark user as verified
  async verifyUser(email: string): Promise<boolean> {
    const user = await this.findByEmail(email);
    if (!user) return false;

    await this.updateUser(user.id, { isVerified: true });
    return true;
  }

  // Update last login
  async updateLastLogin(userId: string): Promise<void> {
    await this.updateUser(userId, { 
      lastLoginAt: new Date().toISOString(),
      failedLoginAttempts: 0,
      lockedUntil: undefined,
    });
  }

  // Handle failed login attempt
  async handleFailedLogin(userId: string): Promise<void> {
    const user = this.users.get(userId);
    if (!user) return;

    const failedAttempts = user.failedLoginAttempts + 1;
    const updates: Partial<StoredUser> = { failedLoginAttempts: failedAttempts };

    // Lock account after 5 failed attempts for 30 minutes
    if (failedAttempts >= 5) {
      const lockUntil = new Date(Date.now() + 30 * 60 * 1000).toISOString();
      updates.lockedUntil = lockUntil;
    }

    await this.updateUser(userId, updates);
  }

  // Check if account is locked
  isAccountLocked(user: StoredUser): boolean {
    if (!user.lockedUntil) return false;
    return new Date() < new Date(user.lockedUntil);
  }

  // Change password
  async changePassword(userId: string, newPassword: string): Promise<boolean> {
    const passwordHash = await hashPassword(newPassword);
    const updated = await this.updateUser(userId, { passwordHash });
    return updated !== null;
  }

  // Delete user
  async deleteUser(userId: string): Promise<boolean> {
    const user = this.users.get(userId);
    if (!user) return false;

    this.users.delete(userId);
    this.usersByEmail.delete(user.schoolEmail);
    this.usersByUsername.delete(user.username);
    return true;
  }

  // Get all users (for admin purposes)
  async getAllUsers(): Promise<AuthUser[]> {
    return Array.from(this.users.values()).map(user => this.toAuthUser(user));
  }

  // Convert stored user to AuthUser
  private toAuthUser(user: StoredUser): AuthUser {
    return {
      id: user.id,
      username: user.username,
      schoolEmail: user.schoolEmail,
      createdAt: user.createdAt,
      isVerified: user.isVerified,
      lastLoginAt: user.lastLoginAt,
    };
  }

  // Get user statistics
  getStats(): {
    totalUsers: number;
    verifiedUsers: number;
    lockedUsers: number;
  } {
    const users = Array.from(this.users.values());
    return {
      totalUsers: users.length,
      verifiedUsers: users.filter(u => u.isVerified).length,
      lockedUsers: users.filter(u => this.isAccountLocked(u)).length,
    };
  }
}

// Export singleton instance
export const userDatabase = new UserDatabase();

// Export types for use in other modules
export type { StoredUser };

import jwt from 'jsonwebtoken';
import User, { IUser } from '../models/User';
import config from '../config/env';
import { CustomError } from '../middleware/errorHandler';
import logger from '../utils/logger';

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface RegisterData {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
}

export interface LoginData {
  email: string;
  password: string;
}

class AuthService {
  public async register(data: RegisterData): Promise<{ user: IUser; tokens: AuthTokens }> {
    try {
      // Check if user already exists
      const existingUser = await User.findOne({ email: data.email.toLowerCase() });
      if (existingUser) {
        throw new CustomError('User with this email already exists', 409);
      }

      // Create new user
      const user = new User({
        email: data.email.toLowerCase(),
        password: data.password,
        firstName: data.firstName,
        lastName: data.lastName,
      });

      await user.save();

      // Generate tokens
      const tokens = this.generateTokens(user);

      logger.info(`New user registered: ${user.email}`);

      return { user, tokens };
    } catch (error) {
      if (error instanceof CustomError) {
        throw error;
      }
      logger.error('Registration error:', error);
      throw new CustomError('Failed to register user', 500);
    }
  }

  public async login(data: LoginData): Promise<{ user: IUser; tokens: AuthTokens }> {
    try {
      // Find user and include password for comparison
      const user = await User.findOne({ email: data.email.toLowerCase() }).select('+password');

      if (!user) {
        throw new CustomError('Invalid email or password', 401);
      }

      if (!user.isActive) {
        throw new CustomError('Account is deactivated', 403);
      }

      // Compare passwords
      const isPasswordValid = await user.comparePassword(data.password);
      if (!isPasswordValid) {
        throw new CustomError('Invalid email or password', 401);
      }

      // Update last login
      user.lastLogin = new Date();
      await user.save();

      // Generate tokens
      const tokens = this.generateTokens(user);

      logger.info(`User logged in: ${user.email}`);

      return { user, tokens };
    } catch (error) {
      if (error instanceof CustomError) {
        throw error;
      }
      logger.error('Login error:', error);
      throw new CustomError('Failed to login', 500);
    }
  }

  public async refreshToken(refreshToken: string): Promise<AuthTokens> {
    try {
      const decoded = jwt.verify(refreshToken, config.jwtRefreshSecret) as {
        id: string;
        email: string;
      };

      const user = await User.findById(decoded.id);
      if (!user || !user.isActive) {
        throw new CustomError('Invalid refresh token', 401);
      }

      return this.generateTokens(user);
    } catch (error) {
      if (error instanceof jwt.JsonWebTokenError) {
        throw new CustomError('Invalid refresh token', 401);
      }
      throw error;
    }
  }

  private generateTokens(user: IUser): AuthTokens {
    const payload = {
      id: user._id.toString(),
      email: user.email,
      role: user.role,
    };

    const accessToken = jwt.sign(payload, config.jwtSecret, {
      expiresIn: config.jwtExpiresIn,
    });

    const refreshToken = jwt.sign({ id: user._id.toString(), email: user.email }, config.jwtRefreshSecret, {
      expiresIn: config.jwtRefreshExpiresIn,
    });

    return { accessToken, refreshToken };
  }
}

export default new AuthService();



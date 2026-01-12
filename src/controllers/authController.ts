import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import authService from '../services/authService';
import { asyncHandler } from '../middleware/errorHandler';

class AuthController {
  public register = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { user, tokens } = await authService.register(req.body);

    res.status(201).json({
      success: true,
      data: {
        user,
        tokens,
      },
    });
  });

  public login = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { user, tokens } = await authService.login(req.body);

    res.json({
      success: true,
      data: {
        user,
        tokens,
      },
    });
  });

  public refreshToken = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(400).json({
        success: false,
        error: { message: 'Refresh token is required' },
      });
    }

    const tokens = await authService.refreshToken(refreshToken);

    res.json({
      success: true,
      data: { tokens },
    });
  });

  public getProfile = asyncHandler(async (req: AuthRequest, res: Response) => {
    const User = (await import('../models/User')).default;
    const user = await User.findById(req.user?.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        error: { message: 'User not found' },
      });
    }

    res.json({
      success: true,
      data: { user },
    });
  });
}

export default new AuthController();
